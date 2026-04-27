/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        vd: {
          bg:          '#0d1117',
          surface:     '#161b22',
          surface2:    '#1c2128',
          border:      '#30363d',
          'border-dim':'#21262d',
          teal:        '#2bab96',
          'teal-bg':   '#0a1f1c',
          'teal-bdr':  '#1d5c50',
          text:        '#e6edf3',
          text2:       '#8b949e',
          text3:       '#484f58',
          green:       '#3fb950',
          'green-bg':  '#0d1f12',
          red:         '#f85149',
          'red-bg':    '#1f0d0d',
          amber:       '#d29922',
        }
      }
    },
  },
  plugins: [],
}
