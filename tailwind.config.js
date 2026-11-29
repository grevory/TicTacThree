/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      keyframes: {
        // The doomed piece's wobble, from the design: still for most of the cycle, then a quick shake.
        wobble: {
          '0%, 55%, 100%': { transform: 'rotate(0deg)' },
          '62%': { transform: 'rotate(-8deg)' },
          '70%': { transform: 'rotate(7deg)' },
          '78%': { transform: 'rotate(-5deg)' },
          '86%': { transform: 'rotate(3deg)' },
        },
      },
      animation: {
        wobble: 'wobble 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
