# Pixel Vallée

Gestion de projets, Kanban, notes illustrées et agenda hebdomadaire avec un compagnon en pixel art. Importer et actualiser les tickets Jira Cloud et les réunions Teams avec [le guide de connexion](CONNEXIONS.md).

## Accueil

L’accueil réunit les missions du jour, les retards, les créneaux de travail, les réunions, les notes et la chambre animée. Ouvrez **Projets** pour retrouver le Kanban. Utilisez **Ctrl + K** ou **⌘ + K** pour rechercher un titre ou une clé Jira. **Personnaliser** permet de choisir le prénom affiché, de réordonner les cartes, de les élargir et de réduire le menu. Ces choix et le thème clair ou sombre restent dans le navigateur.

## Compagnons

Dans **Amis** ou **Boutique → Compagnons et couleurs**, essayez les cinq couleurs de chaque espèce. Le dragon Menthe est offert. Une adoption coûte 100 points, première couleur au choix incluse. Chaque autre couleur coûte 40 points pour cette espèce. Une mission terminée rapporte 20 points. Les achats sont équipés immédiatement et peuvent être rééquipés gratuitement. Les anciennes sauvegardes conservent le compagnon et la couleur en cours.

## Démarrage local

Installer Node.js 24 avec npm. Depuis le dossier du dépôt, exécuter

```sh
npm ci
npm test
npm start
```

Ouvrir [Pixel Vallée](http://127.0.0.1:8780). Le fichier HTML seul ne suffit plus. Le premier accès crée un projet vide. Pour repartir de zéro, arrêter le serveur et lancer `npm run db:clear` dans le dossier du projet. Une sauvegarde de l’espace local est créée dans `data/backups/` avant la remise à zéro. SQLite conserve les données dans `data/pixel.db`. Le serveur ne lit pas les anciennes sauvegardes IndexedDB. Garder la version autonome pour consulter ces données.

## Architecture hexagonale

Le serveur et le navigateur ont chacun leur domaine, leurs cas d’usage et leurs adaptateurs. Voir [le guide d’architecture](ARCHITECTURE.md) pour les contrats et les tests.

- **Front** — `src/web/` contient les ressources publiques. `front.js` sert une liste explicite de fichiers et relaie les appels API sur la même origine.
- **API** — `api.js` assemble les composants de `src/server/`. Le stockage SQLite ou PostgreSQL est sélectionné au démarrage.
- **Déploiement séparé** — lancer `npm run api` puis `npm run front` dans deux terminaux. Configurer API_URL sur le front si l’API change de machine. Garder l’API sur un réseau interne.
- **Configuration** — copier `env.example` dans `.env`. Les valeurs sont lues au démarrage. HOST, PORT, API_HOST et API_PORT règlent les écoutes. SQLITE_FILE détermine le fichier local. DATABASE_URL active PostgreSQL. DB_POOL borne les connexions par instance. MAX_BYTES limite chaque requête et chaque espace à 12 Mo par défaut.

## Accès et production

En local, sans clé, toute personne ayant accès au serveur local partage le même espace. Ne pas exposer ce mode sur Internet. En production ou sur une interface réseau ouverte, définir WORKSPACE_KEYS sur l’API. Chaque nom stable identifie un espace indépendant. Ses utilisateurs partagent la clé et tous les droits sur cet espace. La clé reste en mémoire dans l’onglet. La régénérer sous le même nom pour la remplacer. Utiliser le nom local pour conserver l’accès aux données du mode sans clé.

Générer deux valeurs distinctes en exécutant deux fois

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Dans `.env`, remplacer les deux indications suivantes par ces valeurs.

```dotenv
WORKSPACE_KEYS='{"perso":"PREMIERE_VALEUR"}'
POSTGRES_PASSWORD=DEUXIEME_VALEUR
```

Avec Docker Compose, lancer le front, PostgreSQL et deux instances API

```sh
docker compose up --build --scale api=2
```

Le front est publié en boucle locale. Pour un hébergement distant, placer un proxy HTTPS avec limitation de débit devant lui. Configurer un répartiteur pour les réplicas API si nécessaire. Toutes les instances API doivent partager la même base PostgreSQL et les mêmes clés. Dimensionner le nombre de connexions selon DB_POOL × nombre de réplicas. Sauvegarder la base avant toute migration. Ne jamais publier .env ni le dossier data.

## Contrat HTTP

- GET /api/health vérifie la connexion SQL.
- GET /api/v1/workspace renvoie version et data. Un espace vide a la version 0.
- GET /api/v1/workspace/tasks lit une collection. Les autres noms sont projects, goals, meetings, notes, slots, state, objects, favorite, project et paused.
- PATCH /api/v1/workspace accepte du JSON avec la version lue et les sections modifiées. La première écriture doit inclure toutes les sections. Exemple après initialisation

```json
{"version":1,"changes":{"paused":true}}
```

Utiliser Authorization avec Bearer suivi de la clé si activée. Une écriture concurrente renvoie 409. Copier les changements non enregistrés avant de recharger. Les erreurs 401, 413 et 422 indiquent respectivement un défaut d’accès, une taille excessive ou des données invalides.

## Limites

Le stockage est versionné par espace. Les modifications d’une collection envoient la collection complète. Les images sont incorporées en base64. Les liens entre notes et missions utilisent les positions dans les listes. Les points sont calculés dans le navigateur. Ce modèle convient à un usage personnel ou à de petits espaces de confiance. Pour de plus gros volumes, prévoir des tables par entité, des identifiants stables et un stockage objet pour les images. Il n’y a pas d’édition collaborative en direct.

Les tests utilisent SQLite en mémoire. Pour tester PostgreSQL, définir TEST_DATABASE_URL vers une base de test dédiée avant npm test. Les tests y créent des espaces de test.

## Aménager les chambres

Dans **Chambre → Aménager**, faire glisser un élément à la souris ou au doigt. Pour déplacer un objet masqué, choisir son nom dans la liste puis toucher sa destination. Les flèches permettent un réglage fin. **Pivoter** tourne les meubles compatibles et **Autre mur** déplace les décorations murales. **Annuler** restaure le dernier déplacement avec les accessoires.

Chaque univers possède son propre agencement de 29 éléments, avec quatre décorations supplémentaires en boutique. Les achats sont communs aux trois chambres. Les petits objets peuvent se poser sur les meubles et les suivre. Les murs, le sol et les effets d’ambiance font partie du décor fixe. Les objets peuvent se superposer.

Une sauvegarde antérieure conserve les positions de ses meubles dans les trois univers. Les changements suivants sont enregistrés séparément dans `state.layouts`.
