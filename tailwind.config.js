/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#17181c',
          900: '#242630',
          850: '#3a3d49',
          800: '#4c505e',
          750: '#5d6270',
          700: '#6f7482',
          600: '#8a8e9b',
          500: '#a4a8b3',
          400: '#b9bcc5',
          300: '#d0d2d9',
          200: '#e3e5ea',
          100: '#f1f2f5',
          50: '#f9fafb',
        },
        incendo: {
          50: '#fff3f3',
          100: '#ffe3e3',
          200: '#ffc6c6',
          300: '#ff9b9b',
          400: '#ff7b7b',
          500: '#FF5757',
          600: '#e03e3e',
          700: '#b93232',
          800: '#8f2828',
          900: '#661d1d',
        },
        ember: {
          500: '#FF5757',
          600: '#e03e3e',
        },
        success: {
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
        },
        warning: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        error: {
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Archivo"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(23,24,28,0.06), 0 8px 24px -12px rgba(23,24,28,0.10)',
        glow: '0 0 40px -12px rgba(255,87,87,0.35)',
      },
      backgroundImage: {
        'incendo-radial': 'radial-gradient(900px 500px at 80% -10%, rgba(255,87,87,0.08), transparent 60%)',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'shimmer': { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out both',
        'shimmer': 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
