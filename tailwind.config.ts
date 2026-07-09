import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        mist: "#f5f7f8",
        leaf: "#2f6f4e",
        skydeep: "#1d4f73",
        line: "#e5e7eb",
      },
      boxShadow: {
        soft: "0 24px 70px rgba(17, 24, 39, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
