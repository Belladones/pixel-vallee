// Les positions dans les listes servent de références aux notes et créneaux.
// Conserver les objets absents du dernier résultat et signaler leur retrait.
export function mergeRemote(data, kind, items, week) {
  const jira = kind === "jira",
    field = jira ? "jiraId" : "teamsId",
    section = jira ? "tasks" : "meetings";
  const rows = data[section].map((row) => ({ ...row }));
  const byId = new Map();
  for (const row of rows) {
    if (!row[field]) continue;
    byId.set(row[field], row);
    if (jira || (row.day >= week && row.day < week + 7)) row.inactive = true;
  }
  for (const item of items) {
    let row = byId.get(item[field]);
    if (!row) {
      row = jira
        ? {
            project: -1,
            note: "",
            images: [],
            source: -1,
            owner: 0,
            paid: item.status === 2,
          }
        : { project: data.project, body: "", people: "" };
      rows.push(row);
      byId.set(item[field], row);
    }
    Object.assign(row, item, { inactive: false });
  }
  return { [section]: rows };
}
