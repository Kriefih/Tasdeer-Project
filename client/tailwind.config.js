/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        white: '#161616',
        black: '#eaeae8',
        slate: {
          50: '#121212',
          100: '#1a1a1a',
          200: '#242424',
          300: '#3a3a3a',
          400: '#707070',
          500: '#929292',
          600: '#a8a8a8',
          700: '#bdbdbd',
          800: '#d4d4d2',
          900: '#ededec',
        },
        primary: {
          50: '#2b1000',
          100: '#421a00',
          200: '#5c2400',
          300: '#8a3700',
          400: '#bf4d00',
          500: '#e6661a',
          600: '#ec7a33',
          700: '#f08f4d',
          800: '#f4a873',
          900: '#f8c79e',
        },
        success: '#34b364',
        warning: '#e8a23d',
        danger:  '#e6534a',
      },
      fontFamily: {
        sans: ['Sora', 'sans-serif'],
        display: ['Clash Display', 'Sora', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
