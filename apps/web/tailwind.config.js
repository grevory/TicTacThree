import tttPreset from '@tictacthree/core/tailwind-preset';

/** @type {import('tailwindcss').Config} */
export default {
  // Design tokens (colours, fonts, radii, lips, motion) come from the shared core.
  presets: [tttPreset],
  content: ['./src/**/*.{js,jsx,ts,tsx}', './index.html'],
  theme: {
    extend: {
      // The How to play sheet rises in, as on the canvas. Web only, so it lives here, not in the preset.
      keyframes: {
        'sheet-in': { from: { transform: 'translateY(40px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
      },
      animation: { 'sheet-in': 'sheet-in 240ms ease-out' },
    },
  },
  plugins: [],
};
