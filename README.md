# Pixel Vallée

Application web personnelle en français. Ouvrir `index.html` dans un navigateur récent ou démarrer un serveur local à la racine du dépôt.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

[Accéder à Pixel Vallée en local](http://127.0.0.1:8765/)

## Découvrir l’application

- **Projets** — créer un projet, ouvrir ses notes, joindre des images et convertir une note en mission.
- **Agenda** — changer de semaine et déplacer un bloc de travail sur une heure libre.
- **Jira et Teams** — simulations locales avec exemples fictifs. Aucun appel à Atlassian ou Microsoft et aucun envoi d’invitation.
- **Chambre** — choisir un refuge et un compagnon. Activer Aménager pour déplacer les meubles.
- **Boutique** — une première validation rapporte 20 points. Rouvrir et terminer une seconde fois la même mission ne rapporte rien.

## Données

Le navigateur enregistre les données et les images dans IndexedDB sur cet appareil. Utiliser la même adresse et le même navigateur pour les retrouver. Une ouverture directe par fichier peut limiter le stockage selon le navigateur. Éviter les modifications simultanées dans plusieurs onglets. Effacer les données du site supprime les sauvegardes. Aucun serveur de synchronisation ni compte utilisateur. Les polices sont chargées depuis Google Fonts.

## Vérification manuelle

Créer une note depuis une réunion, la transformer en mission, choisir un créneau et recharger la page. Contrôler le lien de la note et le créneau. Terminer la mission, acheter une décoration, déplacer un meuble et recharger à nouveau pour vérifier le solde et la chambre.
