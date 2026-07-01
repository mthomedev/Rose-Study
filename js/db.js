const DB_KEY = "rose-study-data";

export function loadDB() {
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

export function saveDB(data) {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
}

export const db = loadDB();
