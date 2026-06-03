/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        white: '#0d0d0d',
        black: '#ffffff',
        slate: {
          50: '#000000',
          100: '#141414',
          200: '#1f1f1f',
          300: '#333333',
          400: '#666666',
          500: '#999999',
          600: '#b3b3b3',
          700: '#cccccc',
          800: '#e6e6e6',
          900: '#ffffff',
        },
        primary: {
          50: '#2b1000',
          100: '#421a00',
          200: '#6e2b00',
          300: '#a84200',
          400: '#e35900',
          500: '#ff6600',
          600: '#ff7700',
          700: '#ff881a',
          800: '#ff9e3d',
          900: '#ffc18f',
        },
        success: '#22c55e',
        warning: '#f59e0b',
        danger:  '#ef4444',
      },
      fontFamily: {
        sans: ['Sora', 'sans-serif'],
        display: ['Clash Display', 'Sora', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
