/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#0a0e14',
          panel: '#10141f',
          panel2: '#141a29',
          border: '#22293b',
          cyan: '#00f0ff',
          purple: '#a855f7',
          green: '#39ff88',
          red: '#ff4d6d',
          yellow: '#ffd166',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 0 25px rgba(0,240,255,0.12)',
        neonPurple: '0 0 25px rgba(168,85,247,0.15)',
      },
    },
  },
  plugins: [],
};
