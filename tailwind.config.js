/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        batik: {
          50: '#FBF8F3',
          100: '#F6EFE6',
          200: '#EBDCCE',
          300: '#DEC3AD',
          400: '#CA9C78',
          500: '#B87A4C',
          600: '#9E5F35',
          700: '#7D4627',
          800: '#5F331D',
          900: '#3D2012',
          gold: '#C59A44',
          'gold-light': '#E5C07B',
          soga: '#5A2A18',
          indigo: '#1B2A4A',
          charcoal: '#12151A',
        },
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'batik': '0 4px 20px -2px rgba(184, 122, 76, 0.15)',
        'gold': '0 0 25px -5px rgba(197, 154, 68, 0.3)',
      },
    },
  },
  plugins: [],
};
