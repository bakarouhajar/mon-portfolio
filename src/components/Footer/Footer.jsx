import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { MapPin, Mail, ArrowUp } from "lucide-react";
import "./Footer.css";

const SCROLL_THRESHOLD = 400;

function Footer() {
  const { t } = useTranslation();
  const [showBackToTop, setShowBackToTop] = useState(false);

  // ============================================
  // SCROLL DETECTION pour back-to-top
  // ============================================
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setShowBackToTop(window.scrollY > SCROLL_THRESHOLD);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ============================================
  // SCROLL TO TOP — Smooth, respecte reduced motion
  // ============================================
  const handleBackToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer className="footer" role="contentinfo">
        {/* ============================================
            ICÔNES SOCIALES — Cercles minimalistes
            ============================================
            3 cercles : LinkedIn / GitHub / Email
            Centrés, sobres, avec hover élégant */}
        <nav
          className="footer-socials"
          aria-label={t("footer.socialsAriaLabel")}
        >
          <a
            href="https://www.linkedin.com/in/hajar-bakarou-655521233/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-social"
            aria-label="LinkedIn"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.063 2.063 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
          </a>

          <a
            href="https://github.com/bakarouhajar"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-social"
            aria-label="GitHub"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.005 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
            </svg>
          </a>

          <a
            href="mailto:bakarouhajar1@gmail.com"
            className="footer-social"
            aria-label="Email"
          >
            <Mail size={15} strokeWidth={2.2} aria-hidden="true" />
          </a>
        </nav>

        {/* ============================================
            LOCALISATION — Touche personnelle
            ============================================ */}
        <p className="footer-location">
          <MapPin size={12} strokeWidth={2.4} aria-hidden="true" />
          <span>{t("footer.location")}</span>
        </p>

        {/* ============================================
            COPYRIGHT — Année dynamique
            ============================================ */}
        <p className="footer-copyright">
          © {currentYear} Hajar Bakarou
        </p>
      </footer>

      {/* ============================================
          BOUTON FLOTTANT — Retour en haut
          ============================================ */}
      <button
        type="button"
        onClick={handleBackToTop}
        className={`back-to-top ${showBackToTop ? "is-visible" : ""}`}
        aria-label={t("footer.backToTop")}
        aria-hidden={!showBackToTop}
        tabIndex={showBackToTop ? 0 : -1}
      >
        <ArrowUp size={18} strokeWidth={2.6} aria-hidden="true" />
      </button>
    </>
  );
}

export default Footer;