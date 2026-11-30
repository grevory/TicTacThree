const tttPreset = require('@tictacthree/core/tailwind-preset').default;

/** @type {import('tailwindcss').Config} */
module.exports = {
  // Design tokens (colours, radii, lips, motion) come from the shared core, same as the web app.
  presets: [require('nativewind/preset'), tttPreset],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // React Native needs one family name per loaded weight, so these replace font-display/font-body.
      fontFamily: {
        'display-semibold': ['Fredoka_600SemiBold'],
        'display-bold': ['Fredoka_700Bold'],
        'body-bold': ['Nunito_700Bold'],
      },
    },
  },
};
