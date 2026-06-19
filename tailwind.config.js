/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f0f4ff',
          100: '#dce6fe',
          200: '#baccfd',
          300: '#88a9fb',
          400: '#547ef7',
          500: '#2f57f0',
          600: '#1e3ce4',
          700: '#1a2fc9',
          800: '#1a28a3',
          900: '#1b2780',
        },
        ink:   '#0d1117',
        steel: '#161b22',
        mist:  '#21262d',
        frost: '#30363d',
        dim:   '#6e7681',
        light: '#c9d1d9',
        glow:  '#58a6ff',
        acid:  '#3fb950',
        warn:  '#d29922',
        danger:'#f85149',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body:    ['"Inter"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
