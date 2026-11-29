/**
 * Tailwind preset built from theme.ts, for the web app (Tailwind) and the Expo app (NativeWind).
 * Kept out of the package index so apps never bundle it: only their tailwind.config reads it.
 *
 *   bg-ttt-ground  text-ttt-ink  border-ttt-x   colours (every key in theme.colors, kebab-cased)
 *   font-display  font-body                       Fredoka, Nunito
 *   rounded-tile  rounded-tray  rounded-card …    radii
 *   shadow-lip-tile  shadow-lip-tile-pressed …    the solid lip under each surface
 *   animate-wobble  animate-pulse-win             motion
 */
import type { Config } from 'tailwindcss';
import { colors, fonts, lip, motion, radii } from './theme';

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

const { confetti, ...solid } = colors;

const tttColors: Record<string, string> = Object.fromEntries(
  Object.entries(solid).map(([name, hex]) => [kebab(name), hex])
);
confetti.forEach((hex, i) => (tttColors[`confetti-${i + 1}`] = hex));

/** Each surface with a lip: its lip colour and resting depth. */
const LIPPED = {
  tile: { color: colors.tileLip, depth: lip.rest },
  tray: { color: colors.trayLip, depth: lip.tray },
  x: { color: colors.xLip, depth: lip.rest },
  o: { color: colors.oLip, depth: lip.rest },
  'x-win': { color: colors.xWinLip, depth: lip.rest },
  'o-win': { color: colors.oWinLip, depth: lip.rest },
  go: { color: colors.goLip, depth: lip.rest },
  button: { color: colors.buttonLip, depth: lip.small },
  'card-active': { color: colors.cardActiveLip, depth: lip.rest },
  'card-idle': { color: colors.cardIdleLip, depth: lip.rest },
} as const;

/** No blur, ever: a solid offset shadow renders the same on every platform. */
const solidShadow = (depth: number, color: string) => `0 ${depth}px 0 ${color}`;

const boxShadow: Record<string, string> = {};
for (const [name, { color, depth }] of Object.entries(LIPPED)) {
  boxShadow[`lip-${name}`] = solidShadow(depth, color);
  boxShadow[`lip-${name}-pressed`] = solidShadow(lip.pressed, color);
}

const [w1, w2, w3, w4] = motion.wobble.degrees;

export const tttPreset = {
  theme: {
    extend: {
      colors: { ttt: tttColors },
      fontFamily: {
        display: [fonts.display, 'sans-serif'],
        body: [fonts.body, 'sans-serif'],
      },
      borderRadius: Object.fromEntries(Object.entries(radii).map(([name, px]) => [kebab(name), `${px}px`])),
      boxShadow,
      keyframes: {
        // Still for most of the cycle, then a quick shake.
        wobble: {
          '0%, 55%, 100%': { transform: 'rotate(0deg)' },
          '62%': { transform: `rotate(${w1}deg)` },
          '70%': { transform: `rotate(${w2}deg)` },
          '78%': { transform: `rotate(${w3}deg)` },
          '86%': { transform: `rotate(${w4}deg)` },
        },
        'pulse-win': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: `scale(${motion.pulse.scale})` },
        },
      },
      animation: {
        wobble: `wobble ${motion.wobble.periodMs}ms ease-in-out infinite`,
        'pulse-win': `pulse-win ${motion.pulse.periodMs}ms ease-in-out infinite`,
      },
    },
  },
} satisfies Partial<Config>;

export default tttPreset;
