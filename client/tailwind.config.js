/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        aura: {
          bg: "#FAF7F2",
          surface: "#FFFFFF",
          border: "#E8E0D4",
          muted: "#9E9484",
          dark: "#1C1917",
          terracotta: {
            DEFAULT: "#D96538",
            hover: "#C2562D",
          },
          sage: {
            DEFAULT: "#477955",
          },
          amber: {
            DEFAULT: "#C58B39",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};