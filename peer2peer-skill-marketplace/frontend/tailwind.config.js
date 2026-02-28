/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        primary: {
          50:  "#f0f4ff",
          100: "#dde7ff",
          200: "#c3d0ff",
          300: "#9db1ff",
          400: "#7a8fff",
          500: "#5b6af0",
          600: "#4a55e0",
          700: "#3c44c4",
          800: "#32399e",
          900: "#2d337c",
          950: "#1c1f4d",
        },
        accent: {
          400: "#fb923c",
          500: "#f97316",
          600: "#ea6a0a",
        },
      },
      backgroundImage: {
        "hero-gradient": "linear-gradient(135deg, #5b6af0 0%, #a78bfa 50%, #f97316 100%)",
        "card-gradient": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(91,106,240,0.15)",
        "card-hover": "0 8px 40px -4px rgba(91,106,240,0.25)",
        soft: "0 2px 16px rgba(0,0,0,0.08)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
