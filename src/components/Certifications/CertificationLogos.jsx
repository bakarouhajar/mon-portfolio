/**
 * Logos SVG des organismes de certification.
 *
 * - Coursera : SVG officiel depuis simpleicons.org
 * - Honoris : reproduction fidèle du logo "HONORIS" avec le "i" central
 *   stylisé en soleil rayonnant (signature visuelle du logo Honoris).
 */

function IconWrapper({ size = 24, color, viewBox = "0 0 24 24", children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg"
      fill={color || "currentColor"}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

// ============================================
// COURSERA — Logo officiel (simpleicons.org)
// ============================================
export const CourseraIcon = (props) => (
  <IconWrapper {...props} color="#0056D2">
    <path d="M11.374 23.977c-3.7-.169-7.071-2.123-9.094-5.296A11.875 11.875 0 0 1 .017 11.42C.236 5.59 4.84.762 10.642.18a11.969 11.969 0 0 1 13.213 10.075c.92 5.804-2.354 11.412-7.872 13.354a11.991 11.991 0 0 1-4.609.368zm.872-3.965c1.864-.207 3.59-1.025 4.96-2.349 1.371-1.323 2.292-3.04 2.642-4.926.387-2.111-.04-4.305-1.184-6.075a8.026 8.026 0 0 0-3.926-3.27 8.097 8.097 0 0 0-9.59 2.787 8.018 8.018 0 0 0 .544 9.945 8.078 8.078 0 0 0 6.554 3.888zM12.075 16.06a4.082 4.082 0 0 1-3.91-2.96 4.04 4.04 0 0 1 1.6-4.514 4.107 4.107 0 0 1 4.83.097 4.05 4.05 0 0 1 1.487 4.589 4.073 4.073 0 0 1-3.901 2.844c-.036.001-.07-.001-.106-.056z" />
  </IconWrapper>
);

// ============================================
// HONORIS — Logo fidèle (soleil rayonnant)
// ============================================
//
// Le logo HONORIS a une signature visuelle unique : le "i" central est
// remplacé par un cercle entouré de rayons (comme un soleil).
// On reproduit cet élément distinctif comme icône standalone.
export const HonorisIcon = ({ size = 24 }) => {
  const center = 12;
  const innerRadius = 3.5;
  const rayInner = 5.5;
  const rayOuter = 10;
  const rayCount = 12;

  // Génère les rayons autour du cercle central
  const rays = [];
  for (let i = 0; i < rayCount; i++) {
    const angle = (i * 360) / rayCount;
    const rad = (angle * Math.PI) / 180;
    const x1 = center + Math.cos(rad) * rayInner;
    const y1 = center + Math.sin(rad) * rayInner;
    const x2 = center + Math.cos(rad) * rayOuter;
    const y2 = center + Math.sin(rad) * rayOuter;
    rays.push(
      <line
        key={i}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ color: "#7B1F2A" }}
    >
      {/* Cercle central plein */}
      <circle cx={center} cy={center} r={innerRadius} fill="currentColor" />
      {/* Rayons */}
      {rays}
    </svg>
  );
};

// ============================================
// MAPPING
// ============================================
export const PROVIDER_LOGOS = {
  coursera: CourseraIcon,
  honoris: HonorisIcon,
};

export function getProviderLogo(providerKey) {
  if (!providerKey) return null;
  return PROVIDER_LOGOS[providerKey.toLowerCase()] || null;
}