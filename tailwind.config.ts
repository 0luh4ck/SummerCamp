import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          white: "#FFFFFF",
          blue: "#1D4ED8",
          "blue-light": "#3B82F6",
          black: "#0A0A0A",
          "gray-900": "#111827",
        },
      },
    },
  },
  plugins: [],
};

export default config;
