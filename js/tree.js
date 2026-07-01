export function fmtClock(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function studyProgress(seconds, goalMin) {
  return Math.min(1, seconds / (goalMin * 60));
}

export function treeStageInfo(p) {
  if (p < 0.15) return { label: "Semente plantada", key: "seed" };
  if (p < 0.4) return { label: "Brotando", key: "sprout" };
  if (p < 0.7) return { label: "Crescendo", key: "grow" };
  if (p < 1) return { label: "Quase lá", key: "bud" };
  return { label: "Em flor!", key: "bloom" };
}

export function treeSVG(p) {
  const accent = "#C9546A",
    accent2 = "#E8829A";
  const leaf = "#8FBF8A",
    leafLight = "#B3D9A8",
    soil = "#5A3A2E";

  const trunkH = 10 + p * 90;
  const trunkTopY = 190 - trunkH;
  const trunkWidth = 6 + p * 8;

  const showLeaves = p >= 0.15;
  const leafScale = Math.min(1, (p - 0.15) / 0.55);
  const showFlowers = p >= 0.7;
  const flowerScale = Math.min(1, (p - 0.7) / 0.3);

  const leafClusters = [
    { cx: 100, cy: trunkTopY - 18, r: 34 },
    { cx: 78, cy: trunkTopY + 2, r: 24 },
    { cx: 124, cy: trunkTopY + 2, r: 24 },
    { cx: 100, cy: trunkTopY - 42, r: 22 },
  ];

  const flowerSpots = [
    { cx: 100, cy: trunkTopY - 30 },
    { cx: 82, cy: trunkTopY - 8 },
    { cx: 118, cy: trunkTopY - 8 },
    { cx: 95, cy: trunkTopY - 48 },
    { cx: 112, cy: trunkTopY - 40 },
    { cx: 88, cy: trunkTopY - 40 },
  ];

  return `
  <svg viewBox="0 0 200 210" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="100" cy="195" rx="70" ry="10" fill="${soil}" opacity="0.5"/>
    <rect x="90" y="185" width="20" height="10" fill="${soil}" rx="2"/>
    <rect x="${100 - trunkWidth / 2}" y="${trunkTopY}" width="${trunkWidth}" height="${trunkH + 5}"
      rx="${trunkWidth / 2}" fill="#8B5A3C" />
    ${
      showLeaves
        ? leafClusters
            .map(
              (c, i) => `
      <circle cx="${c.cx}" cy="${c.cy}" r="${c.r * leafScale}" fill="${i % 2 === 0 ? leaf : leafLight}" opacity="${0.5 + 0.5 * leafScale}"/>
    `,
            )
            .join("")
        : ""
    }
    ${
      showFlowers
        ? flowerSpots
            .map(
              (f) => `
      <g opacity="${flowerScale}" transform="translate(${f.cx},${f.cy}) scale(${0.5 + 0.5 * flowerScale})">
        <circle cx="0"  cy="-6" r="4" fill="${accent2}"/>
        <circle cx="5"  cy="-1" r="4" fill="${accent2}"/>
        <circle cx="-5" cy="-1" r="4" fill="${accent2}"/>
        <circle cx="3"  cy="5"  r="4" fill="${accent2}"/>
        <circle cx="-3" cy="5"  r="4" fill="${accent2}"/>
        <circle cx="0"  cy="0"  r="3" fill="${accent}"/>
      </g>
    `,
            )
            .join("")
        : ""
    }
    ${p < 0.15 ? `<circle cx="100" cy="188" r="5" fill="#8B5A3C"/>` : ""}
  </svg>`;
}
