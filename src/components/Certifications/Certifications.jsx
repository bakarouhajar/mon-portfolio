import { useEffect, useMemo, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { ExternalLink, ShieldCheck, BadgeCheck } from "lucide-react";
import { getProviderLogo } from "./CertificationLogos";
import "./Certifications.css";

function Certifications() {
  const { t } = useTranslation();
  const sectionRef = useRef(null);

  const rawCertifs = t("certificationsSection.items", { returnObjects: true });
  const certifs = Array.isArray(rawCertifs) ? rawCertifs : [];

  // ============================================
  // SÉPARATION + ORDRE D'AFFICHAGE
  // ============================================
  // On crée un tableau unique ordonné pour le rendu :
  // - Les cards sont rendues dans l'ordre Honoris1, Coursera1, Coursera2,
  //   Honoris2, Coursera3, Coursera4, Honoris3, Coursera5, Coursera6
  //   pour que le grid 3-cols les place automatiquement bien
  //
  // Ligne 1 : [Honoris1] [Coursera1] [Coursera2]
  // Ligne 2 : [Honoris2] [Coursera3] [Coursera4]
  // Ligne 3 : [Honoris3] [Coursera5] [Coursera6]
  const orderedCertifs = useMemo(() => {
    const honoris = certifs.filter((c) => c.provider === "honoris");
    const coursera = certifs.filter((c) => c.provider === "coursera");

    const result = [];
    const maxRows = Math.max(honoris.length, Math.ceil(coursera.length / 2));

    for (let row = 0; row < maxRows; row++) {
      // 1 Honoris à gauche
      if (honoris[row]) result.push(honoris[row]);
      // 2 Coursera à droite
      if (coursera[row * 2]) result.push(coursera[row * 2]);
      if (coursera[row * 2 + 1]) result.push(coursera[row * 2 + 1]);
    }

    return result;
  }, [certifs]);

  const honorisCount = useMemo(
    () => certifs.filter((c) => c.provider === "honoris").length,
    [certifs]
  );
  const courseraCount = useMemo(
    () => certifs.filter((c) => c.provider === "coursera").length,
    [certifs]
  );

  // ============================================
  // ANIMATION SCROLL
  // ============================================
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const ratio = entry.intersectionRatio;
          const isVisible = entry.target.classList.contains("is-visible");

          if (!isVisible && ratio >= 0.15) {
            entry.target.classList.add("is-visible");
          } else if (isVisible && ratio === 0) {
            entry.target.classList.remove("is-visible");
          }
        });
      },
      {
        threshold: [0, 0.15],
        rootMargin: "0px 0px -8% 0px",
      }
    );

    const cards = section.querySelectorAll(".certification-card");
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [certifs]);

  const handleOpenCertif = useCallback((url) => {
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
  }, []);

  // ============================================
  // RENDU D'UNE CARD
  // ============================================
  const renderCard = (cert, idx) => {
    const ProviderLogo = getProviderLogo(cert.provider);
    const providerLabel = t(
      `certificationsSection.providers.${cert.provider}`
    );

    return (
      <article
        key={cert.id || idx}
        className="certification-card"
        style={{ "--card-delay": `${idx * 60}ms` }}
        data-provider={cert.provider}
      >
        <button
          type="button"
          className="certification-card-button"
          onClick={() => handleOpenCertif(cert.url)}
          aria-label={`${cert.title} — ${providerLabel}. ${t(
            "certificationsSection.ui.verifyAria"
          )}`}
        >
          {/* Header */}
          <header className="certification-card-header">
            <div className="certification-provider">
              {ProviderLogo && (
                <span
                  className="certification-provider-logo"
                  aria-hidden="true"
                >
                  <ProviderLogo size={22} />
                </span>
              )}
              <span className="certification-provider-name">
                {providerLabel}
              </span>
            </div>

            <div className="certification-card-meta">
              {cert.year && (
                <time className="certification-year" dateTime={cert.year}>
                  {cert.year}
                </time>
              )}

              {cert.provider === "honoris" && (
                <span
                  className="certification-badge certification-badge-blockchain"
                  title={t("certificationsSection.ui.blockchainVerified")}
                >
                  <ShieldCheck
                    size={11}
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                  <span>{t("certificationsSection.ui.blockchainShort")}</span>
                </span>
              )}

              {cert.provider === "coursera" && (
                <span
                  className="certification-badge certification-badge-verified"
                  title={t("certificationsSection.ui.verifiedTitle")}
                >
                  <BadgeCheck
                    size={11}
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                  <span>{t("certificationsSection.ui.verifiedShort")}</span>
                </span>
              )}
            </div>
          </header>

          {/* Titre */}
          <h3 className="certification-card-title">{cert.title}</h3>

          {/* Partner (Honoris) */}
          {cert.partner && (
            <p className="certification-card-partner">{cert.partner}</p>
          )}

          {/* Topics */}
          {cert.topics?.length > 0 && (
            <ul className="certification-topics" role="list">
              {cert.topics.slice(0, 4).map((topic) => (
                <li key={topic} className="certification-topic">
                  {topic}
                </li>
              ))}
              {cert.topics.length > 4 && (
                <li className="certification-topic-more">
                  +{cert.topics.length - 4}
                </li>
              )}
            </ul>
          )}

          {/* Spacer flexible pour pousser le footer en bas */}
          <div className="certification-card-spacer" aria-hidden="true"></div>

          {/* Footer */}
          <footer className="certification-card-footer">
            {/* Indicateur du nombre de cours (uniquement si > 1) */}
            {cert.courseCount && cert.courseCount > 1 && (
              <span className="certification-course-count">
                {t("certificationsSection.ui.courseCount", {
                  count: cert.courseCount,
                })}
              </span>
            )}

            <span className="certification-verify-link">
              <span>{t("certificationsSection.ui.verify")}</span>
              <ExternalLink
                size={14}
                strokeWidth={2.4}
                aria-hidden="true"
                className="certification-verify-icon"
              />
            </span>
          </footer>
        </button>
      </article>
    );
  };

  if (certifs.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="certifications-section section-shell"
      id="certifications"
      aria-labelledby="certifications-title"
    >
      <header className="certifications-header">
        <p className="section-kicker">{t("certificationsSection.kicker")}</p>
        <h2 id="certifications-title" className="section-title">
          {t("certificationsSection.title")}
        </h2>
        <p className="section-description">
          {t("certificationsSection.intro")}
        </p>
      </header>

      {/* ============================================
          LABELS DE GROUPES (sticky en haut)
          ============================================ */}
      <div className="certifications-group-labels">
        {honorisCount > 0 && (
          <div className="certifications-group-label-honoris">
            <h3 className="certifications-group-label">
              {t("certificationsSection.groups.honoris")}
            </h3>
          </div>
        )}
        {courseraCount > 0 && (
          <div className="certifications-group-label-coursera">
            <h3 className="certifications-group-label">
              {t("certificationsSection.groups.coursera")}
            </h3>
          </div>
        )}
      </div>

      {/* ============================================
          GRID UNIFIÉ — 3 colonnes synchronisées
          ============================================ */}
      <div className="certifications-grid">
        {orderedCertifs.map((cert, idx) => renderCard(cert, idx))}
      </div>
    </section>
  );
}

export default Certifications;