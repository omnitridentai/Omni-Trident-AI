/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        blue: {
          50: '#eff7fc', 100: '#dceef8', 200: '#b6ddf0',
          300: '#80c2e3', 400: '#43a3d1', 500: '#1684b7',
          600: '#036ba5', 700: '#01579b', 800: '#19427f',
          900: '#12345d', 950: '#0b2341',
        },
        primary: {
          50: '#eff7fc', 100: '#dceef8', 200: '#b6ddf0',
          300: '#80c2e3', 400: '#43a3d1', 500: '#1684b7',
          600: '#036ba5', 700: '#01579b', 800: '#19427f',
          900: '#12345d', 950: '#0b2341',
        },
        hams: {
          blue: '#01579b',
          lightBlue: '#1684b7',
          green: '#059669',
          red: '#f44336',
          orange: '#d97706',
          gray: '#6b7280',
        },
      },
      fontFamily: {
        sans: ['Open Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
