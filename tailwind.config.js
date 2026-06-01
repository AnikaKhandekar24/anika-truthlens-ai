/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      colors: {
        ink: "#071019",
        panel: "#0c1724",
        line: "rgba(148, 163, 184, 0.22)"
      },
      boxShadow: {
        glow: "0 0 40px rgba(45, 212, 191, 0.16)",
        card: "0 22px 70px rgba(0, 0, 0, 0.34)"
      },
      animation: {
        float: "float 7s ease-in-out infinite",
        scan: "scan 2.4s ease-in-out infinite",
        rise: "rise 520ms ease both"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" }
        },
        scan: {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(120%)" }
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      }
    }
  },
  plugins: []
};
