/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void: '#05030A',
        coal: '#14121B',
        line: '#2A2635',
        violet: { DEFAULT: '#9D4DFF', soft: '#C49BFF' },
        volt: '#2E7BFF',
        blush: '#FF7AC6',
        ink: '#F4F2FA',
        haze: '#8D8A9A',
      },
      fontFamily: {
        display: ['"Unbounded Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans Variable"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
