import { requestWorkspace } from "../http/workspace.js";
import { synchronize } from "../../application/synchronize.js";
export async function sync(root, snapshot, restore) {
  const status = document.querySelector("#dbStatus"),
    login = document.querySelector("#login"),
    retry = document.querySelector("#retry");
  let token = "";
  let initial;
  for (;;) {
    try {
      initial = await requestWorkspace(token);
      break;
    } catch (e) {
      if (e.reason !== "authentication") {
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
  status.textContent = "Connecté à l’API";
  const { save, pending, pull } = await synchronize({
    initial,
    snapshot,
    restore,
    write: (body) => requestWorkspace(token, body),
    notify(reason) {
      status.toggleAttribute(
        "data-error",
        !["saving", "saved"].includes(reason),
      );
      const blocked = reason === "conflict";
      if (reason === "saving") {
        status.textContent = "Enregistrement…";
        return;
      }
      if (reason === "saved") {
        status.textContent = "Enregistré sur le serveur";
        retry.hidden = true;
        return;
      }
      status.textContent = blocked
        ? "Conflit de version. Copie tes modifications avant de recharger."
        : reason === "too_large"
          ? "Espace trop volumineux. Retire des images."
          : reason === "invalid_workspace"
            ? "Données invalides. Vérifie tes dernières modifications."
            : "Échec de la sauvegarde. Vérifie la connexion.";
      retry.hidden = blocked;
    },
  });
  retry.onclick = save;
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
    if (pending()) {
      event.preventDefault();
      event.returnValue = true;
    }
  });

  return async (kind, week) => {
    root.inert = true;
    status.textContent = "Synchronisation en cours…";
    try {
      const count = await pull((version) =>
        requestWorkspace(token, { version, week }, kind),
      );
      status.textContent =
        (kind === "jira" ? "Jira" : "Teams") +
        " · " +
        count +
        " élément(s) synchronisé(s)";
      return status.textContent;
    } catch (e) {
      const messages = {
        configuration:
          "Connexion manquante. Configure .env puis lance npm run connect -- " +
          kind,
        authorization:
          "Autorisation refusée. Relance npm run connect -- " + kind,
        limited: "Limite atteinte. Réduis le périmètre ou réessaie plus tard.",
        pending: "Enregistrement en attente. Réessaie après la sauvegarde.",
        too_large: "Espace trop volumineux.",
        conflict: "L’espace a changé. Recharge avant de synchroniser.",
      };
      status.textContent =
        messages[e.reason] ||
        "Synchronisation impossible. Vérifie la connexion et les autorisations.";
      return status.textContent;
    } finally {
      root.inert = false;
    }
  };
}
