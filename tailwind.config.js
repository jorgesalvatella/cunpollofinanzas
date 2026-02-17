/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        cunpollo: {
          red: '#BB1521',
          yellow: '#F7BB1F',
          black: '#0D0D0D',
          white: '#FFFFFF',
          gray: '#F5F5F5',
          'dark-gray': '#1A1A1A',
        },
        danger: '#DC2626',
        success: '#16A34A',
      },
    },
  },
  plugins: [],
};
