/* =========================================================
   Editorial Poster / Artwork Renderer (SVG + optional real img)
   Generates crisp, art-directed covers matching each project's
   palette and pattern until real photography/images are added.
   ========================================================= */

window.renderArtwork = function (project) {
  if (project.image) {
    return `<div class="art-frame"><img src="${project.image}" alt="${project.title}" loading="lazy" /></div>`;
  }

  const [c0 = "#141612", c1 = "#cedc2a", c2 = "#e03c95", c3 = "#f4f3ee"] = project.palette || [];
  const label = (project.title || "PROJECT").toUpperCase();
  const ar = project.arabic || "";
  const cat = (project.category || "").toUpperCase();
  const year = project.year || "2026";

  const patterns = {
    arch: `
      <rect x="60" y="90" width="280" height="360" rx="140" fill="${c1}" fill-opacity="0.18" stroke="${c1}" stroke-width="2"/>
      <rect x="105" y="150" width="190" height="300" rx="95" fill="${c2}" fill-opacity="0.82"/>
      <circle cx="200" cy="195" r="34" fill="${c3}" fill-opacity="0.9"/>
      <line x1="40" y1="450" x2="360" y2="450" stroke="${c3}" stroke-opacity="0.28" stroke-width="1"/>
    `,
    waves: `
      <path d="M-20 310 Q 90 190, 200 280 T 420 240 L420 500 L-20 500 Z" fill="${c1}" fill-opacity="0.32"/>
      <path d="M-20 360 Q 110 250, 220 330 T 420 300 L420 500 L-20 500 Z" fill="${c2}" fill-opacity="0.72"/>
      <circle cx="300" cy="145" r="54" fill="${c3}" fill-opacity="0.92"/>
      <circle cx="300" cy="145" r="78" fill="none" stroke="${c1}" stroke-width="1.5" stroke-dasharray="5 6"/>
    `,
    glitch: `
      <rect x="44" y="128" width="260" height="90" fill="${c1}"/>
      <rect x="96" y="186" width="260" height="90" fill="${c2}" fill-opacity="0.85"/>
      <rect x="70" y="294" width="190" height="18" fill="${c3}"/>
      <rect x="70" y="324" width="120" height="18" fill="${c1}"/>
      <rect x="276" y="294" width="54" height="48" fill="${c3}" fill-opacity="0.2" stroke="${c3}" stroke-width="1.5"/>
    `,
    type: `
      <circle cx="200" cy="240" r="138" fill="none" stroke="${c1}" stroke-opacity="0.4" stroke-width="1.5"/>
      <circle cx="200" cy="240" r="98" fill="${c1}" fill-opacity="0.16"/>
      <text x="200" y="268" text-anchor="middle" fill="${c3}" font-family="Cairo, Arial, sans-serif" font-size="78" font-weight="800">${ar ? ar.split(" ")[0] : "خط"}</text>
      <rect x="130" y="318" width="140" height="3" fill="${c2}"/>
    `,
    circle: `
      <circle cx="200" cy="225" r="126" fill="${c1}" fill-opacity="0.88"/>
      <circle cx="255" cy="285" r="88" fill="${c2}" fill-opacity="0.65"/>
      <circle cx="155" cy="180" r="38" fill="${c3}" fill-opacity="0.92"/>
    `,
    crescent: `
      <circle cx="205" cy="220" r="108" fill="${c1}"/>
      <circle cx="242" cy="196" r="92" fill="${c0}"/>
      <polygon points="270,130 278,150 300,152 282,166 288,188 270,175 252,188 258,166 240,152 262,150" fill="${c3}"/>
      <line x1="40" y1="370" x2="360" y2="370" stroke="${c1}" stroke-opacity="0.35" stroke-width="1"/>
    `,
    grid: `
      <g stroke="${c3}" stroke-opacity="0.14" stroke-width="1">
        <line x1="100" y1="60" x2="100" y2="420"/><line x1="200" y1="60" x2="200" y2="420"/><line x1="300" y1="60" x2="300" y2="420"/>
        <line x1="40" y1="140" x2="360" y2="140"/><line x1="40" y1="240" x2="360" y2="240"/><line x1="40" y1="340" x2="360" y2="340"/>
      </g>
      <rect x="100" y="140" width="100" height="100" fill="${c1}" fill-opacity="0.9"/>
      <rect x="200" y="240" width="100" height="100" fill="${c2}" fill-opacity="0.82"/>
      <circle cx="250" cy="190" r="32" fill="${c3}"/>
    `,
    prism: `
      <polygon points="200,82 340,350 60,350" fill="${c1}" fill-opacity="0.22" stroke="${c1}" stroke-width="2"/>
      <polygon points="200,132 300,326 100,326" fill="${c2}" fill-opacity="0.72"/>
      <circle cx="200" cy="260" r="36" fill="${c3}" fill-opacity="0.95"/>
    `,
    stripe: `
      <rect x="0" y="90" width="400" height="44" fill="${c1}" transform="rotate(-12 200 220)"/>
      <rect x="0" y="175" width="400" height="28" fill="${c2}" transform="rotate(-12 200 220)"/>
      <rect x="0" y="240" width="400" height="60" fill="${c3}" fill-opacity="0.14" transform="rotate(-12 200 220)"/>
      <circle cx="120" cy="310" r="46" fill="${c3}" fill-opacity="0.9"/>
    `,
    nodes: `
      <line x1="90" y1="150" x2="290" y2="120" stroke="${c1}" stroke-width="2" stroke-opacity="0.6"/>
      <line x1="90" y1="150" x2="180" y2="290" stroke="${c2}" stroke-width="2" stroke-opacity="0.7"/>
      <line x1="290" y1="120" x2="180" y2="290" stroke="${c3}" stroke-width="1.5" stroke-opacity="0.5"/>
      <line x1="180" y1="290" x2="320" y2="330" stroke="${c1}" stroke-width="2" stroke-opacity="0.6"/>
      <circle cx="90" cy="150" r="24" fill="${c1}"/>
      <circle cx="290" cy="120" r="36" fill="${c2}"/>
      <circle cx="180" cy="290" r="44" fill="${c3}" fill-opacity="0.92"/>
      <circle cx="320" cy="330" r="18" fill="${c1}"/>
    `,
    blocks: `
      <rect x="44" y="100" width="150" height="190" fill="${c1}"/>
      <rect x="206" y="100" width="150" height="110" fill="${c2}"/>
      <rect x="206" y="222" width="150" height="168" fill="${c3}" fill-opacity="0.18" stroke="${c3}" stroke-opacity="0.4"/>
      <rect x="44" y="302" width="150" height="88" fill="${c3}"/>
    `
  };

  const shape = patterns[project.pattern] || patterns.arch;
  const titleFontSize = label.length > 26 ? 17 : label.length > 20 ? 19 : 22;
  const safeTitle = label.length > 32 ? label.slice(0, 31) + "…" : label;

  return `
    <div class="art-frame">
      <svg viewBox="0 0 400 500" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${project.title}">
        <defs>
          <radialGradient id="g-${project.slug}" cx="25%" cy="18%" r="85%">
            <stop offset="0%" stop-color="${c1}" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="${c0}" stop-opacity="1"/>
          </radialGradient>
        </defs>
        <rect width="400" height="500" fill="${c0}"/>
        <rect width="400" height="500" fill="url(#g-${project.slug})"/>
        ${shape}
        <rect x="0" y="390" width="400" height="110" fill="${c0}" fill-opacity="0.68"/>
        <text x="26" y="36" fill="${c3}" fill-opacity="0.72" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="2">${cat}</text>
        <text x="374" y="36" text-anchor="end" fill="${c1}" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="1.5">${year}</text>
        <text x="26" y="446" fill="${c3}" font-family="Georgia, serif" font-size="${titleFontSize}" font-weight="600">${safeTitle}</text>
        ${ar ? `<text x="26" y="476" fill="${c1}" font-family="Cairo, Arial, sans-serif" font-size="15" font-weight="700">${ar}</text>` : ""}
      </svg>
    </div>
  `;
};
