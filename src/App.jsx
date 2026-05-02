import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import i18n from "./i18n";
import "./App.css";
import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import Loader from "./components/Loader/Loader";
import Education from "./components/Education/Education";
import Experience from "./components/Experience/Experience";
import Projects from "./components/Projects/Projects";
import Skills from "./components/Skills/Skills";
import Certifications from "./components/Certifications/Certifications";
import Contact from "./components/Contact/Contact";
import Footer from "./components/Footer/Footer";


// Helper : applique le thème sur <body> sans écraser d'autres classes
const applyThemeToBody = (theme) => {
  document.body.classList.remove("light", "dark");
  document.body.classList.add(theme);
};

// Durées du Loader
const LOADER_MIN_DURATION = 2500; // Durée minimale d'affichage du Loader
const LOADER_FADE_DURATION = 500;  // Durée du fade-out (doit matcher Loader.css)

function App() {
  const { i18n: i18nInstance } = useTranslation();

  const getSystemTheme = () => {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  };

  const getInitialThemeMode = () => {
    const stored = localStorage.getItem("themeMode");
    if (stored === "system" || stored === "light" || stored === "dark") {
      return stored;
    }
    return "system";
  };

  const [themeMode, setThemeMode] = useState(getInitialThemeMode);
  const [theme, setTheme] = useState(
    themeMode === "system" ? getSystemTheme() : themeMode
  );

  // 3 états du Loader :
  // - isLoading=true, isExiting=false : Loader visible, animations actives
  // - isLoading=true, isExiting=true  : Loader en cours de fade-out
  // - isLoading=false                  : Loader démonté, app affichée
  const [isLoading, setIsLoading] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  // Applique le thème (résolu) au body et persiste le mode
  useEffect(() => {
    const appliedTheme =
      themeMode === "system" ? getSystemTheme() : themeMode;

    setTheme(appliedTheme);
    applyThemeToBody(appliedTheme);
    localStorage.setItem("themeMode", themeMode);
  }, [themeMode]);

  // Si le mode est "system", on suit le thème OS en temps réel
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = (event) => {
      if (themeMode === "system") {
        const newTheme = event.matches ? "dark" : "light";
        setTheme(newTheme);
        applyThemeToBody(newTheme);
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [themeMode]);

  // ============================================
  // Loader avec fade-out en 2 phases
  // ============================================
  // Phase 1 : après LOADER_MIN_DURATION → on déclenche le fade-out (isExiting=true)
  // Phase 2 : après LOADER_FADE_DURATION supplémentaires → on démonte (isLoading=false)
  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, LOADER_MIN_DURATION);

    const unmountTimer = setTimeout(() => {
      setIsLoading(false);
    }, LOADER_MIN_DURATION + LOADER_FADE_DURATION);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(unmountTimer);
    };
  }, []);

  // Cycle à 3 états : system → light → dark → system
  const cycleTheme = () => {
    setThemeMode((prevMode) => {
      if (prevMode === "system") return "light";
      if (prevMode === "light") return "dark";
      return "system";
    });
  };

  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
  };

  if (isLoading) {
    return <Loader theme={theme} isExiting={isExiting} />;
  }

  return (
    <div className="app">
      <Navbar
        theme={theme}
        themeMode={themeMode}
        cycleTheme={cycleTheme}
        currentLanguage={i18nInstance.resolvedLanguage?.slice(0, 2) || "fr"}
        handleLanguageChange={handleLanguageChange}
      />

      <Hero />
      <Education />
      <Experience />
      <Projects />
      <Skills />
      <Certifications />
      <Contact />
       <Footer />
    </div>

  );
}

export default App;