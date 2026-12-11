# Prête-moi ton truc

Une application de partage d’objets et de bons plans entre collègues.
Jeux, livres, instruments ou outils : chacun peut proposer ce qui lui sert peu,
trouver ce dont il a besoin et organiser une remise en main propre au bureau.\
Ce prototype reprend le parcours décrit dans [AGENT.md](AGENT.md) :
consulter une annonce, demander un objet, accepter la demande, organiser la remise
et suivre l’emprunt jusqu’au retour.

## Fonctionnalités

- **Catalogue** : recherche par titre, filtres par catégorie, type d’offre et disponibilité.
- **Annonces** : prêt, location, vente, don ou bon plan ; publication et modification,
  avec image importée ou URL d’image.
- **Demandes** : choix des dates, acceptation, refus et annulation selon le statut.
- **Échanges** : conversation, rendez-vous de remise, confirmation de remise et de retour,
  suivi des retards et rappel manuel.
- **Profils** : site de travail, service et jours habituels de présence pour faciliter les rencontres.

## Lancer le projet

Prérequis : **Node.js 22.12 ou supérieur** et **npm**.

Depuis la racine du projet :

```bash
npm ci
npm run dev
```

Ouvrir ensuite l’adresse affichée dans le terminal, généralement
[http://127.0.0.1:5173](http://127.0.0.1:5173).

Sous Windows, exécuter les commandes du projet dans Git Bash.

## Essayer la démonstration

Au premier lancement, quatre collègues et dix annonces sont disponibles,
avec une demande en attente, un emprunt en cours et un retour en retard.
Le sélecteur **Profil de démonstration** permet de passer d’un collègue à l’autre.

Pour tester le parcours de prêt :

1. Avec **Alice Martin**, ouvrir **Mes échanges** pour retrouver la demande de Catan.
2. Passer sur **Thomas Dubois**, puis ouvrir **Demandes reçues** et accepter la demande.
3. Convenir de la date et du lieu de remise dans l’échange, puis envoyer un message.
4. Avec Thomas, confirmer la remise de l’objet, puis son retour.

Pour repartir de zéro : **Mon profil → Réinitialiser la démonstration**, puis confirmer.

## Captures d’écran

### Catalogue

![Catalogue des objets avec recherche et filtres](screenshots/catalogue-desktop.png)

### Détail d’une annonce

![Annonce de location avec formulaire de demande et jours de présence](screenshots/detail-annonce.png)

### Mes échanges

![Suivi d’une demande de prêt et conversation entre collègues](screenshots/mes-echanges.png)

## Commandes utiles

| Commande                | Description                                                |
| ----------------------- | ---------------------------------------------------------- |
| `npm run dev`           | Démarrer le serveur de développement.                      |
| `npm run build`         | Vérifier TypeScript et générer l’application dans `dist/`. |
| `npm run preview`       | Prévisualiser la version compilée après un build.          |
| `npm run lint`          | Vérifier le code avec ESLint.                              |
| `npm test`              | Exécuter les tests avec Vitest.                            |
| `npm run test:coverage` | Exécuter les tests avec un rapport de couverture.          |
| `npm run test:e2e`      | Tester les parcours dans Microsoft Edge avec Playwright.   |

Les tests de bout en bout nécessitent Microsoft Edge installé.
Playwright démarre le serveur sur le port `5173`, ou réutilise un serveur déjà actif en local.

## Organisation

Le projet utilise **React 19**, **TypeScript** et **Vite**.

- `src/` : écrans, composants et styles de l’application.
- `src/model.ts` : règles métier et transitions des échanges.
- `src/store.ts` : accès aux données et sauvegarde locale.
- `src/seed.ts` : données de démonstration.
- `e2e/` : tests des parcours utilisateur.
- `screenshots/` : captures utilisées dans ce README.

## Limites du prototype

Les données sont conservées dans le `localStorage` du navigateur : elles survivent
au rechargement, mais ne sont pas partagées entre navigateurs ou ordinateurs.
Le changement de profil sert à la démonstration ; il n’y a pas d’authentification réelle
ni de backend.

Les paiements et cautions sont organisés entre collègues. La messagerie reste locale,
sans temps réel, et les rappels n’envoient ni e-mail, ni SMS, ni notification externe.
