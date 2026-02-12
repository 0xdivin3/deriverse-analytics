/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dynamic color palette
        cyber: {
          bg: 'var(--cyber-bg)',
          surface: 'var(--cyber-surface)',
          card: 'var(--cyber-card)',
          border: 'var(--cyber-border)',
          primary: 'var(--cyber-primary)',
          secondary: 'var(--cyber-secondary)',
          accent: 'var(--cyber-accent)',
          success: '#00ff88',
          danger: '#ff3366',
          warning: '#ffaa00',
          muted: 'var(--cyber-text-muted)',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Courier New', 'monospace'],
        sans: ['Orbitron', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Orbitron', 'sans-serif'],
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(to right, #252b47 1px, transparent 1px), linear-gradient(to bottom, #252b47 1px, transparent 1px)',
        'cyber-gradient': 'linear-gradient(135deg, #00d4ff 0%, #7b2cbf 100%)',
        'profit-glow': 'radial-gradient(circle at center, rgba(0, 255, 136, 0.15) 0%, transparent 70%)',
        'loss-glow': 'radial-gradient(circle at center, rgba(255, 51, 102, 0.15) 0%, transparent 70%)',
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.5s ease-out',
        'fade-in': 'fade-in 0.3s ease-in',
        'scan-line': 'scan-line 8s linear infinite',
        'counter-up': 'counter-up 1s ease-out',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.5 },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        'fade-in': {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        'scan-line': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'counter-up': {
          '0%': { transform: 'scale(0.5)', opacity: 0 },
          '100%': { transform: 'scale(1)', opacity: 1 },
        },
      },
      boxShadow: {
        'neon-blue': '0 0 20px rgba(0, 212, 255, 0.5)',
        'neon-amber': '0 0 20px rgba(255, 214, 10, 0.5)',
        'cyber-card': '0 8px 32px 0 rgba(0, 212, 255, 0.1)',
      },
      backdropBlur: {
        'cyber': '12px',
      },
    },
  },
  plugins: [],
}