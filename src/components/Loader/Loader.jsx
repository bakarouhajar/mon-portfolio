import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import "./Loader.css";

function Loader({ theme, isExiting = false }) {
  const { t } = useTranslation();
  const [dotCount, setDotCount] = useState(0);

  // ============================================
  // Animation des 3 points : "Loading." → ".." → "..."
  // ============================================
  // Effet visuel "ça travaille" sans surcharger l'animation principale.
  // 500ms par cycle = rythme naturel et lisible.
  useEffect(() => {
    if (isExiting) return; // On fige les points pendant le fade-out

    const interval = setInterval(() => {
      setDotCount((prev) => (prev + 1) % 4); // 0, 1, 2, 3, 0, 1...
    }, 500);

    return () => clearInterval(interval);
  }, [isExiting]);

  const dots = ".".repeat(dotCount);

  return (
    <div
      className={`loader-screen ${theme} ${isExiting ? "exiting" : ""}`}
      // ARIA : lecteur d'écran annonce "Chargement en cours" et l'état
      role="status"
      aria-live="polite"
      aria-label={t("loading")}
    >
      {/* Glows d'ambiance en background */}
      <div className="loader-bg-effects" aria-hidden="true">
        <div className="glow glow1"></div>
        <div className="glow glow2"></div>
      </div>

      <div className="loader-content">
        <div className="loader-logo-wrapper">
          {/* Ring extérieur avec gradient animé (rotation) */}
          <div className="loader-ring" aria-hidden="true"></div>

          {/* Logo "HB" central avec pulse subtil */}
          <div className="loader-logo">HB</div>
        </div>

        {/* Texte avec dots animés (séparés pour ne pas casser l'a11y) */}
        <p className="loader-text">
          {t("loading")}
          <span className="loader-dots" aria-hidden="true">
            {dots}
          </span>
        </p>

        {/* Barre de progression en bas (purement décorative, indéterminée) */}
        <div className="loader-progress" aria-hidden="true">
          <div className="loader-progress-bar"></div>
        </div>
      </div>
    </div>
  );
}

export default Loader;