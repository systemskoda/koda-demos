/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        clinical: {
          50: '#f4f8f7',
          100: '#e6f0ee',
          200: '#c8dfda',
          300: '#9ec5bd',
          400: '#6fa89d',
          500: '#4d8c80',
          600: '#3a7066',
          700: '#2f5b53',
          800: '#284a44',
          900: '#223e39',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(34, 62, 57, 0.10)',
      },
    },
  },
  plugins: [],
}
