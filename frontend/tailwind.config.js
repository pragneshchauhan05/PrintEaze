/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#342721', // Cocoa Noir
          hover: '#231A15',
          light: '#EDE1CE',
        },
        dark: '#342721', // Cocoa Noir
        background: '#DDC5A3', // Amber Lux
        amberlux: '#DDC5A3',
        cocoa: '#342721',
        success: '#16A34A',
        warning: '#B45309',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
