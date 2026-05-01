/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#08080f',
          secondary: '#0f0f1a',
          card: '#13131f',
          hover: '#1a1a2e',
          border: '#1e1e30',
        },
        accent: {
          purple: '#7c3aed',
          purpleLight: '#9d5cf5',
          green: '#10b981',
          blue: '#3b82f6',
          amber: '#f59e0b',
          red: '#ef4444',
        },
        text: {
          primary: '#f1f0ff',
          secondary: '#8b8aa8',
          muted: '#4a4a6a',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04)',
        glow: '0 0 20px rgba(124,58,237,0.3)',
        'glow-green': '0 0 20px rgba(16,185,129,0.2)',
      }
    },
  },
  plugins: [],
}