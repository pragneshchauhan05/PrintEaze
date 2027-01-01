/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0E3B36', // Deep Forest Teal
          hover: '#092824',
          light: '#D5F7EA', // Soft Mint Tint
        },
        mint: {
          DEFAULT: '#7FE0C2', // Fresh Mint Green
          soft: '#F4FBF8',
          deep: '#32B68E',
        },
        dark: '#0E3B36', // Deep Forest Teal
        background: '#F4FBF8', // Clean Mint-Tinted White
        success: '#1F9D78',
        warning: '#D97706',
      },
      fontFamily: {
        sans: ["'IBM Plex Sans'", 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
