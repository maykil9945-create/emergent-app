/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#9966CC',
          foreground: '#FFFFFF',
          hover: '#8A55BF',
          active: '#7B44AB'
        },
        secondary: {
          DEFAULT: '#A49AE0',
          foreground: '#FFFFFF'
        },
        background: {
          DEFAULT: '#FDFBFF',
          paper: '#FFFFFF',
          subtle: '#F4F1FA'
        },
        text: {
          primary: '#1A1625',
          secondary: '#6B6675',
          muted: '#9CA3AF'
        },
        border: {
          DEFAULT: '#E6E6FA',
          focus: '#9966CC'
        },
        status: {
          success: '#10B981',
          warning: '#F59E0B',
          error: '#EF4444',
          info: '#3B82F6'
        }
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        body: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      borderRadius: {
        lg: '1rem',
        md: '0.75rem',
        sm: '0.5rem'
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(153, 102, 204, 0.1)',
        hover: '0 10px 25px -5px rgba(153, 102, 204, 0.15)',
        card: '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.1)'
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
}