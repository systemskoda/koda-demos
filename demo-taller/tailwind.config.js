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
        display: ['Oswald', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fff8ed',
          100: '#ffefd4',
          200: '#ffdba8',
          300: '#ffc170',
          400: '#ff9a37',
          500: '#ff7a10',
          600: '#f05f06',
          700: '#c74607',
          800: '#9e380e',
          900: '#7f300f',
        },
        steel: {
          850: '#1a1f26',
          900: '#14181e',
          950: '#0d1014',
        }
      },
      boxShadow: {
        'glow': '0 0 40px rgba(255, 122, 16, 0.25)',
      }
    },
  },
  plugins: [],
}
