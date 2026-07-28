import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { X, Lock, ChevronLeft, ChevronRight } from "lucide-react";

const FOCUSABLE_SELECTORS =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Normalise les médias en ne gardant que les images.
// Accepte plusieurs formats pour la rétrocompatibilité :
// - Tableau de strings ["url1", "url2"]
// - Tableau d'objets [{ type, src, poster }] -> les entrées "video" sont filtrées
// - Champ legacy "screenshots" (array de strings)
function normalizeMedia(project) {
  // Si nouveau format "media" (recommandé)
  if (project.media?.length > 0) {
    return project.media
      .map((item) => (typeof item === "string" ? { type: "image", src: item } : item))
      .filter((item) => item.type !== "video")
      .map((item) => ({ ...item, type: "image" }));
  }
  // Fallback : ancien format "screenshots"
  if (project.screenshots?.length > 0) {
    return project.screenshots.map((src) => ({ type: "image", src }));
  }
  return [];
}

function ProjectModal({ project, onClose }) {
  const { t } = useTranslation();
  const modalRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previouslyFocusedRef = useRef(null);

  const [currentSlide, setCurrentSlide] = useState(0);
  const mediaItems = normalizeMedia(project);
  const currentMedia = mediaItems[currentSlide];

  // ============================================
  // FOCUS MANAGEMENT
  // ============================================
  useEffect(() => {
    previouslyFocusedRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    return () => {
      previouslyFocusedRef.current?.focus();
    };
  }, []);

  // ============================================
  // ESCAPE + FOCUS TRAP
  // ============================================
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const modalEl = modalRef.current;
      if (!modalEl) return;

      const focusables = modalEl.querySelectorAll(FOCUSABLE_SELECTORS);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // ============================================
  // SCROLL LOCK
  // ============================================
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  // ============================================
  // NAVIGATION
  // ============================================
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % mediaItems.length);
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + mediaItems.length) % mediaItems.length
    );
  };

  const categoryLabel = t(`projectsSection.filters.${project.category}`);

  return (
    <div
      className="project-modal-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={modalRef}
        className="project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeBtnRef}
          type="button"
          className="project-modal-close"
          onClick={onClose}
          aria-label={t("projectsSection.ui.close")}
        >
          <X size={22} strokeWidth={2.4} aria-hidden="true" />
        </button>

        {/* ============================================
            HEADER
            ============================================ */}
        <header className="project-modal-header">
          <div className="project-modal-meta">
            <span
              className={`project-modal-category project-card-category-${project.category}`}
            >
              {categoryLabel}
            </span>
            <span className="project-modal-private-badge">
              <Lock size={11} strokeWidth={2.4} aria-hidden="true" />
              {t("projectsSection.ui.private")}
            </span>
          </div>

          <h2 id="project-modal-title" className="project-modal-title">
            {project.title}
          </h2>

          <div className="project-modal-info">
            {project.year && (
              <span className="project-modal-info-item">
                <strong>{t("projectsSection.ui.year")}</strong>
                {project.year}
              </span>
            )}
            {project.role && (
              <span className="project-modal-info-item">
                <strong>{t("projectsSection.ui.role")}</strong>
                {project.role}
              </span>
            )}
          </div>
        </header>

        {/* ============================================
            GALERIE — Images uniquement
            ============================================ */}
        {mediaItems.length > 0 && (
          <div className="project-modal-gallery">
            <div className="project-modal-screenshot-wrapper">
              <img
                key={`image-${currentSlide}`}
                src={currentMedia.src}
                alt=""
                className="project-modal-screenshot"
                loading="lazy"
                decoding="async"
              />

              {/* Boutons navigation (visibles si > 1 média) */}
              {mediaItems.length > 1 && (
                <>
                  <button
                    type="button"
                    className="project-modal-nav project-modal-nav-prev"
                    onClick={prevSlide}
                    aria-label={t("projectsSection.ui.previousMedia") || "Média précédent"}
                  >
                    <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="project-modal-nav project-modal-nav-next"
                    onClick={nextSlide}
                    aria-label={t("projectsSection.ui.nextMedia") || "Média suivant"}
                  >
                    <ChevronRight size={20} strokeWidth={2.4} aria-hidden="true" />
                  </button>

                  {/* Indicateurs (dots) */}
                  <div className="project-modal-dots" role="tablist">
                    {mediaItems.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        role="tab"
                        aria-selected={idx === currentSlide}
                        aria-label={`Image ${idx + 1} sur ${mediaItems.length}`}
                        className={`project-modal-dot ${
                          idx === currentSlide ? "is-active" : ""
                        }`}
                        onClick={() => setCurrentSlide(idx)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ============================================
            BODY
            ============================================ */}
        <div className="project-modal-body">
          {project.context && (
            <section className="project-modal-section">
              <h3 className="project-modal-section-title">
                {t("projectsSection.ui.context")}
              </h3>
              <p className="project-modal-section-text">{project.context}</p>
            </section>
          )}

          {project.challenges?.length > 0 && (
            <section className="project-modal-section">
              <h3 className="project-modal-section-title">
                {t("projectsSection.ui.challenges")}
              </h3>
              <ul className="project-modal-list" role="list">
                {project.challenges.map((item, idx) => (
                  <li key={idx} className="project-modal-list-item">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {project.solutions?.length > 0 && (
            <section className="project-modal-section">
              <h3 className="project-modal-section-title">
                {t("projectsSection.ui.solutions")}
              </h3>
              <ul className="project-modal-list" role="list">
                {project.solutions.map((item, idx) => (
                  <li key={idx} className="project-modal-list-item">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {project.stack?.length > 0 && (
            <section className="project-modal-section">
              <h3 className="project-modal-section-title">
                {t("projectsSection.ui.stack")}
              </h3>
              <ul className="project-modal-tags" role="list">
                {project.stack.map((tech) => (
                  <li key={tech} className="project-modal-tag">
                    {tech}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProjectModal;