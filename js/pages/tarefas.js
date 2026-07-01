import { db, saveDB } from "../db.js";
import { escapeHtml, subjectName, priorityColors } from "../helpers.js";

export function renderTarefas() {
  const main = document.getElementById("main");
  main.innerHTML = `
    <div class="header-row">
      <div>
        <h1 class="page-title">Tarefas</h1>
        <p class="subtitle">Organize o que precisa ser feito</p>
      </div>
      <button class="primary" id="btn-nova-tarefa">+ Nova Tarefa</button>
    </div>
    <div class="card" id="tasks-list"></div>`;

  document.getElementById("btn-nova-tarefa").onclick = openTaskModal;

  const list = document.getElementById("tasks-list");
  if (!db.tasks.length) {
    list.innerHTML = `<p class="empty">Nenhuma tarefa cadastrada</p>`;
    return;
  }
  list.innerHTML = db.tasks
    .map(
      (t) => `
    <div class="list-item">
      <div style="display:flex;align-items:center;gap:12px;">
        <input class="task-check" type="checkbox" data-id="${t.id}" ${t.done ? "checked" : ""} />
        <div class="dot" style="background:${priorityColors[t.priority]}"></div>
        <div>
          <p class="li-title ${t.done ? "done" : ""}">${escapeHtml(t.title)}</p>
          <p class="li-sub">${subjectName(db.subjects, t.subjectId)} • ${t.dueDate}</p>
        </div>
      </div>
      <button class="secondary btn-delete-task" data-id="${t.id}">Excluir</button>
    </div>`,
    )
    .join("");

  list.querySelectorAll(".task-check").forEach((cb) => {
    cb.onchange = () => toggleTask(Number(cb.dataset.id));
  });
  list.querySelectorAll(".btn-delete-task").forEach((btn) => {
    btn.onclick = () => deleteTask(Number(btn.dataset.id));
  });
}

function openTaskModal() {
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `
    <div class="modal">
      <h2>Nova Tarefa</h2>
      <div class="field"><label>Título</label><input type="text" id="new-task-title" placeholder="Ex: Estudar para prova" /></div>
      <div class="field">
        <label>Matéria</label>
        <select id="new-task-subject" style="width:100%;">
          ${db.subjects.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join("")}
        </select>
      </div>
      <div class="field"><label>Prazo</label><input type="text" id="new-task-due" placeholder="Ex: Amanhã" /></div>
      <div class="field">
        <label>Prioridade</label>
        <select id="new-task-priority" style="width:100%;">
          <option value="alta">Alta</option>
          <option value="media">Média</option>
          <option value="baixa">Baixa</option>
        </select>
      </div>
      <div class="modal-actions">
        <button class="secondary" id="btn-cancel-task">Cancelar</button>
        <button class="primary" id="btn-submit-task">Criar</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  document.getElementById("btn-cancel-task").onclick = () => overlay.remove();
  document.getElementById("btn-submit-task").onclick = () =>
    submitTask(overlay);
}

function submitTask(overlay) {
  const title = document.getElementById("new-task-title").value.trim();
  const subjectId = Number(document.getElementById("new-task-subject").value);
  const dueDate =
    document.getElementById("new-task-due").value.trim() || "Sem prazo";
  const priority = document.getElementById("new-task-priority").value;
  if (!title) return;
  db.tasks.push({
    id: Date.now(),
    title,
    subjectId,
    dueDate,
    priority,
    done: false,
  });
  saveDB(db);
  overlay.remove();
  renderTarefas();
}

function toggleTask(id) {
  const t = db.tasks.find((t) => t.id === id);
  if (t) {
    t.done = !t.done;
    saveDB(db);
    renderTarefas();
  }
}

function deleteTask(id) {
  db.tasks = db.tasks.filter((t) => t.id !== id);
  saveDB(db);
  renderTarefas();
}
