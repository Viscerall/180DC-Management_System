import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "hsl(224 76% 48%)",
          foreground: "hsl(210 40% 98%)",
        },
        background: "hsl(0 0% 100%)",
        foreground: "hsl(224 71% 4%)",
        card: "hsl(0 0% 100%)",
        "card-foreground": "hsl(224 71% 4%)",
        muted: "hsl(220 14% 96%)",
        "muted-foreground": "hsl(220 9% 46%)",
        border: "hsl(214 32% 91%)",
      },
      borderRadius: {
        lg: "0.625rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
    },
  },
};

export default config;