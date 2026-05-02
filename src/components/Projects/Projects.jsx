import { useMemo, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";
import "./Projects.css";

const FILTER_CATEGORIES = ["all", "web", "mobile", "ai", "data", "academic"];

function Projects() {
  const { t } = useTranslation();

  const rawProjects = t("projectsSection.items", { returnObjects: true });
  const projects = Array.isArray(rawProjects) ? rawProjects : [];

  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedProject, setSelectedProject] = useState(null);

  // Filtrage des projets selon la catégorie active
  const filteredProjects = useMemo(() => {
    if (activeFilter === "all") return projects;
    return projects.filter((p) => p.category === activeFilter);
  }, [projects, activeFilter]);

  // Compteurs pour afficher (3) à côté de chaque filtre
  const counts = useMemo(() => {
    const result = { all: projects.length };
    FILTER_CATEGORIES.slice(1).forEach((cat) => {
      result[cat] = projects.filter((p) => p.category === cat).length;
    });
    return result;
  }, [projects]);

  const handleOpenModal = useCallback((project) => {
    setSelectedProject(project);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
  }, []);

  if (projects.length === 0) {
    return null;
  }

  return (
    <section
      className="projects-section section-shell"
      id="projects"
      aria-labelledby="projects-title"
    >
      <header className="projects-header">
        <p className="section-kicker">{t("projectsSection.kicker")}</p>
        <h2 id="projects-title" className="section-title">
          {t("projectsSection.title")}
        </h2>
        <p className="section-description">{t("projectsSection.intro")}</p>
      </header>

      {/* ============================================
          FILTRES
          ============================================ */}
      <div
        className="projects-filters"
        role="tablist"
        aria-label="Filtres par catégorie"
      >
        {FILTER_CATEGORIES.map((category) => {
          const count = counts[category] || 0;
          if (category !== "all" && count === 0) return null;

          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeFilter === category}
              className={`projects-filter ${
                activeFilter === category ? "is-active" : ""
              }`}
              onClick={() => setActiveFilter(category)}
            >
              <span className="projects-filter-label">
                {t(`projectsSection.filters.${category}`)}
              </span>
              <span className="projects-filter-count" aria-hidden="true">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ============================================
          GRID UNIQUE — Toutes les cards même taille
          ============================================ */}
      {filteredProjects.length === 0 ? (
        <p className="projects-empty">
          {t("projectsSection.ui.noProjectsFound")}
        </p>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onClick={handleOpenModal}
            />
          ))}
        </div>
      )}

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={handleCloseModal}
        />
      )}
    </section>
  );
}

export default Projects;