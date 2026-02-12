/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        "ye-sky": "#1F3A5F",
        "ye-sky-soft": "#243B53",
        "ye-sky-dark": "#111827",
        "ye-teal": "#14b8a6",
        "ye-teal-soft": "#5eead4"
      }
    }
  },
  plugins: []
};

