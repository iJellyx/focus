import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1F2937",
        forest: "#0F3D2E",
        green: {
          DEFAULT: "#2F855A",
          50: "#F0F4F1",
          100: "#D5E5DA",
        },
        sage: "#F0F4F1",
        grey: "#6B7280",
        rule: "#D1D5DB",
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
        serif: ['"Playfair Display"', "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
