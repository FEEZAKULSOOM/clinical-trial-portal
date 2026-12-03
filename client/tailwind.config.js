/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        aura: {
          bg: "#F4F9FA",
          surface: "#FFFFFF",
          border: "#CBD5E1",
          muted: "#666666",
          dark: "#0F2942",
          teal: {
            DEFAULT: "#005670",
            hover: "#004257",
            bright: "#00A8B5",
          },
          terracotta: {
            DEFAULT: "#005670",
            hover: "#004257",
          },
          sage: {
            DEFAULT: "#28A745",
          },
          amber: {
            DEFAULT: "#D97706",
          },
          alert: {
            DEFAULT: "#C92A2A",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};