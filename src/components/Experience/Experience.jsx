import { Fragment, useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";
import "./Experience.css";

// ============================================
// HOOK : Détection appareil tactile
// ============================================
function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    setIsTouch(mq.matches);

    const handler = (e) => setIsTouch(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return isTouch;
}

// ============================================
// PARSEUR de description
// ============================================
function splitDescription(text) {
  if (!text) return { intro: "", bullets: [] };

  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return { intro: "", bullets: [] };

  return {
    intro: lines[0] || "",
    bullets: lines
      .slice(1)
      .map((line) => line.replace(/^[•▪▸►-]\s*/, "").trim())
      .filter(Boolean),
  };
}

function Experience() {
  const { t } = useTranslation();
  const isTouch = useIsTouchDevice();

  const rawExperiences = t("experienceSection.items", { returnObjects: true });
  const experiences = Array.isArray(rawExperiences) ? rawExperiences : [];

  const parsedExperiences = useMemo(
    () =>
      experiences.map((item) => ({
        ...item,
        ...splitDescription(item.description),
      })),
    [experiences]
  );

  // ============================================
  // ÉTAT — Aucune activation par défaut
  // ============================================
  // CORRIGÉ : null au lieu de 0 → aucune expérience active au chargement.
  // L'utilisateur doit hover/cliquer pour voir un détail.
  const [activeIndex, setActiveIndex] = useState(null);

  const activeExperience =
    activeIndex !== null && activeIndex < parsedExperiences.length
      ? parsedExperiences[activeIndex]
      : null;

  const sectionRef = useRef(null);
  const tabRefs = useRef([]);

  const handleActivate = useCallback((index) => {
    setActiveIndex(index);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setActiveIndex(null);
    // On ne restore pas le focus ailleurs : le tab fermé reste dans le flow
  }, []);

  // ============================================
  // NAVIGATION CLAVIER — WAI-ARIA tablist pattern
  // ============================================
  const handleTabKeyDown = useCallback(
    (event, index) => {
      const count = parsedExperiences.length;
      if (count === 0) return;

      let newIndex = index;

      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown":
          event.preventDefault();
          newIndex = (index + 1) % count;
          break;
        case "ArrowLeft":
        case "ArrowUp":
          event.preventDefault();
          newIndex = (index - 1 + count) % count;
          break;
        case "Home":
          event.preventDefault();
          newIndex = 0;
          break;
        case "End":
          event.preventDefault();
          newIndex = count - 1;
          break;
        default:
          return;
      }

      handleActivate(newIndex);
      tabRefs.current[newIndex]?.focus();
    },
    [parsedExperiences.length, handleActivate]
  );

  // ============================================
  // OBSERVER — Ferme le panel quand on quitte la section
  // ============================================
  // CORRIGÉ : si l'utilisateur scroll hors de la section, on ferme TOUT
  // (setActiveIndex(null)) au lieu de reset à 0.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setActiveIndex(null);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // ============================================
  // RENDU — Panel détail (réutilisable)
  // ============================================
  const renderDetailPanel = (experience, index, isInline = false) => (
    <div
      className={`experience-detail-panel ${
        isInline
          ? "experience-detail-panel-inline"
          : "experience-detail-panel-desktop"
      }`}
      id={`experience-panel-${index}`}
      role="tabpanel"
      aria-labelledby={`experience-tab-${index}`}
      aria-live="polite"
    >
      {isInline && (
        <button
          type="button"
          className="experience-detail-close"
          onClick={handleCloseDetail}
          aria-label={t("experienceSection.close") || "Fermer"}
        >
          <X size={20} strokeWidth={2.5} aria-hidden="true" />
        </button>
      )}

      <div className="experience-detail-glow" aria-hidden="true"></div>

      <div className="experience-detail-top">
        <div className="experience-detail-logo-shell">
          <img
            src={experience.logo}
            alt=""
            className="experience-detail-logo"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="experience-detail-head">
          <p className="experience-detail-role">{experience.role}</p>
          <h3 className="experience-detail-company">{experience.company}</h3>

          <div className="experience-detail-meta">
            <span className="experience-detail-location">
              {experience.location}
            </span>
            <span className="experience-detail-separator" aria-hidden="true">
              •
            </span>
            <time className="experience-detail-period" dateTime={experience.period}>
              {experience.period}
            </time>
          </div>
        </div>
      </div>

      <div className="experience-detail-body">
        {experience.intro && (
          <div className="experience-detail-intro-block">
            <span className="experience-detail-label">
              {t("experienceSection.overviewLabel")}
            </span>
            <p className="experience-detail-intro">{experience.intro}</p>
          </div>
        )}

        {experience.bullets?.length > 0 && (
          <ul
            className="experience-detail-highlights"
            role="list"
            key={`highlights-${index}`}
          >
            {experience.bullets.map((point, pointIndex) => (
              <li
                key={pointIndex}
                className="experience-detail-highlight"
                style={{ "--highlight-delay": `${pointIndex * 80}ms` }}
              >
                <div
                  className="experience-detail-highlight-index"
                  aria-hidden="true"
                >
                  {String(pointIndex + 1).padStart(2, "0")}
                </div>
                <p className="experience-detail-highlight-text">{point}</p>
              </li>
            ))}
          </ul>
        )}

        {experience.stack?.length > 0 && (
          <div className="experience-detail-footer">
            <ul className="experience-detail-tags" role="list">
              {experience.stack.map((tech, techIndex) => (
                <li key={techIndex} className="experience-detail-tag">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );

  if (parsedExperiences.length === 0) {
    return null;
  }

  // Progression : 0 si rien d'actif, sinon position de l'actif
  const progressPercent =
    parsedExperiences.length > 1 && activeIndex !== null
      ? (activeIndex / (parsedExperiences.length - 1)) * 100
      : 0;

  return (
    <section
      ref={sectionRef}
      className="experience-section section-shell"
      id="experience"
      aria-labelledby="experience-title"
    >
      <header className="experience-header">
        <p className="section-kicker">{t("experienceSection.kicker")}</p>
        <h2 id="experience-title" className="section-title">
          {t("experienceSection.title")}
        </h2>
        <p className="section-description">{t("experienceSection.intro")}</p>
        <p className="experience-helper">{t("experienceSection.helper")}</p>
      </header>

      <div
        className="experience-timeline-shell"
        style={{ "--exp-count": parsedExperiences.length }}
      >
        <div className="experience-timeline-track" aria-hidden="true"></div>
        <div
          className="experience-timeline-progress"
          aria-hidden="true"
          style={{ "--progress": `${progressPercent}%` }}
        ></div>

        <div
          className="experience-timeline"
          role="tablist"
          aria-label={t("experienceSection.timelineAriaLabel")}
        >
          {parsedExperiences.map((item, index) => {
            const isActive = index === activeIndex;

            return (
              // CORRIGÉ : Fragment pour grouper le bouton + le panel inline
              // → le panel s'affiche DIRECTEMENT après le bouton actif (entre N et N+1)
              <Fragment key={index}>
                <button
                  ref={(el) => (tabRefs.current[index] = el)}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`experience-panel-${index}`}
                  id={`experience-tab-${index}`}
                  // Roving tabindex : si rien d'actif, le 1er est focusable.
                  // Sinon, l'actif est focusable.
                  tabIndex={
                    activeIndex === null
                      ? index === 0
                        ? 0
                        : -1
                      : isActive
                      ? 0
                      : -1
                  }
                  className={`experience-stop ${isActive ? "is-active" : ""} ${
                    index % 2 === 0 ? "is-top" : "is-bottom"
                  }`}
                  onMouseEnter={!isTouch ? () => handleActivate(index) : undefined}
                  onClick={() => handleActivate(index)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                >
                  <span className="experience-stop-node" aria-hidden="true">
                    <span className="experience-stop-node-core"></span>
                    {isActive && (
                      <span className="experience-stop-node-pulse"></span>
                    )}
                  </span>

                  <span className="experience-stop-card">
                    <span className="experience-stop-logo-shell">
                      <img
                        src={item.logo}
                        alt=""
                        className="experience-stop-logo"
                        loading="lazy"
                        decoding="async"
                      />
                    </span>

                    <span className="experience-stop-text">
                      <span className="experience-stop-topline">
                        <time
                          className="experience-stop-period"
                          dateTime={item.period}
                        >
                          {item.period}
                        </time>
                        <span
                          className={`experience-stop-badge ${
                            isActive ? "is-active" : "is-inactive"
                          }`}
                        >
                          {isActive
                            ? t("experienceSection.badges.active")
                            : t("experienceSection.badges.inactive")}
                        </span>
                      </span>

                      <span className="experience-stop-company">
                        {item.company}
                      </span>
                      <span className="experience-stop-role">{item.role}</span>
                    </span>
                  </span>
                </button>

                {/* CORRIGÉ : Panel inline rendu DIRECTEMENT après le bouton actif
                    → en mobile, il s'affiche entre la card N et la card N+1
                    Visible uniquement sur mobile via CSS */}
                {isActive && renderDetailPanel(item, index, true)}
              </Fragment>
            );
          })}
        </div>
      </div>

      {/* Panel desktop : rendu en bas, hors de la timeline.
          Visible uniquement sur desktop via CSS (≥ 821px) */}
      {activeExperience &&
        renderDetailPanel(activeExperience, activeIndex, false)}
    </section>
  );
}

export default Experience;