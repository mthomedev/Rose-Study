import { db, saveDB } from "../db.js";
import { escapeHtml } from "../helpers.js";
import { fmtClock, studyProgress, treeStageInfo, treeSVG } from "../tree.js";

const studyState = {
  running: false,
  seconds: 0,
  goalMin: 25,
  subjectId: null,
  intervalId: null,
};

export function renderEstudar() {
  if (!studyState.subjectId && db.subjects[0])
    studyState.subjectId = db.subjects[0].id;
  const main = document.getElementById("main");
  const p = studyProgress(studyState.seconds, studyState.goalMin);
  const stage = treeStageInfo(p);

  main.innerHTML = `
    <div>
      <h1 class="page-title">Estudar</h1>
      <p class="subtitle">Foque nos estudos e veja sua árvore crescer e florescer</p>
    </div>
    <div class="study-wrap" style="margin-top:24px;">
      <div class="card">
        <div style="display:flex;gap:16px;margin-bottom:8px;flex-wrap:wrap;">
          <div class="field" style="flex:1;min-width:160px;margin-bottom:0;">
            <label>Matéria</label>
            <select id="study-subject" style="width:100%;" ${studyState.running ? "disabled" : ""}>
              ${db.subjects.map((s) => `<option value="${s.id}" ${s.id === studyState.subjectId ? "selected" : ""}>${escapeHtml(s.name)}</option>`).join("")}
            </select>
          </div>
          <div class="field" style="width:140px;margin-bottom:0;">
            <label>Meta (min)</label>
            <input type="number" id="study-goal" min="5" step="5" value="${studyState.goalMin}" ${studyState.running ? "disabled" : ""} />
          </div>
        </div>
        <p class="timer-display" id="timer-display">${fmtClock(studyState.seconds)}</p>
        <p class="timer-sub" id="timer-sub">${stage.label}</p>
        <div class="timer-controls">
          ${
            !studyState.running
              ? `<button class="primary" id="btn-start">▶ Iniciar</button>`
              : `<button class="secondary" id="btn-pause">⏸ Pausar</button>`
          }
          <button class="danger" id="btn-stop" ${studyState.seconds === 0 ? "disabled" : ""}>⏹ Encerrar e salvar</button>
        </div>
      </div>
      <div class="card tree-card">
        <p class="tree-stage-label" id="tree-stage-label">${stage.label}</p>
        <div class="tree-scene" id="tree-scene">${treeSVG(p)}</div>
        <div class="tree-progress-bar"><div class="tree-progress-fill" id="tree-progress-fill" style="width:${Math.round(p * 100)}%"></div></div>
        <p class="tree-progress-text" id="tree-progress-text">${Math.round(p * 100)}% da meta de ${studyState.goalMin} min</p>
      </div>
    </div>`;

  document.getElementById("study-subject")?.addEventListener("change", (e) => {
    studyState.subjectId = Number(e.target.value);
  });
  document.getElementById("study-goal")?.addEventListener("change", (e) => {
    const v = Number(e.target.value);
    if (v > 0) {
      studyState.goalMin = v;
      updateStudyUI();
    }
  });
  document.getElementById("btn-start")?.addEventListener("click", startStudy);
  document.getElementById("btn-pause")?.addEventListener("click", pauseStudy);
  document.getElementById("btn-stop")?.addEventListener("click", stopStudy);
}

function updateStudyUI() {
  const timerDisplay = document.getElementById("timer-display");
  if (!timerDisplay) return;
  const p = studyProgress(studyState.seconds, studyState.goalMin);
  const stage = treeStageInfo(p);
  timerDisplay.textContent = fmtClock(studyState.seconds);
  document.getElementById("timer-sub").textContent = stage.label;
  document.getElementById("tree-stage-label").textContent = stage.label;
  document.getElementById("tree-scene").innerHTML = treeSVG(p);
  document.getElementById("tree-progress-fill").style.width =
    Math.round(p * 100) + "%";
  document.getElementById("tree-progress-text").textContent =
    `${Math.round(p * 100)}% da meta de ${studyState.goalMin} min`;
  const stopBtn = document.getElementById("btn-stop");
  if (stopBtn) stopBtn.disabled = studyState.seconds === 0;
}

function startStudy() {
  if (!db.subjects.length) {
    alert("Cadastre uma matéria primeiro.");
    return;
  }
  studyState.running = true;
  studyState.intervalId = setInterval(() => {
    studyState.seconds++;
    updateStudyUI();
  }, 1000);
  renderEstudar();
}

function pauseStudy() {
  studyState.running = false;
  clearInterval(studyState.intervalId);
  renderEstudar();
}

function stopStudy() {
  clearInterval(studyState.intervalId);
  studyState.running = false;
  openStudySaveModal(Math.max(1, Math.round(studyState.seconds / 60)));
}

function openStudySaveModal(minutes) {
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `
    <div class="modal">
      <h2>Salvar sessão de estudo</h2>
      <div class="field">
        <label>Matéria</label>
        <select id="save-session-subject" style="width:100%;">
          ${db.subjects.map((s) => `<option value="${s.id}" ${s.id === studyState.subjectId ? "selected" : ""}>${escapeHtml(s.name)}</option>`).join("")}
        </select>
      </div>
      <div class="field"><label>O que você estudou?</label><input type="text" id="save-session-content" placeholder="Ex: Funções trigonométricas" /></div>
      <div class="field"><label>Duração (minutos)</label><input type="number" id="save-session-duration" value="${minutes}" min="1" /></div>
      <div class="modal-actions">
        <button class="secondary" id="btn-discard">Descartar</button>
        <button class="primary" id="btn-save-session">Salvar</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  document.getElementById("btn-discard").onclick = () => {
    overlay.remove();
    studyState.seconds = 0;
    renderEstudar();
  };
  document.getElementById("btn-save-session").onclick = () =>
    submitStudySession(overlay);
}

function submitStudySession(overlay) {
  const subjectId = Number(
    document.getElementById("save-session-subject").value,
  );
  const content =
    document.getElementById("save-session-content").value.trim() ||
    "Sessão de estudo";
  const durationMin =
    Number(document.getElementById("save-session-duration").value) || 1;
  db.sessions.push({
    id: Date.now(),
    subjectId,
    content,
    durationMin,
    date: new Date().toISOString(),
  });
  saveDB(db);
  overlay.remove();
  studyState.seconds = 0;
  renderEstudar();
}
