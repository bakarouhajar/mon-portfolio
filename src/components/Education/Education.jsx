import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import "./Education.css";

const MAX_CASCADE_DELAY = 540;
const CASCADE_STEP = 90;

// Sous-composant interne : évite la duplication du JSX
function EducationContent({ item }) {
  return (
    <div className="education-content">
      <time className="education-period" dateTime={item.period}>
        {item.period}
      </time>
      <h3 className="education-degree">{item.title}</h3>
      <p className="education-school">{item.school}</p>
      <p className="education-description">{item.description}</p>
    </div>
  );
}

function Education() {
  const { t } = useTranslation();

  const rawItems = t("education.items", { returnObjects: true });
  const educationItems = Array.isArray(rawItems) ? rawItems : [];

  const sectionRef = useRef(null);
  const [lineVisible, setLineVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const items = section.querySelectorAll(".education-item");

    // ============================================
    // OBSERVER ITEMS — Replay à chaque scroll
    // ============================================
    // Astuce pour éviter les flickers :
    // - On utilise des thresholds multiples [0, 0.2]
    // - L'item est "visible" quand intersectionRatio ≥ 0.2 (entré dans viewport)
    // - L'item devient "invisible" SEULEMENT quand intersectionRatio = 0
    //   (complètement sorti du viewport)
    // → Évite les changements rapides quand on scrolle à la limite
    const itemObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const ratio = entry.intersectionRatio;
          const isVisible = entry.target.classList.contains("is-visible");

          if (!isVisible && ratio >= 0.2) {
            // Devient visible : ajout de la classe
            entry.target.classList.add("is-visible");
          } else if (isVisible && ratio === 0) {
            // Complètement sorti : on retire la classe (pour pouvoir rejouer)
            entry.target.classList.remove("is-visible");
          }
        });
      },
      {
        // Multiples thresholds pour avoir des callbacks à chaque palier
        threshold: [0, 0.2],
        rootMargin: "0px 0px -8% 0px",
      }
    );

    // ============================================
    // OBSERVER SECTION — Pour la ligne centrale
    // ============================================
    // La ligne se rejoue aussi : se contracte quand la section sort,
    // se déploie quand elle revient
    const sectionObserver = new IntersectionObserver(
      ([entry]) => {
        setLineVisible(entry.isIntersecting);
      },
      {
        threshold: 0.12,
      }
    );

    items.forEach((item) => itemObserver.observe(item));
    sectionObserver.observe(section);

    return () => {
      itemObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, []);

  if (educationItems.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      className={`education-section section-shell ${
        lineVisible ? "line-visible" : ""
      }`}
      id="education"
      aria-labelledby="education-title"
    >
      <header className="education-header">
        <p className="section-kicker">{t("education.kicker")}</p>
        <h2 id="education-title" className="section-title">
          {t("education.title")}
        </h2>
        <p className="section-description">{t("education.intro")}</p>
      </header>

      <ol className="education-timeline" role="list">
        {educationItems.map((item, index) => {
          const isLeft = index % 2 === 0;
          const delay = Math.min(index * CASCADE_STEP, MAX_CASCADE_DELAY);

          return (
            <li
              key={`${item.title}-${index}`}
              className={`education-item ${isLeft ? "left" : "right"}`}
              style={{ transitionDelay: `${delay}ms` }}
            >
              {isLeft ? (
                <EducationContent item={item} />
              ) : (
                <div className="education-empty" aria-hidden="true" />
              )}

              <div className="education-center">
                <div className="education-logo-wrapper">
                  <span className="education-pulse" aria-hidden="true"></span>
                  <img
                    src={item.image}
                    alt=""
                    className="education-logo"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>

              {!isLeft ? (
                <EducationContent item={item} />
              ) : (
                <div className="education-empty" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default Education;