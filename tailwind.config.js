/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f6f7f9',
          100: '#ebedf2',
          200: '#d3d7e3',
          300: '#aeb7cb',
          400: '#8290af',
          500: '#617196',
          600: '#4b577a',
          700: '#3e4764',
          800: '#353c53',
          900: '#1b1f2b',
          950: '#0e1118',
        },
        gold: {
          400: '#d4af37',
          500: '#c59b27',
          600: '#a67c1e',
        },
        emerald: {
          500: '#10b981',
          600: '#059669',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Plus Jakarta Sans', 'sans-serif'],
        serif: ['Cinzel', 'Playfair Display', 'serif'],
      },
      boxShadow: {
        'luxury': '0 20px 40px -15px rgba(0, 0, 0, 0.08), 0 0 1px 1px rgba(0, 0, 0, 0.04)',
        'luxury-hover': '0 25px 50px -12px rgba(17, 24, 39, 0.15), 0 0 1px 1px rgba(0, 0, 0, 0.06)',
        'glow': '0 0 30px -5px rgba(212, 175, 55, 0.3)',
      }
    },
  },
  plugins: [],
}
