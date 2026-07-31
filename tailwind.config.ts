import type { Config } from "tailwindcss";
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: { primary: { DEFAULT: "#FF6501", hover: "#B84300" }, secondary: "#F7D8C4", surface: { DEFAULT: "#F4F5F7", deep: "#141416" }, ink: { DEFAULT: "#1A1A1C", sec: "#333333" }, border: "#E2E2E4" }, fontFamily: { heading: ["Poppins", "sans-serif"], body: ["Inter", "sans-serif"] }, borderRadius: { card: "16px", btn: "12px" }, keyframes: { float: { "0%,100%": { transform: "translate(0,0)" }, "50%": { transform: "translate(8px,-16px)" } } }, animation: { float: "float 8s ease-in-out infinite" } } },
  plugins: [],
} satisfies Config;
