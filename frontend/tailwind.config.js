/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4ff',
          100: '#e0eaff',
          200: '#c7d7fe',
          300: '#a5b8fc',
          400: '#818ef8',
          500: '#6366f1',
          600: '#1e3a5f',
          700: '#162d4a',
          800: '#0f1f34',
          900: '#08111e',
          950: '#040a12',
        },
        cream: {
          50: '#fefdf9',
          100: '#fdf9f0',
          200: '#faf3e0',
          300: '#f5e8c7',
        },
        sage: {
          400: '#7eb89a',
          500: '#5fa382',
          600: '#4a8a6c',
        },
        coral: {
          400: '#f08080',
          500: '#e55c5c',
        },
        amber: {
          400: '#f4a843',
          500: '#e8932a',
        }
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        body: ['var(--font-instrument)', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.05'/%3E%3C/svg%3E\")",
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease forwards',
        'fade-in': 'fadeIn 0.3s ease forwards',
        'scale-in': 'scaleIn 0.2s ease forwards',
        'slide-right': 'slideRight 0.4s ease forwards',
        'check-draw': 'checkDraw 0.4s ease forwards',
        'progress': 'progress 1s ease forwards',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        slideRight: {
          from: { opacity: '0', transform: 'translateX(-12px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        checkDraw: {
          from: { strokeDashoffset: '50' },
          to: { strokeDashoffset: '0' },
        },
        progress: {
          from: { width: '0%' },
          to: { width: 'var(--progress-width)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      boxShadow: {
        'card': '0 1px 3px rgba(8,17,30,0.08), 0 4px 16px rgba(8,17,30,0.06)',
        'card-hover': '0 4px 12px rgba(8,17,30,0.12), 0 8px 32px rgba(8,17,30,0.08)',
        'navy': '0 4px 24px rgba(14,31,52,0.25)',
      }
    },
  },
  plugins: [],
}
