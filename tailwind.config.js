/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-deep': '#050810',
        'bg-panel': '#0C1120',
        'bg-card': '#111827',
        'border-dim': '#1A2740',
        'border-bright': '#1E3A5F',
        'green-primary': '#00FF88',
        'green-dim': '#00994D',
        'amber-primary': '#FFB800',
        'red-primary': '#FF3B3B',
        'blue-data': '#38BDF8',
        'text-primary': '#E8F4FF',
        'text-secondary': '#6B8FAB',
        'text-muted': '#334E68',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
