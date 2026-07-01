import { db, saveDB } from "../db.js";
import { escapeHtml, fmtDuration, subjectName } from "../helpers.js";

function totalMinutes(id) {
  return db.sessions
    .filter((s) => s.subjectId === id)
    .reduce((a, s) => a + s.durationMin, 0);
}
function sessionsCount(id) {
  return db.sessions.filter((s) => s.subjectId === id).length;
}

export function renderMaterias() {
  const main = document.getElementById("main");
  main.innerHTML = `
    <div class="header-row">
      <div>
        <h1 class="page-title">Matérias</h1>
        <p class="subtitle">Gerencie suas disciplinas</p>
      </div>
      <button class="primary" id="btn-nova-materia">+ Nova Matéria</button>
    </div>
    <div class="subjects-grid" id="subjects-grid"></div>`;

  document.getElementById("btn-nova-materia").onclick = openSubjectModal;

  const grid = document.getElementById("subjects-grid");
  if (!db.subjects.length) {
    grid.innerHTML = `<p class="empty">Nenhuma matéria cadastrada</p>`;
    return;
  }
  grid.innerHTML = db.subjects
    .map(
      (s) => `
    <div class="card subject-card">
      <div class="swatch-box" style="background:${s.color}33">
        <div class="swatch" style="background:${s.color}"></div>
      </div>
      <h3>${escapeHtml(s.name)}</h3>
      <p class="value" style="color:${s.color}">${fmtDuration(totalMinutes(s.id))}</p>
      <p class="sub">${sessionsCount(s.id)} sessões</p>
    </div>`,
    )
    .join("");
}

function openSubjectModal() {
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `
    <div class="modal">
      <h2>Nova Matéria</h2>
      <div class="field">
        <label>Nome</label>
        <input type="text" id="new-subject-name" placeholder="Ex: Química" />
      </div>
      <div class="field">
        <label>Cor</label>
        <input type="color" id="new-subject-color" value="#C9546A" />
      </div>
      <div class="modal-actions">
        <button class="secondary" id="btn-cancel-subject">Cancelar</button>
        <button class="primary" id="btn-submit-subject">Criar</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  document.getElementById("btn-cancel-subject").onclick = () =>
    overlay.remove();
  document.getElementById("btn-submit-subject").onclick = () =>
    submitSubject(overlay);
}

function submitSubject(overlay) {
  const name = document.getElementById("new-subject-name").value.trim();
  const color = document.getElementById("new-subject-color").value;
  if (!name) return;
  db.subjects.push({ id: Date.now(), name, color });
  saveDB(db);
  overlay.remove();
  renderMaterias();
}
