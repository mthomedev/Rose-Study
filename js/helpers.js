export function fmtDuration(min) {
  const h = Math.floor(min / 60),
    m = min % 60;
  return h > 0 ? `${h}h ${m > 0 ? m + "min" : ""}`.trim() : `${m}min`;
}

export function escapeHtml(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

export function subjectName(subjects, id) {
  const s = subjects.find((s) => s.id === id);
  return s ? s.name : "—";
}

export function subjectColor(subjects, id) {
  const s = subjects.find((s) => s.id === id);
  return s ? s.color : "#B8808F";
}

export const priorityColors = {
  alta: "#C9546A",
  media: "#E8829A",
  baixa: "#B8808F",
};
