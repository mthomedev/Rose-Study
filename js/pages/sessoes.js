import { db, saveDB } from "../db.js";
import {
  escapeHtml,
  fmtDuration,
  subjectName,
  subjectColor,
} from "../helpers.js";

export function renderSessoes() {
  const main = document.getElementById("main");
  main.innerHTML = `
    <div class="header-row">
      <div>
        <h1 class="page-title">Sessões de estudo</h1>
        <p class="subtitle">Registre e acompanhe seu tempo de estudo</p>
      </div>
      <button class="primary" id="btn-nova-sessao">+ Nova Sessão</button>
    </div>
    <div class="card"><table id="sessions-table"></table></div>`;

  document.getElementById("btn-nova-sessao").onclick = openSessionModal;

  const table = document.getElementById("sessions-table");
  if (!db.sessions.length) {
    table.closest(".card").innerHTML =
      `<p class="empty">Nenhuma sessão registrada</p>`;
    return;
  }
  const rows = [...db.sessions].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );
  table.innerHTML = `
    <thead><tr><th>Matéria</th><th>Conteúdo</th><th>Duração</th><th>Data</th><th></th></tr></thead>
    <tbody>${rows
      .map(
        (s) => `
      <tr>
        <td><span class="dot" style="display:inline-block;margin-right:8px;background:${subjectColor(db.subjects, s.subjectId)}"></span>${subjectName(db.subjects, s.subjectId)}</td>
        <td>${escapeHtml(s.content)}</td>
        <td>${fmtDuration(s.durationMin)}</td>
        <td>${new Date(s.date).toLocaleDateString("pt-BR")}</td>
        <td><button class="secondary btn-delete-session" data-id="${s.id}">Excluir</button></td>
      </tr>`,
      )
      .join("")}
    </tbody>`;

  table.querySelectorAll(".btn-delete-session").forEach((btn) => {
    btn.onclick = () => deleteSession(Number(btn.dataset.id));
  });
}

function openSessionModal() {
  if (!db.subjects.length) {
    alert("Cadastre uma matéria primeiro.");
    return;
  }
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `
    <div class="modal">
      <h2>Nova Sessão</h2>
      <div class="field">
        <label>Matéria</label>
        <select id="new-session-subject" style="width:100%;">
          ${db.subjects.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label>Conteúdo</label>
        <input type="text" id="new-session-content" placeholder="Ex: Funções trigonométricas" />
      </div>
      <div class="field">
        <label>Duração (minutos)</label>
        <input type="number" id="new-session-duration" placeholder="60" min="1" />
      </div>
      <div class="modal-actions">
        <button class="secondary" id="btn-cancel-session">Cancelar</button>
        <button class="primary" id="btn-submit-session">Salvar</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  document.getElementById("btn-cancel-session").onclick = () =>
    overlay.remove();
  document.getElementById("btn-submit-session").onclick = () =>
    submitSession(overlay);
}

function submitSession(overlay) {
  const subjectId = Number(
    document.getElementById("new-session-subject").value,
  );
  const content = document.getElementById("new-session-content").value.trim();
  const durationMin = Number(
    document.getElementById("new-session-duration").value,
  );
  if (!content || !durationMin) return;
  db.sessions.push({
    id: Date.now(),
    subjectId,
    content,
    durationMin,
    date: new Date().toISOString(),
  });
  saveDB(db);
  overlay.remove();
  renderSessoes();
}

function deleteSession(id) {
  db.sessions = db.sessions.filter((s) => s.id !== id);
  saveDB(db);
  renderSessoes();
}
