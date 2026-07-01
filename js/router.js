import { renderDashboard } from "./pages/dashboard.js";
import { renderMaterias } from "./pages/materias.js";
import { renderSessoes } from "./pages/sessoes.js";
import { renderTarefas } from "./pages/tarefas.js";
import { renderEstudar } from "./pages/estudar.js";

const routes = {
  dashboard: { label: "Dashboard", render: renderDashboard },
  materias: { label: "Matérias", render: renderMaterias },
  sessoes: { label: "Sessões", render: renderSessoes },
  tarefas: { label: "Tarefas", render: renderTarefas },
  estudar: { label: "Estudar", render: renderEstudar },
};

let currentRoute = "dashboard";

export function navigate(route) {
  currentRoute = route;
  renderNav();
  routes[route].render();
}

export function renderNav() {
  const nav = document.getElementById("nav");
  nav.innerHTML = "";
  Object.entries(routes).forEach(([key, r]) => {
    const btn = document.createElement("button");
    btn.className = key === currentRoute ? "active" : "";
    btn.textContent = r.label;
    btn.onclick = () => navigate(key);
    nav.appendChild(btn);
  });
}
