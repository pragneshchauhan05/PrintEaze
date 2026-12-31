/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E53935', // Chili Red
          hover: '#C62828',
          light: '#FDECEA',
        },
        dark: '#172A45', // Ink Navy
        background: '#F5F0E6', // Vanilla Milk
        vanilla: '#F5F0E6',
        navy: '#172A45',
        chili: '#E53935',
        success: '#16A34A',
        warning: '#F59E0B',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
