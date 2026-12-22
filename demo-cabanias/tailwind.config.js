/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          50: '#f2f8f5',
          100: '#dfeee6',
          200: '#c1ddcf',
          300: '#96c3ad',
          400: '#68a386',
          500: '#48886a',
          600: '#366c54',
          700: '#2d5745',
          800: '#274739',
          900: '#213b30',
        },
        sand: {
          50: '#faf8f5',
          100: '#f3efe8',
          200: '#e7ddce',
        }
      },
      boxShadow: {
        'soft': '0 10px 40px -10px rgba(0,0,0,0.12)',
      }
    },
  },
  plugins: [],
}
