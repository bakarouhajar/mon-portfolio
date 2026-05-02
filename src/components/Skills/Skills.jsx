import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Users,
  MessageCircle,
  Lightbulb,
  Target,
  Brain,
  Heart,
  Zap,
  Compass,
  Award,
  Sparkles,
  ChevronDown,
  Video,
  GitBranch,
  ClipboardList,
  Workflow,
  Columns3,
} from "lucide-react";
import { getSkillIcon } from "./SkillIcons";
import "./Skills.css";

// ============================================
// CONFIG
// ============================================

// Nombre de skills affichées par défaut (avant "Voir plus")
const VISIBLE_SKILLS_COUNT = 5;

// Mapping soft skills → icônes Lucide
const SOFT_SKILL_ICONS = {
  teamwork: Users,
  initiative: Zap,
  adaptability: Compass,
  rigor: Target,
  communication: MessageCircle,
  creativity: Lightbulb,
  problemSolving: Lightbulb,
  learning: Brain,
  empathy: Heart,
  proactivity: Sparkles,
  rigour: Target,
  rigueur: Target,
};

// Mapping pour les méthodes/concepts qui n'ont pas de logo officiel
// (UML, Merise, Agile, etc.) → on utilise des icônes Lucide
const METHOD_ICONS = {
  uml: Workflow,
  merise: Workflow,
  agile: GitBranch,
  scrum: ClipboardList,
  kanban: Columns3,
  video: Video,
  videoediting: Video,
};
// Catégories des hard skills dans l'ordre d'affichage
const HARD_SKILL_CATEGORIES = [
  "languages",
  "webFrameworks",
  "mobile",
  "databases",
  "devops",
  "ai",
  "tools",
];

