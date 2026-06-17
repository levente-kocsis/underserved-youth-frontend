/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Montserrat", "sans-serif"],
      },
      colors: {
        "optimistic-icea": "#C2EDF0",
        "immersive-blue-black": "#22404D",
        aqua: "#00C0CA",
        "teal-blue": "#008B9C",
      },
    },
  },
  plugins: [],
};
