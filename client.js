// Restore object references after JSON transport without duplicating linked records.
export function encode(d) {
  return {
    ...d,
    tasks: d.tasks.map((t) => ({ ...t, source: d.notes.indexOf(t.source) })),
    notes: d.notes.map((n) => ({
      ...n,
      event: d.meetings.indexOf(n.event),
      ticket: d.tasks.indexOf(n.ticket),
    })),
    slots: d.slots.map((s) => ({ ...s, task: d.tasks.indexOf(s.task) })),
  };
}
export function decode(d) {
  for (const t of d.tasks) t.source = d.notes[t.source] ?? null;
  for (const n of d.notes) {
    n.event = d.meetings[n.event];
    n.ticket = d.tasks[n.ticket];
  }
  for (const s of d.slots) s.task = d.tasks[s.task];
  return d;
}
export async function sync(root, snapshot, restore) {
  const status = document.querySelector("#dbStatus"),
    login = document.querySelector("#login"),
    retry = document.querySelector("#retry");
  let version = 0,
    last = {},
    busy = false,
    dirty = false,
    blocked = false,
    token = "";
  const call = async (body) => {
    const r = await fetch("/api/v1/workspace", {
      method: body ? "PATCH" : "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(22000),
    });
    if (!r.ok) throw Object.assign(Error(), { status: r.status });
    return r.json();
  };
  let initial;
  for (;;) {
    try {
      initial = await call();
      break;
    } catch (e) {
      if (e.status !== 401) {
        status.textContent =
          "API indisponible. Recharge la page après le démarrage du serveur.";
        throw e;
      }
      login.hidden = false;
      login.querySelector("span").textContent = token
        ? "Clé refusée. Réessaie."
        : "Accès à Pixel Vallée";
      token = await new Promise(
        (resolve) =>
          (login.onsubmit = (event) => {
            event.preventDefault();
            resolve(login.elements.access.value.trim());
            login.reset();
          }),
      );
    }
  }
  login.hidden = true;
  version = initial.version;
  if (initial.data) {
    restore(decode(initial.data));
    last = structuredClone(encode(snapshot()));
  }
  status.textContent = "Connecté à l’API";
  function save() {
    dirty = true;
    if (!busy && !blocked) queueMicrotask(flush);
  }
  async function flush() {
    if (busy || blocked) return;
    busy = true;
    try {
      while (dirty) {
        dirty = false;
        const next = structuredClone(encode(snapshot()));
        const changes = Object.fromEntries(
          Object.entries(next).filter(
            ([k, v]) => JSON.stringify(last[k]) !== JSON.stringify(v),
          ),
        );
        if (!Object.keys(changes).length) continue;
        status.textContent = "Enregistrement…";
        const result = await call({ version, changes });
        version = result.version;
        last = next;
        status.textContent = "Enregistré sur le serveur";
        retry.hidden = true;
      }
    } catch (e) {
      dirty = true;
      blocked = e.status === 409;
      status.textContent = blocked
        ? "Conflit de version. Copie tes modifications avant de recharger."
        : e.status === 413
          ? "Espace trop volumineux. Retire des images."
          : e.status === 422
            ? "Données invalides. Vérifie tes dernières modifications."
            : "Échec de la sauvegarde. Vérifie la connexion.";
      retry.hidden = blocked;
    } finally {
      busy = false;
    }
  }
  retry.onclick = save;
  if (!initial.data) await flushFirst();
  async function flushFirst() {
    dirty = true;
    await flush();
  }
  root.inert = false;
  for (const event of [
    "click",
    "change",
    "submit",
    "drop",
    "pointerup",
    "keyup",
  ])
    root.addEventListener(event, save);
  window.addEventListener("beforeunload", (event) => {
    if (dirty || busy) {
      event.preventDefault();
      event.returnValue = true;
    }
  });
}
