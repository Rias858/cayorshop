/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cayor: {
          night: "#1B2A4A", // Indigo Nuit — en-têtes, sidebar admin
          blue: "#2F4C86", // Bleu Wax — couleur primaire
          blueLight: "#4C6BAA",
          blueSoft: "#EEF2FA",
          gold: "#E8A33D", // Or Sahel — accent, prix, CTA
          goldDark: "#C97C1B",
          goldSoft: "#FBF1DF",
          coral: "#E0633B", // Corail Thiès — promos, alertes (usage rare)
          coralDark: "#B8462A",
          sand: "#F7F3EC", // Sable — fond clair
          charcoal: "#1A1D23", // Texte / fond sombre profond
          ink: "#14161B",
          surfaceDark: "#1D2028",
          borderDark: "#2B2F3A",
        },
      },
      fontFamily: {
        display: ["Fraunces", "ui-serif", "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 10px -2px rgba(27,42,74,0.08), 0 1px 3px -1px rgba(27,42,74,0.06)",
        cardHover: "0 12px 28px -8px rgba(27,42,74,0.18)",
      },
      borderRadius: {
        xl2: "1.1rem",
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        fadeInUp: "fadeInUp 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};
