/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cyber-navy': '#0a0b1e',
        'neon-cyan': '#00f2fe',
        'electric-purple': '#7028ff',
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'neon-cyan': '0 0 10px #00f2fe, 0 0 20px #00f2fe',
        'neon-purple': '0 0 10px #7028ff, 0 0 20px #7028ff',
        'neon-cyan-lg': '0 0 20px #00f2fe, 0 0 40px #00f2fe',
        'neon-purple-lg': '0 0 20px #7028ff, 0 0 40px #7028ff',
      }
    },
  },
  plugins: [],
}