function Skills() {
  const { t } = useTranslation();
  const sectionRef = useRef(null);

  // État : quelles catégories sont "dépliées" ?
  // Map<categoryKey, boolean>
  const [expandedCategories, setExpandedCategories] = useState({});

  const hardSkills = t("skillsSection.hardSkills", { returnObjects: true });
  const softSkills = t("skillsSection.softSkills", { returnObjects: true });
  const otherSkill = t("skillsSection.other", { returnObjects: true });

  const hardSkillsData =
    typeof hardSkills === "object" && hardSkills !== null ? hardSkills : {};
  const softSkillsData = Array.isArray(softSkills) ? softSkills : [];

  // ============================================
  // ANIMATION AU SCROLL
  // ============================================
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const items = section.querySelectorAll(
      ".skills-category, .soft-skill-card, .skills-other-card"
    );
    if (items.length === 0) return;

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

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [hardSkillsData, softSkillsData]);

  // ============================================
  // TOGGLE EXPAND
  // ============================================
  const toggleCategory = (categoryKey) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryKey]: !prev[categoryKey],
    }));
  };

  // ============================================
  // RESOLVER : trouve l'icône d'un skill
  // ============================================
  // Priorité : icône techno (SkillIcons) > icône méthode (Lucide) > rien
  const resolveSkillIcon = (skill) => {
    const iconKey =
      typeof skill === "string" ? skill.toLowerCase() : skill.icon;
    if (!iconKey) return null;

    // 1. Logo techno officiel
    const TechIcon = getSkillIcon(iconKey);
    if (TechIcon) return { type: "tech", Icon: TechIcon };

    // 2. Icône méthode (Lucide neutre)
    const MethodIcon = METHOD_ICONS[iconKey.toLowerCase()];
    if (MethodIcon) return { type: "method", Icon: MethodIcon };

    return null;
  };

  return (
    <section
      ref={sectionRef}
      className="skills-section section-shell"
      id="skills"
      aria-labelledby="skills-title"
    >
      <header className="skills-header">
        <p className="section-kicker">{t("skillsSection.kicker")}</p>
        <h2 id="skills-title" className="section-title">
          {t("skillsSection.title")}
        </h2>
        <p className="section-description">{t("skillsSection.intro")}</p>
      </header>

      {/* ============================================
          HARD SKILLS — Catégories expandables
          ============================================ */}
      <div className="skills-categories">
        {HARD_SKILL_CATEGORIES.map((categoryKey, catIndex) => {
          const categoryData = hardSkillsData[categoryKey];
          if (!Array.isArray(categoryData) || categoryData.length === 0) {
            return null;
          }

          const isExpanded = !!expandedCategories[categoryKey];
          const totalSkills = categoryData.length;
          const hasOverflow = totalSkills > VISIBLE_SKILLS_COUNT;
          const visibleSkills = isExpanded
            ? categoryData
            : categoryData.slice(0, VISIBLE_SKILLS_COUNT);
          const hiddenCount = totalSkills - VISIBLE_SKILLS_COUNT;

          return (
            <div
              key={categoryKey}
              className="skills-category"
              style={{ "--cat-delay": `${catIndex * 80}ms` }}
            >
              <header className="skills-category-header">
                <h3 className="skills-category-title">
                  {t(`skillsSection.categories.${categoryKey}`)}
                </h3>
                <span className="skills-category-count" aria-hidden="true">
                  {totalSkills}
                </span>
              </header>

              <ul className="skills-list" role="list">
                {visibleSkills.map((skill, idx) => {
                  const skillName =
                    typeof skill === "string" ? skill : skill.name;
                  const iconResolved = resolveSkillIcon(skill);

                  return (
                    <li
                      key={`${skillName}-${idx}`}
                      className="skill-item"
                      style={{ "--skill-delay": `${idx * 40}ms` }}
                    >
                      {iconResolved && (
                        <span
                          className={`skill-icon skill-icon-${iconResolved.type}`}
                          aria-hidden="true"
                        >
                          <iconResolved.Icon
                            size={18}
                            strokeWidth={iconResolved.type === "method" ? 2 : undefined}
                          />
                        </span>
                      )}
                      <span className="skill-name">{skillName}</span>
                    </li>
                  );
                })}
              </ul>

              {/* Bouton "Voir plus" si la catégorie a plus de 5 items */}
              {hasOverflow && (
                <button
                  type="button"
                  className={`skills-toggle ${isExpanded ? "is-expanded" : ""}`}
                  onClick={() => toggleCategory(categoryKey)}
                  aria-expanded={isExpanded}
                  aria-controls={`category-${categoryKey}`}
                >
                  <span>
                    {isExpanded
                      ? t("skillsSection.ui.showLess")
                      : `${t("skillsSection.ui.showMore")} (+${hiddenCount})`}
                  </span>
                  <ChevronDown
                    size={16}
                    strokeWidth={2.5}
                    aria-hidden="true"
                    className="skills-toggle-chevron"
                  />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* ============================================
          SOFT SKILLS
          ============================================ */}
      {softSkillsData.length > 0 && (
        <div className="soft-skills-block">
          <h3 className="soft-skills-title">
            <Sparkles size={18} strokeWidth={2} aria-hidden="true" />
            <span>{t("skillsSection.softSkillsTitle")}</span>
          </h3>

          <div className="soft-skills-grid">
            {softSkillsData.map((skill, idx) => {
              const Icon = SOFT_SKILL_ICONS[skill.key] || Award;
              return (
                <article
                  key={skill.key || idx}
                  className="soft-skill-card"
                  style={{ "--card-delay": `${idx * 60}ms` }}
                >
                  <span className="soft-skill-icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={2} />
                  </span>
                  <h4 className="soft-skill-name">{skill.title}</h4>
                  {skill.description && (
                    <p className="soft-skill-desc">{skill.description}</p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================
          AUTRES — Section discrète pour montage vidéo etc.
          ============================================ */}
      {otherSkill && otherSkill.label && (
        <div className="skills-other-card">
          <Video size={20} strokeWidth={2} aria-hidden="true" />
          <div className="skills-other-content">
            <h3 className="skills-other-title">{otherSkill.label}</h3>
            {otherSkill.description && (
              <p className="skills-other-desc">{otherSkill.description}</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default Skills;