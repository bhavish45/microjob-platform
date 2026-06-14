/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
        colors: {
            "inverse-primary": "#006c48", "on-primary": "#003823", "on-secondary-container": "#00344e",
            "secondary-fixed-dim": "#89ceff", "on-primary-fixed-variant": "#005235", "primary-container": "#5ed29c",
            "surface-bright": "#363a39", "outline-variant": "#3d4a42", "secondary": "#89ceff",
            "surface-container": "#1c201f", "surface-dim": "#101413", "tertiary-fixed": "#cce9dc",
            "on-secondary-fixed": "#001e2f", "secondary-container": "#00a2e6", "on-secondary": "#00344d",
            "on-tertiary-fixed-variant": "#324c43", "on-surface": "#e0e3e1", "background": "#101413",
            "on-error": "#690005", "inverse-on-surface": "#2d3130", "surface-variant": "#313634",
            "inverse-surface": "#e0e3e1", "primary-fixed-dim": "#68dca5", "on-surface-variant": "#bccac0",
            "primary-fixed": "#85f9c0", "on-secondary-fixed-variant": "#004c6e", "primary": "#7befb6",
            "surface-container-highest": "#313634", "on-background": "#e0e3e1", "on-error-container": "#ffdad6",
            "surface-container-low": "#181c1b", "error-container": "#93000a", "surface": "#101413",
            "error": "#ffb4ab", "secondary-fixed": "#c9e6ff", "surface-container-lowest": "#0b0f0e",
            "on-tertiary-fixed": "#052018", "on-tertiary-container": "#375148", "outline": "#87948b",
            "on-primary-fixed": "#002113", "tertiary-fixed-dim": "#b0cdc1", "surface-tint": "#68dca5",
            "tertiary": "#c2dfd3", "tertiary-container": "#a7c3b7", "surface-container-high": "#262b2a",
            "on-tertiary": "#1c352d", "on-primary-container": "#005839"
        },
        borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" },
        spacing: { "gutter": "2rem", "grid-50": "50vw", "margin-mobile": "1.5rem", "grid-25": "25vw", "grid-75": "75vw", "margin-desktop": "4rem" },
        fontFamily: {
            "eyebrow": ["Plus Jakarta Sans", "sans-serif"], "headline-lg": ["Inter", "sans-serif"], "headline-xl": ["Inter", "sans-serif"],
            "body": ["Inter", "sans-serif"], "label-bold": ["Plus Jakarta Sans", "sans-serif"], "headline-secondary": ["EB Garamond", "serif"],
            "headline-lg-mobile": ["Inter", "sans-serif"]
        },
        fontSize: {
            "eyebrow": ["12px", { lineHeight: "1.5", letterSpacing: "0.1em", fontWeight: "700" }],
            "headline-lg": ["40px", { lineHeight: "1.1", letterSpacing: "-0.03em", fontWeight: "800" }],
            "headline-xl": ["64px", { lineHeight: "1.1", letterSpacing: "-0.04em", fontWeight: "800" }],
            "body": ["16px", { lineHeight: "1.6", fontWeight: "400" }],
            "label-bold": ["14px", { lineHeight: "1.4", fontWeight: "700" }],
            "headline-secondary": ["32px", { lineHeight: "1.2", fontWeight: "400" }],
            "headline-lg-mobile": ["32px", { lineHeight: "1.1", letterSpacing: "-0.03em", fontWeight: "800" }]
        }
    }
  },
  plugins: [],
}
