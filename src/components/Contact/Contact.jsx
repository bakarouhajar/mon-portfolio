import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Mail,
  MessageSquare,
  User,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import "./Contact.css";

// ============================================
// CONFIGURATION EMAILJS
// ============================================
const EMAILJS_CONFIG = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || "TON_SERVICE_ID",
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "TON_TEMPLATE_ID",
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "TA_PUBLIC_KEY",
};

const MIN_FILL_TIME_MS = 3000;
const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 80;
const MESSAGE_MIN_LENGTH = 10;
const MESSAGE_MAX_LENGTH = 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Contact() {
  const { t } = useTranslation();
  const sectionRef = useRef(null);
  const formMountTimeRef = useRef(Date.now());

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "",
  });

  const [status, setStatus] = useState("idle");
  const [errors, setErrors] = useState({});
  const [emailCopied, setEmailCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = t("contactSection.errors.nameRequired");
    } else if (formData.name.trim().length < NAME_MIN_LENGTH) {
      newErrors.name = t("contactSection.errors.nameTooShort");
    } else if (formData.name.length > NAME_MAX_LENGTH) {
      newErrors.name = t("contactSection.errors.nameTooLong");
    }

    if (!formData.email.trim()) {
      newErrors.email = t("contactSection.errors.emailRequired");
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      newErrors.email = t("contactSection.errors.emailInvalid");
    }

    if (!formData.message.trim()) {
      newErrors.message = t("contactSection.errors.messageRequired");
    } else if (formData.message.trim().length < MESSAGE_MIN_LENGTH) {
      newErrors.message = t("contactSection.errors.messageTooShort");
    } else if (formData.message.length > MESSAGE_MAX_LENGTH) {
      newErrors.message = t("contactSection.errors.messageTooLong");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Anti-spam : honeypot
    if (formData.website) {
      setStatus("success");
      return;
    }

    // Anti-spam : trop rapide
    const elapsed = Date.now() - formMountTimeRef.current;
    if (elapsed < MIN_FILL_TIME_MS) {
      setStatus("success");
      return;
    }

    if (!validate()) {
      const firstErrorKey = Object.keys(errors)[0];
      if (firstErrorKey) {
        document.getElementById(`contact-${firstErrorKey}`)?.focus();
      }
      return;
    }

    setStatus("sending");

    try {
      const emailjs = await import("@emailjs/browser");

      await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        {
          from_name: formData.name,
          from_email: formData.email,
          subject: formData.subject || t("contactSection.defaultSubject"),
          message: formData.message,
        },
        EMAILJS_CONFIG.publicKey
      );

      setStatus("success");
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
        website: "",
      });
      formMountTimeRef.current = Date.now();
    } catch (err) {
      console.error("EmailJS error:", err);
      setStatus("error");
    }
  };

  const handleCopyEmail = async () => {
    const email = t("contactSection.email");
    try {
      await navigator.clipboard.writeText(email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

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

    const items = section.querySelectorAll(".contact-animated");
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const messageCount = formData.message.length;
  const messageNearLimit = messageCount > MESSAGE_MAX_LENGTH * 0.9;
  const isSending = status === "sending";

  return (
    <section
      ref={sectionRef}
      className="contact-section section-shell"
      id="contact"
      aria-labelledby="contact-title"
    >
      {/* ============================================
          HALOS DÉCORATIFS — Effet de profondeur
          ============================================ */}
      <div className="contact-halos" aria-hidden="true">
        <div className="contact-halo contact-halo-1"></div>
        <div className="contact-halo contact-halo-2"></div>
      </div>

      {/* ============================================
          HEADER
          ============================================ */}
      <header className="contact-header contact-animated">
        <p className="section-kicker">{t("contactSection.kicker")}</p>
        <h2 id="contact-title" className="section-title">
          {t("contactSection.title")}
        </h2>
        <p className="section-description">{t("contactSection.intro")}</p>
      </header>

      <div className="contact-container">
        {/* ============================================
            COLONNE GAUCHE — Card info compacte
            ============================================ */}
        <aside className="contact-info contact-animated">
          {/* Bandeau accent vertical coloré à gauche */}
          <span className="contact-info-accent" aria-hidden="true"></span>

          {/* Avatar décoratif (initiales) */}
          <div className="contact-avatar" aria-hidden="true">
            <Sparkles size={20} strokeWidth={2.2} />
          </div>

          {/* Statut de disponibilité */}
          <div className="contact-availability" role="status">
            <span className="contact-availability-dot" aria-hidden="true">
              <span className="contact-availability-pulse"></span>
            </span>
            <span className="contact-availability-text">
              {t("contactSection.availability")}
            </span>
          </div>

          <h3 className="contact-info-title">
            {t("contactSection.directContactTitle")}
          </h3>
          <p className="contact-info-description">
            {t("contactSection.directContactDescription")}
          </p>

          {/* Email avec bouton copier */}
          <div className="contact-email-block">
            <span className="contact-info-label">
              <Mail size={13} strokeWidth={2.4} aria-hidden="true" />
              <span>{t("contactSection.emailLabel")}</span>
            </span>
            <div className="contact-email-row">
              <a
                href={`mailto:${t("contactSection.email")}`}
                className="contact-email-link"
              >
                {t("contactSection.email")}
              </a>
              <button
                type="button"
                className={`contact-email-copy ${
                  emailCopied ? "is-copied" : ""
                }`}
                onClick={handleCopyEmail}
                aria-label={
                  emailCopied
                    ? t("contactSection.ui.copied")
                    : t("contactSection.ui.copyEmail")
                }
              >
                {emailCopied ? (
                  <>
                    <Check size={13} strokeWidth={2.6} aria-hidden="true" />
                    <span>{t("contactSection.ui.copied")}</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} strokeWidth={2.4} aria-hidden="true" />
                    <span>{t("contactSection.ui.copy")}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Réseaux sociaux */}
          <div className="contact-socials">
            <span className="contact-info-label">
              <span>{t("contactSection.socialsLabel")}</span>
            </span>
            <div className="contact-socials-list">
              <a
                href="https://www.linkedin.com/in/hajar-bakarou-655521233/"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social-button"
                aria-label="LinkedIn"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.063 2.063 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                <span>LinkedIn</span>
                <ArrowRight
                  size={13}
                  strokeWidth={2.4}
                  aria-hidden="true"
                  className="contact-social-arrow"
                />
              </a>

              <a
                href="https://github.com/bakarouhajar"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social-button"
                aria-label="GitHub"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.005 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
                <span>GitHub</span>
                <ArrowRight
                  size={13}
                  strokeWidth={2.4}
                  aria-hidden="true"
                  className="contact-social-arrow"
                />
              </a>
            </div>
          </div>
        </aside>

        {/* ============================================
            COLONNE DROITE — Formulaire (CTA principal)
            ============================================ */}
        <form
          className="contact-form contact-animated"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isSending}
        >
          {/* Glow décoratif au-dessus du form */}
          <div className="contact-form-glow" aria-hidden="true"></div>

          <header className="contact-form-header">
            <h3 className="contact-form-title">
              {t("contactSection.formTitle")}
            </h3>
            <p className="contact-form-subtitle">
              {t("contactSection.formSubtitle")}
            </p>
          </header>

          {/* Honeypot caché */}
          <div className="contact-honeypot" aria-hidden="true">
            <label htmlFor="website-trap">Don't fill this out</label>
            <input
              type="text"
              id="website-trap"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={formData.website}
              onChange={handleChange}
            />
          </div>

          {/* Nom */}
          <div className={`contact-field ${errors.name ? "has-error" : ""}`}>
            <label htmlFor="contact-name" className="contact-label">
              <User size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>
                {t("contactSection.fields.name")}
                <span className="contact-required" aria-hidden="true">*</span>
              </span>
            </label>
            <div className="contact-input-wrapper">
              <input
                id="contact-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                maxLength={NAME_MAX_LENGTH}
                autoComplete="name"
                disabled={isSending}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                placeholder={t("contactSection.placeholders.name")}
                className="contact-input"
              />
            </div>
            {errors.name && (
              <p id="contact-name-error" className="contact-error" role="alert">
                <AlertCircle size={12} strokeWidth={2.4} aria-hidden="true" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          {/* Email */}
          <div className={`contact-field ${errors.email ? "has-error" : ""}`}>
            <label htmlFor="contact-email" className="contact-label">
              <Mail size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>
                {t("contactSection.fields.email")}
                <span className="contact-required" aria-hidden="true">*</span>
              </span>
            </label>
            <div className="contact-input-wrapper">
              <input
                id="contact-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="email"
                disabled={isSending}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                placeholder={t("contactSection.placeholders.email")}
                className="contact-input"
              />
            </div>
            {errors.email && (
              <p id="contact-email-error" className="contact-error" role="alert">
                <AlertCircle size={12} strokeWidth={2.4} aria-hidden="true" />
                <span>{errors.email}</span>
              </p>
            )}
          </div>

          {/* Sujet */}
          <div className="contact-field">
            <label htmlFor="contact-subject" className="contact-label">
              <Sparkles size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>
                {t("contactSection.fields.subject")}
                <span className="contact-optional">
                  {t("contactSection.ui.optional")}
                </span>
              </span>
            </label>
            <div className="contact-input-wrapper">
              <input
                id="contact-subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                maxLength={120}
                disabled={isSending}
                placeholder={t("contactSection.placeholders.subject")}
                className="contact-input"
              />
            </div>
          </div>

          {/* Message */}
          <div className={`contact-field ${errors.message ? "has-error" : ""}`}>
            <label htmlFor="contact-message" className="contact-label">
              <MessageSquare size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>
                {t("contactSection.fields.message")}
                <span className="contact-required" aria-hidden="true">*</span>
              </span>
            </label>
            <div className="contact-input-wrapper">
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                maxLength={MESSAGE_MAX_LENGTH}
                disabled={isSending}
                aria-invalid={!!errors.message}
                aria-describedby={
                  errors.message
                    ? "contact-message-error"
                    : "contact-message-counter"
                }
                placeholder={t("contactSection.placeholders.message")}
                className="contact-textarea"
              />
            </div>
            <div className="contact-field-footer">
              {errors.message ? (
                <p
                  id="contact-message-error"
                  className="contact-error"
                  role="alert"
                >
                  <AlertCircle
                    size={12}
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                  <span>{errors.message}</span>
                </p>
              ) : (
                <span className="contact-error-spacer" aria-hidden="true"></span>
              )}
              <span
                id="contact-message-counter"
                className={`contact-counter ${
                  messageNearLimit ? "is-warning" : ""
                }`}
                aria-live="polite"
              >
                {messageCount}/{MESSAGE_MAX_LENGTH}
              </span>
            </div>
          </div>

          {/* Bouton submit */}
          <div className="contact-form-actions">
            <button
              type="submit"
              className="contact-submit"
              disabled={isSending}
              aria-disabled={isSending}
            >
              <span className="contact-submit-content">
                {isSending ? (
                  <>
                    <Loader2
                      size={17}
                      strokeWidth={2.4}
                      aria-hidden="true"
                      className="contact-spinner"
                    />
                    <span>{t("contactSection.ui.sending")}</span>
                  </>
                ) : (
                  <>
                    <Send size={16} strokeWidth={2.4} aria-hidden="true" />
                    <span>{t("contactSection.ui.send")}</span>
                  </>
                )}
              </span>
              {/* Glow décoratif au hover */}
              <span className="contact-submit-glow" aria-hidden="true"></span>
            </button>
          </div>

          {/* Feedback success */}
          {status === "success" && (
            <div
              className="contact-feedback contact-feedback-success"
              role="alert"
            >
              <CheckCircle2
                size={20}
                strokeWidth={2.4}
                aria-hidden="true"
                className="contact-feedback-icon"
              />
              <div>
                <p className="contact-feedback-title">
                  {t("contactSection.feedback.successTitle")}
                </p>
                <p className="contact-feedback-text">
                  {t("contactSection.feedback.successText")}
                </p>
              </div>
            </div>
          )}

          {/* Feedback error */}
          {status === "error" && (
            <div
              className="contact-feedback contact-feedback-error"
              role="alert"
            >
              <AlertCircle
                size={20}
                strokeWidth={2.4}
                aria-hidden="true"
                className="contact-feedback-icon"
              />
              <div>
                <p className="contact-feedback-title">
                  {t("contactSection.feedback.errorTitle")}
                </p>
                <p className="contact-feedback-text">
                  {t("contactSection.feedback.errorText")}
                </p>
              </div>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

export default Contact;