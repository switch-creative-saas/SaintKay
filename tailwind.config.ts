import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { agency: "#1E295E", ink: "#12162D", muted: "#686868", line: "#dbdbdb", mist: "#f8f8f8" },
      fontFamily: { display: ["var(--font-saira)", "sans-serif"], body: ["var(--font-roboto)", "sans-serif"] }
    }
  },
  plugins: []
};
export default config;
