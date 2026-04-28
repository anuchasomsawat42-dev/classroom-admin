import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#14213d",
        paper: "#f8fafc",
        mint: "#2a9d8f",
        coral: "#e76f51",
        gold: "#e9c46a"
      },
      boxShadow: {
        panel: "0 18px 60px rgba(20, 33, 61, 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
