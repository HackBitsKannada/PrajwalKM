import plugin from "tailwindcss/plugin";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    screens: {
      xs: "380px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
      "3xl": "1920px",
    },
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", sm: "2rem", lg: "3rem" },
    },
    extend: {
      colors: {
        void: "#050508",
        deep: "#0B0B14",
        surface: "#12121F",
        ink: "#FFFFFF",
        mist: "#9CA3AF",
        "mist-dim": "#6B7280",
        neon: {
          purple: "#A855F7",
          blue: "#00B7FF",
          green: "#39FF88",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Space Grotesk"', "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      fontSize: {
        "display-xl": [
          "clamp(2.75rem, 10vw, 7.5rem)",
          { lineHeight: "0.95", letterSpacing: "-0.03em", fontWeight: "700" },
        ],
        "display-lg": [
          "clamp(2.25rem, 7vw, 5rem)",
          { lineHeight: "1", letterSpacing: "-0.025em", fontWeight: "700" },
        ],
        "display-md": [
          "clamp(1.875rem, 4.5vw, 3.25rem)",
          { lineHeight: "1.08", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        heading: [
          "clamp(1.375rem, 2.6vw, 1.875rem)",
          { lineHeight: "1.2", fontWeight: "600" },
        ],
        "body-lg": ["clamp(1.0625rem, 1.6vw, 1.25rem)", { lineHeight: "1.7" }],
        eyebrow: ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.3em" }],
      },
      letterSpacing: {
        cinematic: "0.4em",
      },
      boxShadow: {
        "glow-purple": "0 0 20px rgba(168,85,247,0.45), 0 0 60px rgba(168,85,247,0.22)",
        "glow-blue": "0 0 20px rgba(0,183,255,0.45), 0 0 60px rgba(0,183,255,0.22)",
        "glow-green": "0 0 18px rgba(57,255,136,0.4), 0 0 50px rgba(57,255,136,0.18)",
        "inner-glow": "inset 0 0 40px rgba(168,85,247,0.15)",
        "neon-ring": "0 0 0 1px rgba(0,183,255,0.5), 0 0 24px rgba(0,183,255,0.35)",
        panel: "0 24px 60px -24px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.06)",
      },
      dropShadow: {
        "glow-purple": "0 0 14px rgba(168,85,247,0.7)",
        "glow-blue": "0 0 14px rgba(0,183,255,0.7)",
        "glow-green": "0 0 12px rgba(57,255,136,0.65)",
      },
      backgroundImage: {
        "neon-gradient": "linear-gradient(135deg, #A855F7 0%, #00B7FF 100%)",
        "neon-gradient-full":
          "linear-gradient(135deg, #A855F7 0%, #00B7FF 55%, #39FF88 100%)",
        "grid-lines":
          "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
        shimmer:
          "linear-gradient(110deg, transparent 20%, rgba(255,255,255,0.18) 50%, transparent 80%)",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        "glow-pulse": {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        flicker: {
          "0%, 19%, 21%, 23%, 25%, 54%, 56%, 100%": { opacity: "1" },
          "20%, 24%, 55%": { opacity: "0.4" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "gradient-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        glitch: {
          "0%, 100%": { transform: "translate(0)" },
          "20%": { transform: "translate(-2px, 1px)" },
          "40%": { transform: "translate(2px, -1px)" },
          "60%": { transform: "translate(-1px, -1px)" },
          "80%": { transform: "translate(1px, 2px)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "float-slow": "float 9s ease-in-out infinite",
        "glow-pulse": "glow-pulse 3s ease-in-out infinite",
        flicker: "flicker 4s linear infinite",
        scan: "scan 6s linear infinite",
        shimmer: "shimmer 2.5s linear infinite",
        "gradient-pan": "gradient-pan 8s ease infinite",
        "fade-up": "fade-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in": "fade-in 0.8s ease-out both",
        blink: "blink 1s step-end infinite",
        "spin-slow": "spin-slow 24s linear infinite",
        glitch: "glitch 0.4s steps(2) infinite",
      },
    },
  },
  plugins: [
    plugin(({ addUtilities }) => {
      addUtilities({
        ".text-glow-purple": {
          textShadow: "0 0 12px rgba(168,85,247,0.7), 0 0 32px rgba(168,85,247,0.4)",
        },
        ".text-glow-blue": {
          textShadow: "0 0 12px rgba(0,183,255,0.7), 0 0 32px rgba(0,183,255,0.4)",
        },
        ".text-glow-green": {
          textShadow: "0 0 10px rgba(57,255,136,0.65), 0 0 28px rgba(57,255,136,0.35)",
        },
        ".text-gradient-neon": {
          backgroundImage: "linear-gradient(135deg, #A855F7 0%, #00B7FF 55%, #39FF88 100%)",
          backgroundSize: "200% auto",
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
          color: "transparent",
          WebkitTextFillColor: "transparent",
        },
        ".hairline": {
          border: "1px solid rgba(255,255,255,0.08)",
        },
        ".no-scrollbar": {
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        },
        ".safe-bottom": {
          paddingBottom: "env(safe-area-inset-bottom)",
        },
        ".perspective": { perspective: "1000px" },
        ".preserve-3d": { transformStyle: "preserve-3d" },
        ".backface-hidden": { backfaceVisibility: "hidden" },
        ".gpu": { transform: "translateZ(0)", willChange: "transform" },
      });
    }),
  ],
};
