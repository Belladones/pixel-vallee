export function demoWorkspace(monday) {
  const projects = ["Refonte web", "Application mobile", "Maison"];
  let state = {
    name: "Pip",
    color: 0,
    hat: 1,
    scarf: true,
    on: [false, false, false, false],
    owned: [false, false, false, false],
    money: 100,
    joy: 60,
  };
  let tasks = [
    [
      "WEB-42",
      "Corriger le menu mobile",
      0,
      0,
      "Tester la navigation sur petit écran.",
    ],
    [
      "",
      "Préparer la démo client",
      0,
      0,
      "Prévoir les captures avant et après.",
    ],
    [
      "WEB-38",
      "Intégrer la page d’accueil",
      0,
      1,
      "Vérifier le rendu des cartes.",
    ],
    ["", "Choisir les illustrations", 0, 1, ""],
    ["WEB-31", "Revoir les contrastes", 0, 2, ""],
    ["", "Valider la palette", 0, 2, ""],
    ["APP-12", "Tester les notifications", 1, 0, ""],
    ["", "Esquisser le profil", 1, 1, ""],
    ["", "Ranger le bureau", 2, 0, ""],
    ["", "Choisir une plante", 2, 1, ""],
    ["WEB-49", "Optimiser les images", -1, 0, ""],
    ["APP-21", "Revoir le formulaire", -1, 1, ""],
  ].map(([key, title, project, status, note]) => ({
    key,
    title,
    project,
    status,
    note,
    images: [],
    paid: status === 2,
  }));
  Object.assign(state, { kind: 0, color: 1, hat: 0, scarf: true });
  const objects = [
    ["Bureau", 17, 94, 23, 52, 36],
    ["Lit", 104, 27, 60, 36, 26],
    ["Bibliothèque", 14, 37, 18, 42, 37],
    ["Plante", 34, 16, 15, 15, 21],
    ["Tabouret", 43, 93, 15, 15, 15],
    ["Tapis", 80, 84, 66, 57, 3],
    ["Table de nuit", 58, 15, 19, 19, 16],
    ["Aquarium", 102, 118, 23, 15, 21],
    ["Lampe champignon", 126, 64, 15, 15, 21],
    ["Coussin nuage", 74, 119, 24, 13, 10],
  ].map(([name, x, y, w, d, h], i) => ({ name, x, y, w, d, h, i, rot: false }));
  const goals = [
    "Mettre en ligne la nouvelle page d’accueil",
    "Préparer la bêta privée",
    "Organiser les travaux de janvier",
  ];
  tasks.forEach((t, i) =>
    Object.assign(t, {
      owner: [0, 0, 1, 2, 1, 0][i % 6],
      priority: [0, 1, 0, 2, 1][i % 5],
      due: [0, 0, 1, 2, 0][i % 5],
      source: null,
    }),
  );
  const meetings = [
    {
      title: "Point d’équipe",
      day: 0,
      hour: 9,
      project: 0,
      people: "Lina, Noé",
      body: "Faire le point sur le menu mobile.",
    },
    {
      title: "Revue design",
      day: 0,
      hour: 11,
      project: 0,
      people: "Lina",
      body: "Valider la page d’accueil et les illustrations.",
    },
    {
      title: "Démo client",
      day: 0,
      hour: 15,
      project: 0,
      people: "Lina, client",
      body: "Présenter la navigation mobile.",
    },
    {
      title: "Sprint mobile",
      day: 1,
      hour: 10,
      project: 1,
      people: "Noé",
      body: "Choisir les tests de la bêta.",
    },
    {
      title: "Recette web",
      day: 2,
      hour: 14,
      project: 0,
      people: "Lina, Noé",
      body: "Lister les anomalies restantes.",
    },
    {
      title: "Bilan",
      day: 3,
      hour: 11,
      project: 1,
      people: "Noé",
      body: "Bilan de la semaine.",
    },
  ];
  const notes = [
    {
      title: "Décisions de la revue design",
      body: `On garde le menu compact sur mobile. Le bouton de contact reste visible dès le premier écran.

À vérifier avant la démo
• Tester la navigation à 375 px de large.
• Vérifier le contraste du bouton sur fond rose.`,
      project: 0,
      pin: true,
      event: meetings[1],
      ticket: tasks[0],
    },
    {
      title: "Plan de la démo",
      body: "Commencer par le parcours mobile. Montrer ensuite la nouvelle page d’accueil sur ordinateur. Garder dix minutes pour les questions.",
      project: 0,
      event: meetings[2],
    },
    {
      title: "Pistes graphiques",
      body: "Retenir deux illustrations de la forêt et une version nocturne de la ville.",
      project: 0,
    },
    {
      title: "Bêta privée",
      body: "Inviter les premiers testeurs après la validation des notifications.",
      project: 1,
      ticket: tasks[6],
    },
    {
      title: "Bureau",
      body: "Mesurer la place disponible devant la fenêtre.",
      project: 2,
    },
  ];
  notes.forEach((n) => {
    n.images = [];
    n.archived = false;
  });
  const slots = [
    { day: 0, hour: 10, task: tasks[0] },
    { day: 1, hour: 14, task: tasks[2] },
    { day: 2, hour: 10, task: tasks[6] },
  ];
  meetings.forEach((e) => (e.day += monday));
  slots.forEach((e) => (e.day += monday));
  tasks.forEach((t) => (t.due += monday));
  return { projects, state, tasks, objects, goals, meetings, notes, slots };
}
