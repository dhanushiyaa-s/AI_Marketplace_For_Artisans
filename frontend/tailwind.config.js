/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fdf8f6',
          100: '#f2e8e5',
          200: '#eaddd7',
          300: '#e0cec7',
          400: '#d2bab0',
          500: '#a37058',
          600: '#8c5943',
          700: '#734430',
          800: '#5c3525',
          900: '#48271a',
        },
        secondary: '#556b2f',
        accent: '#c17a56',
        craft: {
          bg: '#F7F3EB',         // Warm Ivory
          primary: '#A64B32',    // Terracotta
          'primary-hover': '#8F3D26',
          'primary-light': '#F6EDE9',
          turmeric: '#E5A93C',   // Rich Turmeric
          'turmeric-hover': '#CA8E25',
          'turmeric-light': '#FDF6E9',
          indigo: '#2B3E50',     // Traditional Indigo Dye
          'indigo-hover': '#1F2E3D',
          'indigo-light': '#EEF3F8',
          secondary: '#344B3C',  // Forest Green
          'secondary-hover': '#293C2F',
          'secondary-light': '#E9EFEA',
          gold: '#D7B77A',       // Muted Gold
          'gold-light': '#FAF5EB',
          text: '#292824',       // Dark Charcoal
          'text-muted': '#6B685F',
          surface: '#FFFFFF',    // Pure White
          border: '#E5DFD3',     // Warm Border
          subtle: '#EFEAE0',     // Subtle Warm Surface
        }
      },
      fontFamily: {
        serif: ['Merriweather', 'Lora', 'Georgia', 'serif'],
        sans: ['Inter', 'Noto Sans Kannada', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        kannada: ['Noto Sans Kannada', 'Inter', 'sans-serif'],
        hindi: ['Noto Sans Devanagari', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'craft-sm': '0 1px 3px rgba(41, 40, 36, 0.05)',
        'craft-md': '0 4px 14px rgba(41, 40, 36, 0.08)',
        'craft-lg': '0 10px 25px -3px rgba(41, 40, 36, 0.1)',
      },
      borderRadius: {
        'craft': '0.625rem', // 10px rounded for restrained modern cards
      }
    },
  },
  plugins: [],
}
