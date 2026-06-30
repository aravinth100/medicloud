/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#FFFFFF',
          800: '#F8FAFC',
          700: '#F1F5F9',
          600: '#E2E8F0',
        },
        cyan: {
          500: '#DC2626', // primary red
          400: '#EF4444', // hover/light red
          300: '#F87171',
          600: '#B91C1C', // active/darker red
          700: '#991B1B',
          800: '#7F1D1D',
          900: '#450A0A',
          950: '#450A0A',
        },
        brand: {
          accent: '#DC2626',
          darkBg: '#FFFFFF',
          lightBg: '#F8FAFC',
          cardBg: 'rgba(255, 255, 255, 0.95)',
        },
        slate: {
          50: '#0F172A',
          100: '#1E293B',
          200: '#334155',
          300: '#475569',
          400: '#64748B',
          500: '#94A3B8',
          600: '#CBD5E1',
          700: '#E2E8F0',
          800: '#F1F5F9',
          900: '#F8FAFC',
          950: '#FFFFFF',
        },
        blue: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
          800: '#991B1B',
          900: '#7F1D1D',
          950: '#450A0A',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glass-light': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      backdropBlur: {
        'glass': '16px',
      }
    },
  },
  plugins: [],
}