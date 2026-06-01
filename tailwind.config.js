/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          500: '#1a5c3a', // Verde principal
          600: '#124128', // Verde oscuro (hover)
        },
        accent: '#facc15', // Amarillo para destacar puntos
      }
    }
  },
  plugins: [],
}
