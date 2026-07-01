/* ---------- Estado / Persistência (localStorage no lugar de Postgres/Prisma) ---------- */
const DB_KEY = "rose-study-data";

function loadDB() {
  const raw = localStorage.getItem(DB_KEY);
  if (raw) return JSON.parse(raw);
  const initial = {
    subjects: [
      { id: 1, name: "Matemática", color: "#C9546A" },
      { id: 2, name: "Português", color: "#E8829A" },
      { id: 3, name: "Física", color: "#7D3645" },
      { id: 4, name: "História", color: "#B8808F" },
    ],
    sessions: [
      {
        id: 1,
        subjectId: 1,
        content: "Limites e derivadas",
        durationMin: 90,
        date: new Date().toISOString(),
      },
      {
        id: 2,
        subjectId: 2,
        content: "Interpretação de texto",
        durationMin: 45,
        date: new Date().toISOString(),
      },
      {
        id: 3,
        subjectId: 3,
        content: "Cinemática",
        durationMin: 120,
        date: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    tasks: [
      {
        id: 1,
        title: "Lista de exercícios de cálculo",
        subjectId: 1,
        dueDate: "Hoje",
        priority: "alta",
        done: false,
      },
      {
        id: 2,
        title: "Resumo sobre Romantismo",
        subjectId: 2,
        dueDate: "Amanhã",
        priority: "media",
        done: false,
      },
      {
        id: 3,
        title: "Relatório de laboratório",
        subjectId: 3,
        dueDate: "Sex, 27 Jun",
        priority: "baixa",
        done: false,
      },
    ],
  };
  saveDB(initial);
  return initial;
}
function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}
let db = loadDB();

/* ---------- Roteamento simples (sem react-router) ---------- */
const routes = {
  dashboard: { label: "Dashboard", render: renderDashboard },
  materias: { label: "Matérias", render: renderMaterias },
  sessoes: { label: "Sessões", render: renderSessoes },
  tarefas: { label: "Tarefas", render: renderTarefas },
  estudar: { label: "Estudar", render: renderEstudar },
};
let currentRoute = "dashboard";

function navigate(route) {
  currentRoute = route;
  renderNav();
  routes[route].render();
}

function renderNav() {
  const nav = document.getElementById("nav");
  nav.innerHTML = "";
  Object.entries(routes).forEach(([key, r]) => {
    const btn = document.createElement("button");
    btn.className = key === currentRoute ? "active" : "";
    btn.innerHTML = `<span>${r.icon}</span> ${r.label}`;
    btn.onclick = () => navigate(key);
    nav.appendChild(btn);
  });
}

/* ---------- Helpers ---------- */
function subjectName(id) {
  const s = db.subjects.find((s) => s.id === id);
  return s ? s.name : "—";
}
function subjectColor(id) {
  const s = db.subjects.find((s) => s.id === id);
  return s ? s.color : "#B8808F";
}
function fmtDuration(min) {
  const h = Math.floor(min / 60),
    m = min % 60;
  return h > 0 ? `${h}h ${m > 0 ? m + "min" : ""}`.trim() : `${m}min`;
}
function totalMinutesForSubject(id) {
  return db.sessions
    .filter((s) => s.subjectId === id)
    .reduce((acc, s) => acc + s.durationMin, 0);
}
function sessionsCountForSubject(id) {
  return db.sessions.filter((s) => s.subjectId === id).length;
}
const priorityColors = { alta: "#C9546A", media: "#E8829A", baixa: "#B8808F" };

/* ---------- Dashboard ---------- */
function renderDashboard() {
  const main = document.getElementById("main");
  const todayMin = db.sessions
    .filter(
      (s) => new Date(s.date).toDateString() === new Date().toDateString(),
    )
    .reduce((a, s) => a + s.durationMin, 0);
  const weekMin = db.sessions.reduce((a, s) => a + s.durationMin, 0);
  const goalMin = 240;
  const goalPct = Math.min(100, Math.round((todayMin / goalMin) * 100));

  const recent = [...db.sessions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 4);
  const upcoming = db.tasks.filter((t) => !t.done).slice(0, 4);

  main.innerHTML = `
    <div>
      <h1 class="page-title">Bom dia!</h1>
      <p class="subtitle">Aqui está um resumo dos seus estudos</p>
    </div>
    <div class="grid4">
      ${statCard("Estudado hoje", fmtDuration(todayMin), `Meta: ${fmtDuration(goalMin)} diárias`)}
      ${statCard("Total registrado", fmtDuration(weekMin), `${db.sessions.length} sessões no total`)}
      ${statCard("Matérias ativas", db.subjects.length, "Continue assim!")}
      ${statCard("Meta diária", goalPct + "%", fmtDuration(Math.max(0, goalMin - todayMin)) + " restantes")}
    </div>
    <div class="grid2">
      <div class="card">
        <h2 style="margin:0 0 16px;font-size:16px;">Últimas sessões</h2>
        ${
          recent.length
            ? recent
                .map(
                  (s) => `
          <div class="list-item">
            <div>
              <p class="li-title">${subjectName(s.subjectId)}</p>
              <p class="li-sub">${escapeHtml(s.content)}</p>
            </div>
            <div class="li-right">
              <p class="li-accent">${fmtDuration(s.durationMin)}</p>
              <p class="li-sub">${new Date(s.date).toLocaleDateString("pt-BR")}</p>
            </div>
          </div>`,
                )
                .join("")
            : `<p class="empty">Nenhuma sessão ainda</p>`
        }
      </div>
      <div class="card">
        <h2 style="margin:0 0 16px;font-size:16px;">Próximas tarefas</h2>
        ${
          upcoming.length
            ? upcoming
                .map(
                  (t) => `
          <div class="list-item">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="dot" style="background:${priorityColors[t.priority]}"></div>
              <div>
                <p class="li-title">${escapeHtml(t.title)}</p>
                <p class="li-sub">${subjectName(t.subjectId)}</p>
              </div>
            </div>
            <p class="li-sub">${t.dueDate}</p>
          </div>`,
                )
                .join("")
            : `<p class="empty">Nenhuma tarefa pendente</p>`
        }
      </div>
    </div>
  `;
}
function statCard(icon, title, value, sub) {
  return `
    <div class="card stat-card">
      <div class="stat-top">
        <span>${title}</span>
        <div class="icon-box">${icon}</div>
      </div>
      <p class="stat-value">${value}</p>
      <p class="stat-sub">${sub}</p>
    </div>`;
}
function escapeHtml(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

/* ---------- Matérias ---------- */
function renderMaterias() {
  const main = document.getElementById("main");
  main.innerHTML = `
    <div class="header-row">
      <div>
        <h1 class="page-title">Matérias</h1>
        <p class="subtitle">Gerencie suas disciplinas</p>
      </div>
      <button class="primary" onclick="openSubjectModal()">+ Nova Matéria</button>
    </div>
    <div class="subjects-grid" id="subjects-grid"></div>
  `;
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
      <p class="value" style="color:${s.color}">${fmtDuration(totalMinutesForSubject(s.id))}</p>
      <p class="sub">${sessionsCountForSubject(s.id)} sessões</p>
    </div>
  `,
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
        <button class="secondary" onclick="this.closest('.overlay').remove()">Cancelar</button>
        <button class="primary" onclick="submitSubject()">Criar</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
}
function submitSubject() {
  const name = document.getElementById("new-subject-name").value.trim();
  const color = document.getElementById("new-subject-color").value;
  if (!name) return;
  db.subjects.push({ id: Date.now(), name, color });
  saveDB(db);
  document.querySelector(".overlay").remove();
  renderMaterias();
}

/* ---------- Sessões ---------- */
function renderSessoes() {
  const main = document.getElementById("main");
  main.innerHTML = `
    <div class="header-row">
      <div>
        <h1 class="page-title">Sessões de estudo</h1>
        <p class="subtitle">Registre e acompanhe seu tempo de estudo</p>
      </div>
      <button class="primary" onclick="openSessionModal()">+ Nova Sessão</button>
    </div>
    <div class="card">
      <table id="sessions-table"></table>
    </div>
  `;
  const table = document.getElementById("sessions-table");
  if (!db.sessions.length) {
    table.outerHTML = `<div class="card"><p class="empty">Nenhuma sessão registrada</p></div>`;
    return;
  }
  const rows = [...db.sessions].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );
  table.innerHTML = `
    <thead>
      <tr><th>Matéria</th><th>Conteúdo</th><th>Duração</th><th>Data</th><th></th></tr>
    </thead>
    <tbody>
      ${rows
        .map(
          (s) => `
        <tr>
          <td><span class="dot" style="display:inline-block;margin-right:8px;background:${subjectColor(s.subjectId)}"></span>${subjectName(s.subjectId)}</td>
          <td>${escapeHtml(s.content)}</td>
          <td>${fmtDuration(s.durationMin)}</td>
          <td>${new Date(s.date).toLocaleDateString("pt-BR")}</td>
          <td><button class="secondary" onclick="deleteSession(${s.id})">Excluir</button></td>
        </tr>
      `,
        )
        .join("")}
    </tbody>
  `;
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
        <button class="secondary" onclick="this.closest('.overlay').remove()">Cancelar</button>
        <button class="primary" onclick="submitSession()">Salvar</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
}
function submitSession() {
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
  document.querySelector(".overlay").remove();
  renderSessoes();
}
function deleteSession(id) {
  db.sessions = db.sessions.filter((s) => s.id !== id);
  saveDB(db);
  renderSessoes();
}

/* ---------- Tarefas ---------- */
function renderTarefas() {
  const main = document.getElementById("main");
  main.innerHTML = `
    <div class="header-row">
      <div>
        <h1 class="page-title">Tarefas</h1>
        <p class="subtitle">Organize o que precisa ser feito</p>
      </div>
      <button class="primary" onclick="openTaskModal()">+ Nova Tarefa</button>
    </div>
    <div class="card" id="tasks-list"></div>
  `;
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
        <input class="task-check" type="checkbox" ${t.done ? "checked" : ""} onchange="toggleTask(${t.id})" />
        <div class="dot" style="background:${priorityColors[t.priority]}"></div>
        <div>
          <p class="li-title ${t.done ? "done" : ""}">${escapeHtml(t.title)}</p>
          <p class="li-sub">${subjectName(t.subjectId)} • ${t.dueDate}</p>
        </div>
      </div>
      <button class="secondary" onclick="deleteTask(${t.id})">Excluir</button>
    </div>
  `,
    )
    .join("");
}
function openTaskModal() {
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `
    <div class="modal">
      <h2>Nova Tarefa</h2>
      <div class="field">
        <label>Título</label>
        <input type="text" id="new-task-title" placeholder="Ex: Estudar para prova" />
      </div>
      <div class="field">
        <label>Matéria</label>
        <select id="new-task-subject" style="width:100%;">
          ${db.subjects.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label>Prazo</label>
        <input type="text" id="new-task-due" placeholder="Ex: Amanhã" />
      </div>
      <div class="field">
        <label>Prioridade</label>
        <select id="new-task-priority" style="width:100%;">
          <option value="alta">Alta</option>
          <option value="media">Média</option>
          <option value="baixa">Baixa</option>
        </select>
      </div>
      <div class="modal-actions">
        <button class="secondary" onclick="this.closest('.overlay').remove()">Cancelar</button>
        <button class="primary" onclick="submitTask()">Criar</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
}
function submitTask() {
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
  document.querySelector(".overlay").remove();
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

/* ---------- Estudar (cronômetro + árvore) ---------- */
const studyState = {
  running: false,
  seconds: 0,
  goalMin: 25,
  subjectId: db.subjects[0] ? db.subjects[0].id : null,
  intervalId: null,
};

function fmtClock(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function studyProgress() {
  return Math.min(1, studyState.seconds / (studyState.goalMin * 60));
}

function treeStageInfo(p) {
  if (p < 0.15) return { label: "Semente plantada", key: "seed" };
  if (p < 0.4) return { label: "Brotando", key: "sprout" };
  if (p < 0.7) return { label: "Crescendo", key: "grow" };
  if (p < 1) return { label: "Quase lá", key: "bud" };
  return { label: "Em flor!", key: "bloom" };
}

/* Gera o SVG da árvore de acordo com o progresso (0 a 1) */
function treeSVG(p) {
  const accent = "#C9546A";
  const accent2 = "#E8829A";
  const leaf = "#8FBF8A";
  const leafLight = "#B3D9A8";
  const soil = "#5A3A2E";

  // altura do tronco cresce com o progresso
  const trunkH = 10 + p * 90; // 10 -> 100
  const trunkTopY = 190 - trunkH;
  const trunkWidth = 6 + p * 8;

  // quantidade/tamanho de folhas conforme estágio
  const showLeaves = p >= 0.15;
  const leafScale = Math.min(1, (p - 0.15) / 0.55); // 0 -> 1 entre 15% e 70%
  const showFlowers = p >= 0.7;
  const flowerScale = Math.min(1, (p - 0.7) / 0.3); // 0 -> 1 entre 70% e 100%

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

    <!-- tronco -->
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
              (f, i) => `
      <g opacity="${flowerScale}" transform="translate(${f.cx},${f.cy}) scale(${0.5 + 0.5 * flowerScale})">
        <circle cx="0" cy="-6" r="4" fill="${accent2}"/>
        <circle cx="5" cy="-1" r="4" fill="${accent2}"/>
        <circle cx="-5" cy="-1" r="4" fill="${accent2}"/>
        <circle cx="3" cy="5" r="4" fill="${accent2}"/>
        <circle cx="-3" cy="5" r="4" fill="${accent2}"/>
        <circle cx="0" cy="0" r="3" fill="${accent}"/>
      </g>
    `,
            )
            .join("")
        : ""
    }

    ${p < 0.15 ? `<circle cx="100" cy="188" r="5" fill="#8B5A3C"/>` : ""}
  </svg>`;
}

function renderEstudar() {
  const main = document.getElementById("main");
  const stage = treeStageInfo(studyProgress());

  main.innerHTML = `
    <div>
      <h1 class="page-title">Estudar</h1>
      <p class="subtitle">Foque nos estudos e veja sua árvore crescer e florescer</p>
    </div>
    <div class="study-wrap" style="margin-top:24px;">

      <div class="card">
        <div style="display:flex; gap:16px; margin-bottom:8px; flex-wrap:wrap;">
          <div class="field" style="flex:1; min-width:160px; margin-bottom:0;">
            <label>Matéria</label>
            <select id="study-subject" style="width:100%;" ${studyState.running ? "disabled" : ""}>
              ${db.subjects.map((s) => `<option value="${s.id}" ${s.id === studyState.subjectId ? "selected" : ""}>${escapeHtml(s.name)}</option>`).join("")}
            </select>
          </div>
          <div class="field" style="width:140px; margin-bottom:0;">
            <label>Meta (min)</label>
            <input type="number" id="study-goal" min="5" step="5" value="${studyState.goalMin}" ${studyState.running ? "disabled" : ""} />
          </div>
        </div>

        <p class="timer-display" id="timer-display">${fmtClock(studyState.seconds)}</p>
        <p class="timer-sub" id="timer-sub">${stage.label}</p>

        <div class="timer-controls">
          ${
            !studyState.running
              ? `<button class="primary" onclick="startStudy()">▶ Iniciar</button>`
              : `<button class="secondary" onclick="pauseStudy()">⏸ Pausar</button>`
          }
          <button class="danger" onclick="stopStudy()" ${studyState.seconds === 0 ? "disabled" : ""}>⏹ Encerrar e salvar</button>
        </div>
      </div>

      <div class="card tree-card">
        <p class="tree-stage-label" id="tree-stage-label">${stage.label}</p>
        <div class="tree-scene" id="tree-scene">${treeSVG(studyProgress())}</div>
        <div class="tree-progress-bar"><div class="tree-progress-fill" id="tree-progress-fill" style="width:${Math.round(studyProgress() * 100)}%"></div></div>
        <p class="tree-progress-text" id="tree-progress-text">${Math.round(studyProgress() * 100)}% da meta de ${studyState.goalMin} min</p>
      </div>

    </div>
  `;

  const subjectSel = document.getElementById("study-subject");
  if (subjectSel)
    subjectSel.onchange = (e) => {
      studyState.subjectId = Number(e.target.value);
    };
  const goalInput = document.getElementById("study-goal");
  if (goalInput)
    goalInput.onchange = (e) => {
      const v = Number(e.target.value);
      studyState.goalMin = v > 0 ? v : studyState.goalMin;
      updateStudyUI();
    };
}

function updateStudyUI() {
  const timerDisplay = document.getElementById("timer-display");
  if (!timerDisplay) return; // não estamos na tela de estudo
  const p = studyProgress();
  const stage = treeStageInfo(p);

  timerDisplay.textContent = fmtClock(studyState.seconds);
  document.getElementById("timer-sub").textContent = stage.label;
  document.getElementById("tree-stage-label").textContent = stage.label;
  document.getElementById("tree-scene").innerHTML = treeSVG(p);
  document.getElementById("tree-progress-fill").style.width =
    Math.round(p * 100) + "%";
  document.getElementById("tree-progress-text").textContent =
    `${Math.round(p * 100)}% da meta de ${studyState.goalMin} min`;

  const stopBtn = document.querySelector(".timer-controls .danger");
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
  const minutes = Math.max(1, Math.round(studyState.seconds / 60));
  openStudySaveModal(minutes);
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
      <div class="field">
        <label>O que você estudou?</label>
        <input type="text" id="save-session-content" placeholder="Ex: Funções trigonométricas" />
      </div>
      <div class="field">
        <label>Duração (minutos)</label>
        <input type="number" id="save-session-duration" value="${minutes}" min="1" />
      </div>
      <div class="modal-actions">
        <button class="secondary" onclick="discardStudy(this)">Descartar</button>
        <button class="primary" onclick="submitStudySession()">Salvar</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
}
function discardStudy(btn) {
  btn.closest(".overlay").remove();
  studyState.seconds = 0;
  renderEstudar();
}
function submitStudySession() {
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
  document.querySelector(".overlay").remove();
  studyState.seconds = 0;
  renderEstudar();
}

/* ---------- Init ---------- */
renderNav();
routes[currentRoute].render();
