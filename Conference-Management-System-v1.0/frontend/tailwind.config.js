/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: '#0b1e3a',
        'ink-soft': '#6b7280',
        paper: '#fafbfc',
        'paper-deep': '#f4f6f8',
        accent: '#3b82f6',
        muted: '#e5e7eb',
        rule: '#d1d5db',
      },
      fontFamily: {
        display: ['Instrument Serif', 'Cormorant Garamond', 'serif'],
        serif: ['Noto Serif SC', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
