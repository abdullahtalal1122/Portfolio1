import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#eef2ef', panel: '#f7f9f7', ink: '#12211b', muted: '#4d5f57', line: '#cbd5cf',
        brand: { DEFAULT: '#0b6b4f', dark: '#08523c' },
        hot: '#b93815', warm: '#f2b84b', cold: '#35618e',
      },
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
