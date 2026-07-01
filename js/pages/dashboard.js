import { db } from "../db.js";
import {
  fmtDuration,
  escapeHtml,
  subjectName,
  priorityColors,
} from "../helpers.js";

function statCard(title, value, sub) {
  return `
    <div class="card stat-card">
      <div class="stat-top"><span>${title}</span></div>
      <p class="stat-value">${value}</p>
      <p class="stat-sub">${sub}</p>
    </div>`;
}

export function renderDashboard() {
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
              <p class="li-title">${subjectName(db.subjects, s.subjectId)}</p>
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
                <p class="li-sub">${subjectName(db.subjects, t.subjectId)}</p>
              </div>
            </div>
            <p class="li-sub">${t.dueDate}</p>
          </div>`,
                )
                .join("")
            : `<p class="empty">Nenhuma tarefa pendente</p>`
        }
      </div>
    </div>`;
}
