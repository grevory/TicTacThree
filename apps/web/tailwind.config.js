import tttPreset from '@tictacthree/core/tailwind-preset';

/** @type {import('tailwindcss').Config} */
export default {
  // Design tokens (colours, fonts, radii, lips, motion) come from the shared core.
  presets: [tttPreset],
  content: ['./src/**/*.{js,jsx,ts,tsx}', './index.html'],
  plugins: [],
};
