/**
 * Generates the app icon, Android adaptive icon layers and splash image from the design's own
 * artwork: a cracked X on a cream, lipped tile, on the purple ground. Writes the SVG sources to
 * assets/icon-source/ (readable, editable) and renders them to the PNGs app.json points at.
 *
 *     node scripts/make-icons.mjs
 *
 * The shapes and colours mirror packages/core/src/pieces.ts and theme.ts; a test checks the SVG
 * sources still match them.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');

// From packages/core/src/theme.ts
const C = { ground: '#5B3FD9', tile: '#FFF8EE', tileLip: '#D9C7AE', x: '#0B8A6B', xLip: '#06604A', shine: '#FFFFFF' };
// From packages/core/src/pieces.ts (100×100 piece box)
const X_BODY = 'M30 30 L70 70 M70 30 L30 70';
const X_SHINE = 'M31 28 L42 39';
const CRACK = [
  ['M60 24 L55 36 L63 44 L52 54 L58 62 L49 76', 4],
  ['M63 44 L72 47', 3],
];

/** The cracked X in a 100×100 box: lip, body, shine, crack. */
const crackPaths = (stroke, extra = 0) =>
  CRACK.map(([d, w]) => `<path d="${d}" stroke="${stroke}" stroke-width="${w + extra}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`).join('');

const crackedX = (x, y, size, { mono = false } = {}) => {
  const ink = (c) => (mono ? '#FFFFFF' : c);
  // In colour the crack is drawn in white; in a one-colour themed icon it's cut out of the X instead,
  // so the crack still shows when the system tints the silhouette.
  const crack = mono ? '' : crackPaths(C.shine);
  const cutout = mono
    ? `<defs><mask id="crack-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#FFFFFF"/>${crackPaths('#000000', 1)}</mask></defs>`
    : '';
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100">
  ${cutout}
  ${mono ? '' : `<path d="${X_BODY}" transform="translate(0 6)" stroke="${C.xLip}" stroke-width="20" stroke-linecap="round" fill="none"/>`}
  <path d="${X_BODY}" stroke="${ink(C.x)}" stroke-width="20" stroke-linecap="round" fill="none"${mono ? ' mask="url(#crack-cut)"' : ''}/>
  ${mono ? '' : `<path d="${X_SHINE}" stroke="${C.shine}" stroke-opacity="0.5" stroke-width="5" stroke-linecap="round" fill="none"/>`}
  ${crack}
</svg>`;
};

/** A cream tile with its lip (design: 98 tall, 22 radius, 6 lip), the cracked X at 78/98 of it. */
const tileWithX = (cx, cy, w) => {
  const h = w; // square-ish, as on the board
  const r = (w * 22) / 98;
  const lip = (w * 6) / 98;
  const x = cx - w / 2;
  const y = cy - (h + lip) / 2;
  const piece = (w * 78) / 98;
  return `<rect x="${x}" y="${y + lip}" width="${w}" height="${h}" rx="${r}" fill="${C.tileLip}"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${C.tile}"/>
${crackedX(cx - piece / 2, y + (h - piece) / 2, piece)}`;
};

const svg = (size, body, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
${bg ? `<rect width="${size}" height="${size}" fill="${bg}"/>` : ''}
${body}
</svg>
`;

const ART = {
  // iOS and the store listing: full-bleed square (iOS rounds the corners itself). No alpha channel:
  // the App Store rejects icons with one, even when every pixel is opaque.
  icon: { size: 1024, svg: svg(1024, tileWithX(512, 512, 600), C.ground), opaque: true },
  // Android adaptive icon: foreground kept inside the 66% safe zone, purple background layer.
  'android-icon-foreground': { size: 512, svg: svg(512, tileWithX(256, 256, 290)) },
  'android-icon-background': { size: 512, svg: svg(512, '', C.ground) },
  // Android 13+ themed icons: one colour, the system tints it.
  'android-icon-monochrome': { size: 432, svg: svg(432, crackedX(216 - 150, 216 - 150, 300, { mono: true })) },
  // Splash: the tile on transparent; app.json puts it on the purple at 200pt wide.
  'splash-icon': { size: 1024, svg: svg(1024, tileWithX(512, 512, 900)) },
  // Expo web favicon.
  favicon: { size: 48, svg: svg(1024, tileWithX(512, 512, 760), C.ground).replace('width="1024" height="1024"', 'width="48" height="48"') },
};

/** Encodes RGBA pixels as an RGB PNG (alpha dropped), for the iOS icon. */
const rgbPng = (rgba, width, height) => {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc(body), body.length + 4);
    return out;
  };
  const raw = Buffer.alloc(height * (width * 3 + 1));
  for (let y = 0; y < height; y++) {
    raw[y * (width * 3 + 1)] = 0; // filter: none
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      rgba.copy(raw, y * (width * 3 + 1) + 1 + x * 3, i, i + 3);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.set([8, 2, 0, 0, 0], 8); // 8-bit, truecolour (RGB), no interlace
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
};

mkdirSync(join(root, 'icon-source'), { recursive: true });
for (const [name, { size, svg: source, opaque }] of Object.entries(ART)) {
  writeFileSync(join(root, 'icon-source', `${name}.svg`), source);
  const image = new Resvg(source, { fitTo: { mode: 'width', value: size } }).render();
  const png = opaque ? rgbPng(Buffer.from(image.pixels), image.width, image.height) : image.asPng();
  writeFileSync(join(root, `${name}.png`), png);
  console.log(`assets/${name}.png  ${size}×${size}  ${(png.length / 1024).toFixed(1)} KB`);
}
