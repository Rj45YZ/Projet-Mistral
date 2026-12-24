export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        chocolate: {
          black: '#29150F',
          milk: '#6B3828',
          dark: '#1B0D09',
        },
        cream: '#F6EBDD',
        beige: '#E8D4B8',
        caramel: '#C78B50',
        offwhite: '#FFF9F1',
      },
      fontFamily: {
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
        sans: ['"Manrope Variable"', 'sans-serif'],
      },
      boxShadow: {
        gourmand: '0 24px 80px -24px rgba(41, 21, 15, 0.35)',
        soft: '0 16px 40px -20px rgba(41, 21, 15, 0.25)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
};
