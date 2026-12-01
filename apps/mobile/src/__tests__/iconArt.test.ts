/**
 * The icons and splash come from scripts/make-icons.mjs. These checks keep them in step with the
 * design (the core's piece shapes and colours) and with store rules.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { colors, CRACK, X_PIECE } from '@tictacthree/core';
import appJson from '../../app.json';

const app = join(__dirname, '..', '..');
const source = (name: string) => readFileSync(join(app, 'assets', 'icon-source', `${name}.svg`), 'utf8');

/** Width, height and colour type straight from a PNG's header (colour type 2 = RGB, 6 = RGBA). */
const pngInfo = (relative: string) => {
  const buf = readFileSync(join(app, relative));
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), colourType: buf[25] };
};

describe('icon artwork', () => {
  it.each(['icon', 'android-icon-foreground', 'splash-icon'])('%s uses the core X, shine, crack and colours', (name) => {
    const svg = source(name);
    expect(svg).toContain(X_PIECE.body.d);
    expect(svg).toContain(X_PIECE.shine.d);
    CRACK.forEach(({ d }) => expect(svg).toContain(d));
    [colors.tile, colors.tileLip, colors.x, colors.xLip].forEach((hex) => expect(svg).toContain(hex));
  });

  it('puts the app icon and the Android background on the design ground', () => {
    expect(source('icon')).toContain(colors.ground);
    expect(source('android-icon-background')).toContain(colors.ground);
  });

  it('keeps the crack in the one-colour themed icon by cutting it out', () => {
    const svg = source('android-icon-monochrome');
    expect(svg).toContain('mask="url(#crack-cut)"');
    CRACK.forEach(({ d }) => expect(svg).toContain(d));
  });

  it('gives the App Store an icon without an alpha channel, at 1024×1024', () => {
    expect(pngInfo(appJson.expo.icon)).toEqual({ width: 1024, height: 1024, colourType: 2 });
  });

  it('has every image app.json points to, at the size Expo expects', () => {
    const { adaptiveIcon } = appJson.expo.android;
    const splash = (appJson.expo.plugins.find((p) => Array.isArray(p) && p[0] === 'expo-splash-screen') as [
      string,
      { image: string },
    ])[1];
    const expected: [string, number][] = [
      [adaptiveIcon.foregroundImage, 512],
      [adaptiveIcon.backgroundImage, 512],
      [adaptiveIcon.monochromeImage, 432],
      [splash.image, 1024],
      [appJson.expo.web.favicon, 48],
    ];
    for (const [path, size] of expected) {
      expect(existsSync(join(app, path))).toBe(true);
      expect(pngInfo(path)).toMatchObject({ width: size, height: size });
    }
  });
});
