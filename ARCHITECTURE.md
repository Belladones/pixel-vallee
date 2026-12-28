# Architecture de Pixel Vallée

Les deux applications communiquent par HTTP. Chaque cœur expose des fonctions JavaScript et reçoit les opérations externes en paramètres. Les modules de domaine ne chargent ni le DOM, ni Node.js, ni un pilote de base de données.

## Serveur

```text
api.js                                  assemblage et cycle de vie
src/server/
  config.js                             environnement et clés
  domain/workspace.js                   cohérence des liens et du calendrier
  application/workspaces.js             lecture et mise à jour par révision
  adapters/http/api.js                  authentification, HTTP et erreurs
  adapters/validation.js                décodage et validation Zod
  adapters/persistence/
    sqlite.js, postgres.js              connexions et exécution des requêtes
    sql.js                              dépôt SQL commun aux deux pilotes
```

Le port d’entrée expose `read(id, section)` et `update(id, {version, changes})`. L’adaptateur HTTP détermine l’espace autorisé à partir de la clé. Le client ne choisit jamais directement cet identifiant.

Le port de sortie `WorkspaceRepository` est décrit en JSDoc dans `application/workspaces.js`. Pour ajouter un autre stockage, implémenter `read` et `write`, puis injecter le dépôt dans `api.js` avec les opérations techniques `ready` et `close`. Une lecture absente renvoie `{version: 0, data: null}`. L’écriture compare et remplace en une opération atomique, y compris à la création. Elle renvoie la nouvelle version ou `undefined` en cas de conflit.

Une mise à jour fusionne les sections avec la révision lue. Le validateur injecté contrôle la forme, puis le domaine vérifie les références et l’unicité des créneaux. La taille UTF-8 du document complet est contrôlée avant écriture. Une course entre deux API est détectée par le dépôt et traduite en HTTP 409.

## Navigateur

| Dossier dans `src/web/` | Responsabilité |
| --- | --- |
| `domain/` | Récompenses, achats, horaires disponibles, dimensions et trajet du compagnon |
| `application/planning.js` | Création et modification des réunions, notes et missions avec leurs liens |
| `application/synchronize.js` | File de sauvegarde, révisions et arrêt sur conflit |
| `application/codec.js` | Conversion entre objets liés et indices du document JSON |
| `adapters/http/` | Requêtes et conversion des erreurs HTTP |
| `adapters/ui/` | Formulaires, pièces jointes, connexion et état de sauvegarde |
| `adapters/canvas/` | Dessin de la chambre et des compagnons |
| `domain/initial.js` | État initial vide |
| `app.js` | Assemblage, navigation, vues DOM et boucle d’animation |

Le contrôleur de synchronisation reçoit `snapshot`, `restore`, `write` et `notify`. Les tests peuvent remplacer ces fonctions sans navigateur. Les collections sont restaurées sur place pour conserver les références du planificateur. Tout nouveau module public doit figurer dans la liste de `front.js`.

## Vérifications

- `npm test` lance les tests métier, les cas d’usage avec doubles de test, le parcours de sauvegarde SQLite et les tests HTTP.
- Avec `TEST_DATABASE_URL` vers une base dédiée, le test HTTP utilise PostgreSQL. Le scénario de parcours reste sur SQLite en mémoire.
- Pour vérifier l’interface, ouvrir une réunion dans Agenda, créer une note puis une mission, la planifier et la terminer. Terminer deux autres missions pour pouvoir acheter la guirlande à 60 points et recharger. Les liens, le créneau et le solde doivent persister.
- Derrière un proxy TLS interne, BuildKit accepte un certificat de confiance optionnel avec `docker build --secret id=npm_ca,src=/chemin/ca.pem -t pixel-vallee .`. Le certificat est monté uniquement pendant l’installation npm.

## Limites conservées

Les routes v1, les indices et la table `workspaces` restent compatibles avec les sauvegardes serveur existantes. Aucune migration IndexedDB. Les récompenses restent calculées dans le navigateur et les droits restent communs à un espace. Les imports Jira et Teams passent par `application/import.js`, qui reçoit un port de lecture implémenté par `adapters/integrations/providers.js`. Le domaine rapproche les enregistrements par identifiant externe avant écriture conditionnelle. Voir [Connexions](CONNEXIONS.md). Les vues de travail restent regroupées dans `app.js`.
