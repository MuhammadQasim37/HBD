import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#05070D',
        velvetDeep: '#0B0F1D',
        velvetCard: '#10162B',
        liquidGold: '#F5D061',
        goldDeep: '#C89B3C',
        roseChampagne: '#F4C2C2',
        crimsonSeal: '#9E1B32',
        pearl: '#FAF8F5',
      },
      fontFamily: {
        cinzel: ['"Cinzel Variable"', 'Georgia', 'serif'],
        serif: ['"Cormorant Garamond Variable"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
