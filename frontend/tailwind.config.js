/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        white: '#DDC5A3', // Strict 2-color palette: no pure white anywhere
        primary: {
          DEFAULT: '#342721', // Cocoa Noir
          hover: '#231A15',
          light: '#DDC5A3',
        },
        dark: '#342721', // Cocoa Noir
        background: '#DDC5A3', // Amber Lux
        amberlux: '#DDC5A3',
        cocoa: '#342721',
        success: '#342721',
        warning: '#342721',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
