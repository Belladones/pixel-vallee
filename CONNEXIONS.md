# Connecter Jira Cloud et Microsoft Teams sur ton Mac

Les deux connexions sont indépendantes. Les boutons lancent une lecture à la demande. Aucune invitation, création ou modification n’est transmise à Jira ou Microsoft. Les personnes ayant accès à l’espace peuvent voir les éléments importés. Utiliser uniquement des comptes et des données autorisés dans cet espace.

## Installation et base

Avec Node.js 24 ou ultérieur, ouvrir le dossier du projet et exécuter `npm ci`. Copier `env.example` dans `.env` avec `cp -n env.example .env` puis compléter les champs dans un éditeur local. Conserver les ports personnalisés si nécessaire, par exemple `PORT=8790` et `API_PORT=8791`. Les fichiers de configuration et les sauvegardes ne doivent jamais être publiés.

Fermer les onglets et arrêter le serveur avant une remise à zéro. Vérifier `SQLITE_FILE` ou `DATABASE_URL` dans la configuration. Si le projet est décompressé dans un nouveau dossier, le chemin SQLite relatif désigne une autre base.

- `npm run db:clear` efface les données de l’espace `local` uniquement. Une sauvegarde JSON est écrite dans `data/backups/` avant suppression. Pour un espace nommé, utiliser `npm run db:clear -- nom_espace`.
- La révision est incrémentée pour empêcher une ancienne session de restaurer les données. Les autres espaces, les connexions OAuth et les services externes restent intacts.
- Au premier chargement, l’application crée « Mon projet » vide avec le compagnon et la chambre de départ. Le solde est de zéro point.

## Jira Cloud

1. Dans la [console développeur Atlassian](https://developer.atlassian.com/console/myapps/), créer une application OAuth 2.0 (3LO).
2. Ajouter la permission classique Jira `read:jira-work`. Dans Authorization, configurer exactement `http://localhost:8795/callback` comme URL de retour.
3. Renseigner `JIRA_SITE` avec l’origine du site, par exemple `https://entreprise.atlassian.net`, puis `JIRA_CLIENT_ID` et `JIRA_CLIENT_SECRET`. La requête `JIRA_JQL` importe par défaut les tickets affectés à ton compte. Pour un projet, exemple `JIRA_JQL="project = DEV ORDER BY updated DESC"`.
4. Lancer `npm run connect -- jira`, ouvrir le lien affiché et autoriser le site choisi. Le script demande également `offline_access` pour renouveler la connexion.
5. Avec le serveur lancé, ouvrir **Jira → Actualiser Jira**. Les nouveaux tickets sont sans projet local. Ouvrir un ticket pour le rattacher ou passer par **Projets → Associer un ticket Jira**.

Les champs importés sont la clé, le titre, la catégorie de statut, le responsable, la priorité et l’échéance. Le classement des priorités suppose les identifiants standard Jira de 1 à 5. Description locale, images, créneau et rattachement sont conservés. Les tickets sortis de la requête sont masqués du tableau et restent référencés par les notes. Les tickets importés ne distribuent pas de points.

## Microsoft 365

1. Dans [Microsoft Entra](https://entra.microsoft.com/), créer une inscription d’application pour le compte professionnel. Ajouter la plateforme **Web** et l’URI `http://localhost:8795/callback`.
2. Ajouter les permissions déléguées Microsoft Graph `Calendars.ReadBasic` et `offline_access`. L’organisation peut imposer un consentement administrateur.
3. Renseigner `MS_TENANT_ID` avec l’identifiant du répertoire, `MS_CLIENT_ID` avec l’identifiant de l’application et `MS_CLIENT_SECRET` avec la valeur du secret. Choisir le fuseau IANA avec `SYNC_TIMEZONE`, par défaut `Europe/Paris`.
4. Lancer `npm run connect -- teams`, ouvrir le lien et donner ton consentement.

## Utilisation

Lancer les deux commandes de connexion l’une après l’autre sur la machine du serveur. Le port 8795 sert uniquement au retour OAuth pendant cinq minutes. Démarrer ou redémarrer avec `npm start` après une modification de `.env`.

Dans **Agenda**, choisir la semaine puis **Actualiser Teams · semaine**. Microsoft Graph lit les occurrences du calendrier principal dont le fournisseur est Teams Entreprise. La liste montre les débuts de réunion de la semaine, y compris les horaires hors grille. Les heures occupées bloquent la création de nouveaux créneaux. Ouvrir une réunion pour l’associer à un projet ou prendre une note. Les réunions annulées ou disparues de la semaine sont masquées sans casser les liens. Les autres semaines doivent être actualisées séparément.

## Sécurité et limites

Configuration prévue pour un serveur Node local avec un compte par fournisseur et un seul espace cible `SYNC_WORKSPACE` (par défaut `local`). Une clé d’espace est indispensable sur réseau partagé. Les jetons sont stockés côté serveur dans `data/oauth/`, en clair avec permissions 0600. Protéger ce dossier et le fichier `.env`. Révoquer les accès chez le fournisseur pour déconnecter un compte. Relancer la commande de connexion après révocation ou expiration définitive.

Les importations sont paginées et limitées à 17 secondes. Une erreur de lecture ou un conflit de révision empêche l’écriture. Réduire la portée JQL si nécessaire. Pour un déploiement distribué, prévoir un coffre partagé et une coordination du renouvellement des jetons. Le fichier Compose existant ne provisionne pas les connexions OAuth.
