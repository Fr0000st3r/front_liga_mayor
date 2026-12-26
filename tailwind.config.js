/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        heading: ['"Barlow Condensed"', 'sans-serif'],
        mono: ['"Space Grotesk"', 'monospace'],
      },
      colors: {
        brand: {
          neon: 'var(--color-primary, #00E599)',
          'neon-hover': 'var(--color-primary-hover, #00c985)',
          'neon-dark': 'var(--color-primary-dark, #059669)',
          'neon-content': 'var(--color-primary-content, #051911)',
          dark: 'var(--color-bg-main, #080D14)',
          navbar: 'var(--color-bg-navbar, #10131A)',
          lowest: 'var(--color-surface-lowest, #0B121C)',
          surface: 'var(--color-surface-container, #0F1722)',
          card: 'var(--color-surface-card, #111A24)',
          'card-alt': 'var(--color-surface-card-alt, #121E2C)',
          high: 'var(--color-surface-high, #152438)',
          hover: 'var(--color-surface-hover, #1A2A3D)',
          'dark-item': 'var(--color-surface-dark-item, #1D1F27)',
          'dark-active': 'var(--color-surface-dark-active, #272A32)',
          border: 'var(--color-border-default, #1E2E42)',
          'border-subtle': 'var(--color-border-subtle, #162232)',
          'border-strong': 'var(--color-border-strong, #21354A)',
          'border-dark': 'var(--color-border-dark, #32353D)',
        },
        accent: {
          sky: 'var(--color-accent-sky, #38BDF8)',
          'sky-hover': 'var(--color-accent-sky-hover, #60CDFF)',
        },
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(-4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.2s ease-out forwards',
      },
    },
  },
  plugins: [],
}
