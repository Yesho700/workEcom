/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f8ff',
          100: '#e9effe',
          200: '#c9d7fc',
          300: '#a7bcf9',
          400: '#7e99f5',
          500: '#5b79f1',
          600: '#3d5be6',
          700: '#2f46bf',
          800: '#283a99',
          900: '#232f7d'
        }
      }
    }
  },
  plugins: []
};

