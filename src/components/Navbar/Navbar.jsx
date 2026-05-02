import { useEffect, useRef, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Sun, Moon, Monitor } from "lucide-react";
import flagFr from "../../assets/flag-fr.svg";
import flagEn from "../../assets/flag-en.svg";
import flagDe from "../../assets/flag-de.svg";
import "./Navbar.css";

const LANGUAGES = [
  { code: "fr", label: "Français", flag: flagFr },
  { code: "en", label: "English", flag: flagEn },
  { code: "de", label: "Deutsch", flag: flagDe },
];

const NAV_LINKS = [
  { id: "home", href: "#home", key: "home" },
  { id: "education", href: "#education", key: "education.kicker" },
  { id: "experience", href: "#experience", key: "experience" },
  { id: "projects", href: "#projects", key: "projects" },
  { id: "skills", href: "#skills", key: "skills" },
  { id: "certifications", href: "#certifications", key: "certifications" },
  { id: "contact", href: "#contact", key: "contact" },
];

const MOBILE_BREAKPOINT = "(max-width: 1180px)";

// Sélecteurs des éléments focusables — utile pour le focus trap
const FOCUSABLE_SELECTORS =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Navbar({
  theme,
  themeMode,
  cycleTheme,
  currentLanguage,
  handleLanguageChange,
}) {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const navRef = useRef(null);
  const burgerRef = useRef(null);
  const navContentRef = useRef(null);

  const closeMenu = useCallback(() => setIsMenuOpen(false), []);
  const toggleMenu = useCallback(() => setIsMenuOpen((prev) => !prev), []);

  // ============================================
  // 1. SCROLL WATCHER — effet "scrolled" + progress bar
  // ============================================
  useEffect(() => {
    let rafId = null;

    const handleScroll = () => {
      // requestAnimationFrame : on throttle naturellement à 60fps
      // → bien plus performant que de réagir à chaque event scroll
      if (rafId) return;

      rafId = window.requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;

        setIsScrolled(scrollY > 20);
        setScrollProgress(docHeight > 0 ? (scrollY / docHeight) * 100 : 0);

        rafId = null;
      });
    };

    handleScroll(); // Init au mount
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // ============================================
  // 2. ACTIVE SECTION — IntersectionObserver
  // ============================================
  // Détecte quelle section est visible et met à jour le lien actif
  useEffect(() => {
    const sections = NAV_LINKS
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean); // Au cas où une section n'existe pas encore

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // On prend la section avec le plus grand ratio visible
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible) {
          setActiveSection(visible.target.id);
        }
      },
      {
        // rootMargin : on décale la zone de détection pour tenir compte de la navbar
        // -40% en bas → la section est "active" quand son centre passe le milieu de l'écran
        rootMargin: "-20% 0px -40% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  // ============================================
  // 3. SCROLL CLOSE — ferme le menu mobile au scroll
  // ============================================
  useEffect(() => {
    if (!isMenuOpen) return;

    const mediaQuery = window.matchMedia(MOBILE_BREAKPOINT);
    if (!mediaQuery.matches) return;

    const initialScrollY = window.scrollY;

    const handleScroll = () => {
      if (Math.abs(window.scrollY - initialScrollY) > 40) {
        closeMenu();
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMenuOpen, closeMenu]);

  // ============================================
  // 4. CLICK OUTSIDE — ferme le menu
  // ============================================
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        closeMenu();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen, closeMenu]);

  // ============================================
  // 5. ESCAPE KEY + FOCUS TRAP
  // ============================================
  // Standard WCAG : dans un menu modal mobile, le Tab doit boucler dans le menu
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event) => {
      // ESCAPE : ferme le menu et restaure le focus sur le burger
      if (event.key === "Escape") {
        closeMenu();
        burgerRef.current?.focus();
        return;
      }

      // TAB : focus trap
      if (event.key !== "Tab") return;

      const navEl = navRef.current;
      if (!navEl) return;

      const focusables = navEl.querySelectorAll(FOCUSABLE_SELECTORS);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      // Shift+Tab sur le 1er élément → on saute au dernier
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
      // Tab sur le dernier élément → on saute au premier
      else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen, closeMenu]);

  // ============================================
  // 6. SCROLL LOCK — bloque le scroll body quand menu mobile ouvert
  // ============================================
  useEffect(() => {
    if (!isMenuOpen) return;

    const mediaQuery = window.matchMedia(MOBILE_BREAKPOINT);
    if (!mediaQuery.matches) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isMenuOpen]);

  // ============================================
  // 7. RESIZE — ferme le menu si on passe en desktop
  // ============================================
  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_BREAKPOINT);

    const handleChange = (e) => {
      if (!e.matches) closeMenu();
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [closeMenu]);

  // ============================================
  // RENDU
  // ============================================

  // Icône, label et NEXT label pour le bouton thème
  // (le tooltip enrichi montre vers quel état on bascule)
  const getThemeButton = () => {
    if (themeMode === "light") {
      return {
        Icon: Moon,
        label: t("themeDarkShort"),
      };
    }
    return {
      Icon: Sun,
      label: t("themeLightShort"),
    };
  };

  const { Icon: ThemeIcon, label: themeLabel} =
    getThemeButton();

  return (
    <>
      {/* SKIP LINK — Accessibilité WCAG AAA
          Invisible sauf quand on lui donne le focus (Tab depuis le top de la page).
          Permet aux utilisateurs clavier/lecteur d'écran de sauter la navbar. */}
      <a href="#home" className="skip-link">
        {t("skipToContent") || "Aller au contenu principal"}
      </a>

      <header
        className={`navbar ${isScrolled ? "scrolled" : ""}`}
        ref={navRef}
      >
        {/* Progress bar — montre la progression du scroll dans la page */}
        <div
          className="scroll-progress"
          style={{ transform: `scaleX(${scrollProgress / 100})` }}
          aria-hidden="true"
        />

        <a
          href="#home"
          className="brand"
          onClick={closeMenu}
          aria-label="Accueil — HB"
        >
          HB
        </a>

        <button
          ref={burgerRef}
          className={`burger-btn ${isMenuOpen ? "active" : ""}`}
          onClick={toggleMenu}
          type="button"
          aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
        >
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
        </button>

        <div
          ref={navContentRef}
          id="primary-navigation"
          className={`nav-content ${isMenuOpen ? "open" : ""}`}
        >
          <nav className="nav-links" aria-label="Navigation principale">
            {NAV_LINKS.map(({ id, href, key }) => (
              <a
                key={id}
                href={href}
                onClick={closeMenu}
                className={activeSection === id ? "active" : ""}
                aria-current={activeSection === id ? "page" : undefined}
              >
                {t(key)}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <div
              className="language-switcher"
              role="group"
              aria-label="Sélecteur de langue"
            >
              {LANGUAGES.map(({ code, label, flag }) => (
                <button
                  key={code}
                  className={`language-flag-btn ${currentLanguage === code ? "active" : ""
                    }`}
                  onClick={() => handleLanguageChange(code)}
                  aria-label={label}
                  aria-pressed={currentLanguage === code}
                  title={label}
                  type="button"
                >
                  <img
                    src={flag}
                    alt=""
                    className="flag-icon"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>

            {/* Bouton thème avec tooltip enrichi via data-tooltip */}
            <button
              className="theme-toggle"
              onClick={cycleTheme}
              type="button"
           
            >
              <ThemeIcon size={16} strokeWidth={2.2} aria-hidden="true" />
              <span className="theme-toggle-label">{themeLabel}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

export default Navbar;