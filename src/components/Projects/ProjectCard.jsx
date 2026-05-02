import { Lock, Maximize2, Play } from "lucide-react";
import { useTranslation } from "react-i18next";

const CATEGORY_LABELS = {
  web: "Web",
  mobile: "Mobile",
  data: "Data / IA",
  academic: "Académique",
  ai: "AI",
};

// Détecte si un projet contient au moins une vidéo dans ses médias
function hasVideo(project) {
  return project.media?.some((m) => m.type === "video");
}

function ProjectCard({ project, onClick }) {
  const { t } = useTranslation();

  const categoryLabel =
    t(`projectsSection.filters.${project.category}`) ||
    CATEGORY_LABELS[project.category] ||
    project.category;

  const projectHasVideo = hasVideo(project);

  return (
    <article className="project-card" data-category={project.category}>
      <button
        type="button"
        className="project-card-button"
        onClick={() => onClick(project)}
        aria-label={`${t("projectsSection.ui.viewDetails")} : ${project.title}`}
      >
        {/* MEDIA — Thumbnail + overlays */}
        <div className="project-card-media">
          <img
            src={project.thumbnail}
            alt=""
            className="project-card-image"
            loading="lazy"
            decoding="async"
          />

          {/* Indicateur "vidéo disponible" */}
          {projectHasVideo && (
            <span
              className="project-card-video-badge"
              aria-label={t("projectsSection.ui.hasVideo") || "Vidéo disponible"}
              title={t("projectsSection.ui.hasVideo") || "Vidéo disponible"}
            >
              <Play size={11} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
              <span>{t("projectsSection.ui.demo") || "Démo"}</span>
            </span>
          )}

          {/* Overlay au hover */}
          <div className="project-card-overlay" aria-hidden="true">
            <span className="project-card-overlay-icon">
              <Maximize2 size={18} strokeWidth={2.2} />
            </span>
            <span className="project-card-overlay-text">
              {t("projectsSection.ui.viewDetails")}
            </span>
          </div>

          {/* Badge "privé" */}
          <span
            className="project-card-private-badge"
            title={t("projectsSection.ui.private")}
          >
            <Lock size={11} strokeWidth={2.4} aria-hidden="true" />
            <span>{t("projectsSection.ui.private")}</span>
          </span>
        </div>

        {/* CONTENT — Texte */}
        <div className="project-card-content">
          <div className="project-card-header">
            <span
              className={`project-card-category project-card-category-${project.category}`}
            >
              {categoryLabel}
            </span>
            <span className="project-card-year">{project.year}</span>
          </div>

          <h3 className="project-card-title">{project.title}</h3>
          <p className="project-card-description">{project.shortDescription}</p>

          {project.stack?.length > 0 && (
            <ul className="project-card-stack" role="list">
              {project.stack.slice(0, 3).map((tech) => (
                <li key={tech} className="project-card-stack-item">
                  {tech}
                </li>
              ))}
              {project.stack.length > 3 && (
                <li className="project-card-stack-more">
                  +{project.stack.length - 3}
                </li>
              )}
            </ul>
          )}
        </div>
      </button>
    </article>
  );
}

export default ProjectCard;