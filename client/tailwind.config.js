/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontSize: {
        'xs': ['0.875rem', { lineHeight: '1.25rem' }],
        'sm': ['1rem', { lineHeight: '1.5rem' }],
        'base': ['1.125rem', { lineHeight: '1.75rem' }],
        'lg': ['1.25rem', { lineHeight: '1.875rem' }],
        'xl': ['1.5rem', { lineHeight: '2.25rem' }],
        '2xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '3xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '4xl': ['3rem', { lineHeight: '1' }],
      },
      colors: {
        police: {
          dark: '#080c14',
          panel: 'rgba(17, 24, 39, 0.7)',
          border: 'rgba(55, 65, 81, 0.4)',
          accent: '#2563eb', // Electric Indigo Blue
          highlight: '#3b82f6',
          danger: '#f43f5e', // Crimson Red
          success: '#10b981', // Emerald Green
          warning: '#f59e0b', // Amber Orange
          cyber: '#8b5cf6', // Violet purple
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        glow: '0 0 15px rgba(59, 130, 246, 0.5)',
        redglow: '0 0 15px rgba(244, 63, 94, 0.5)',
      },
      animation: {
        pulseAlert: 'pulseAlert 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        glowPulse: 'glowPulse 2.5s ease-in-out infinite',
      },
      keyframes: {
        pulseAlert: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(1.15)' },
        },
        glowPulse: {
          '0%, 100%': { textShadow: '0 0 4px rgba(59, 130, 246, 0.6)' },
          '50%': { textShadow: '0 0 16px rgba(59, 130, 246, 0.9), 0 0 20px rgba(139, 92, 246, 0.4)' },
        }
      }
    },
  },
  plugins: [],
}
