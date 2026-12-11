## Description de l’application

« PreteMoiTonTruc » est une application web de partage d’objets et de bons plans entre collègues.
Elle permet de proposer des jeux, livres, DVD, instruments de musique et outils de jardinage ou de bricolage, à prêter, louer, vendre ou donner.
Chaque collègue peut consulter les annonces, contacter leur propriétaire et organiser une remise en main propre au bureau. Les prêts disposent d’un suivi simple jusqu’au retour de l’objet.

## Objectif du projet

Créer en moins de 2 heures un prototype utilisable permettant de réaliser ce parcours :

1. Consulter le catalogue.
2. Ouvrir une annonce.
3. Demander un objet pour une période donnée.
4. Accepter la demande et convenir du lieu de remise.
5. Suivre l’emprunt et confirmer le retour.

Les fonctionnalités doivent rester simples. En cas de manque de temps, privilégier ce parcours aux fonctionnalités secondaires.

## Utilisateurs et accès

- Tous les utilisateurs sont des collègues d’une même entreprise.
- Un utilisateur peut publier des annonces et emprunter des objets.
- Pour le prototype, un sélecteur permet de choisir parmi quelques profils de démonstration.
- Aucune inscription, gestion de mot de passe ou connexion d’entreprise n’est nécessaire.

## Fonctionnalités indispensables — MVP

### 1. Catalogue et recherche

- Afficher les annonces sous forme de cartes.
- Chaque carte présente le titre, une image ou un visuel par défaut, le type d’offre, le propriétaire et la disponibilité.
- Rechercher une annonce par son titre.
- Filtrer par catégorie et par type d’offre : prêt, location, vente, don ou bon plan.
- Afficher un message explicite lorsqu’aucune annonce ne correspond.

Catégories proposées :
- Jeux et loisirs.
- Livres, DVD et musique.
- Jardinage et bricolage.
- Maison et divers.
- Bons plans.

### 2. Publication d’une annonce

Un formulaire unique permet de créer ou modifier ses annonces avec :

- Un titre obligatoire.
- Une courte description.
- Une catégorie.
- Un type d’offre.
- Une URL d’image facultative, avec un visuel par défaut.
- Un prix pour une vente ou un tarif par jour pour une location.
- Un lieu habituel de remise : accueil, cafétéria, étage ou autre lieu libre.

Un bon plan contient une description et un lien facultatif. Il ne peut pas être réservé.

Le propriétaire peut retirer son annonce si aucun échange n’est en cours.

### 3. Demande et durée d’emprunt

- Depuis une annonce, envoyer une demande accompagnée d’un message facultatif.
- Pour un prêt ou une location, renseigner une date de début et une date de retour prévue.
- Pour une vente ou un don, renseigner uniquement la date de remise souhaitée.
- Le propriétaire accepte ou refuse la demande.
- Une demande acceptée bloque l’objet jusqu’à la fin de l’échange.
- Pour simplifier le prototype, un objet ne peut avoir qu’un seul échange accepté à la fois, même pour des dates différentes.
- Le demandeur peut annuler une demande encore en attente.
- Seul le demandeur peut modifier les dates tant que la demande est en attente. Un message récapitulatif automatique est ajouté à la conversation. Après acceptation, ces dates sont figées ; la date et le lieu de remise restent à convenir dans la conversation.
- Lorsqu’une demande est acceptée, les autres demandes restent en attente. L’objet est indiqué indisponible et leur acceptation est bloquée jusqu’à la fin de l’échange. Après un retour, elles peuvent être acceptées si leurs dates ne sont pas dépassées.
- Pour une vente ou un don, la remise refuse automatiquement les autres demandes en attente et ajoute un message explicatif dans chaque conversation.
- Avant la remise, chacun des deux participants peut annuler un échange accepté avec un motif obligatoire ajouté à la conversation. L’objet redevient disponible et les autres demandes restent en attente. Après la remise, le propriétaire doit confirmer le retour pour clôturer un prêt ou une location.
- notifier lors de l'acceptation, modification ou le refus de la demande avec rappel de toutes les informations de la demande.

### 4. Organisation de la remise

- Chaque profil indique son site de travail, son service et ses jours habituels de présence.
- Les autres jours ouvrés sont considérés comme des jours de télétravail.
- Afficher ces informations au moment de la demande.
- Lorsque deux collègues partagent le même site, mettre en évidence leurs jours habituels de présence communs.
- Permettre de confirmer la date et le lieu de remise dans la conversation.
- Les jours de présence restent indicatifs et ne bloquent pas une demande.

### 5. Messagerie simplifiée

- Une conversation est associée à chaque demande.
- Seuls le propriétaire et le demandeur peuvent y participer.
- Les messages sont affichés dans l’ordre chronologique avec leur auteur et leur date.
- Un simple fil de messages suffit : aucun chat en temps réel, pièce jointe ou accusé de lecture.

### 6. Suivi des échanges et rappels

Une page « Mes échanges » distingue :

- Mes demandes.
- Les demandes reçues pour mes objets.

Statuts disponibles :
- En attente.
- Acceptée.
- En cours.
- Terminée.
- Refusée.
- Annulée.

Le propriétaire confirme la remise de l’objet, puis son retour pour un prêt ou une location. Une vente ou un don se termine dès la remise.

Pour les emprunts en cours :
- Afficher la date de retour prévue.
- Mettre en évidence les retours en retard.
- Proposer un bouton « Rappeler le retour » qui ajoute un message prédéfini dans la conversation.
- Aucun envoi automatique d’e-mail ou de notification externe.

## Règles de gestion

- Un utilisateur ne peut pas demander sa propre annonce.
- Les dates de demande ne peuvent pas être dans le passé.
- La date de retour doit être égale ou postérieure à la date de début.
- Un prix ou tarif doit être positif.
- Seul le propriétaire peut accepter ou refuser une demande et confirmer la remise ou le retour.
- Un objet redevient disponible après son retour.
- Une annonce vendue ou donnée est marquée comme terminée et retirée du catalogue disponible.
- Les paiements et cautions sont organisés directement entre collègues.
- Une location affiche un montant estimé : nombre de jours calendaires, dates incluses, multiplié par le tarif journalier.
- Les actions autorisées dépendent du statut de l’échange.

## Écrans à créer

Limiter l’application à quatre écrans principaux :

1. **Catalogue** : recherche, filtres et annonces.
2. **Détail d’une annonce** : informations et demande.
3. **Mes échanges** : suivi, actions et conversation.
4. **Mon profil** : nom, site et jours de présence.

La création et la modification d’une annonce peuvent utiliser une fenêtre de formulaire pour éviter un écran supplémentaire.

## Expérience utilisateur

- Interface en français, conviviale et lisible sur ordinateur et mobile.
- Utiliser « Publier une annonce » comme action principale du catalogue.
- Afficher clairement les offres gratuites et payantes.
- Prévoir les états vides et les erreurs de formulaire.
- Demander confirmation avant de retirer une annonce.
- Utiliser des composants et styles cohérents, sans animations complexes.
- Préférer des libellés explicites aux boutons uniquement composés d’icônes.

## Données de démonstration

Préparer dès le démarrage :
- 4 collègues avec des jours de présence différents.
- Une dizaine d’annonces réparties entre les catégories et types d’offre.
- Une demande en attente.
- Un emprunt en cours.
- Un emprunt en retard.
- Quelques messages d’exemple.

Ces données doivent permettre de tester immédiatement le parcours en changeant de profil.

## Contraintes techniques du prototype

- Utiliser une seule application et les outils déjà disponibles dans le projet.
- Si le projet démarre de zéro, privilégier une application frontend avec persistance dans le stockage local du navigateur.
- le socle technique est : Vite.js / React / typescript
- Centraliser l’accès aux données pour faciliter l’ajout ultérieur d’un backend.
- Conserver les données après un rechargement de page.
- Prévoir une action pour réinitialiser les données de démonstration.
- Le stockage local et le changement de profil servent uniquement à la démonstration : ils ne permettent pas un usage partagé réel entre collègues.

## Hors périmètre des 2 heures

Ne pas implémenter dans cette première version :
- Authentification réelle ou SSO.
- Paiement en ligne et gestion des cautions.
- Téléversement et hébergement de photos.
- Messagerie en temps réel.
- Notifications push, SMS ou e-mails.
- Réservations multiples et calendrier avancé.
- Synchronisation Outlook ou Google Calendar.
- Avis, notes, modération et interface d’administration.
- Gestion de plusieurs entreprises.

## Ordre de réalisation

Budget indicatif, vérification comprise :

1. Structure, données et profils de démonstration — 15 min.
2. Catalogue, filtres et détail — 25 min.
3. Publication d’une annonce — 15 min.
4. Demandes et transitions de statut — 25 min.
5. Messages, présence et rappels manuels — 20 min.
6. Vérification du parcours et corrections — 20 min.

Si le temps manque, simplifier la présentation et la suggestion des jours communs. Préserver le parcours demande → acceptation → remise → retour.

## Critères de réussite

Le prototype est prêt lorsque :

- Un collègue peut publier une annonce et la retrouver après rechargement.
- Un autre collègue peut la rechercher et envoyer une demande.
- Le propriétaire peut accepter la demande.
- Les deux collègues peuvent échanger des messages et convenir d’une remise.
- L’objet est indisponible pendant l’échange accepté.
- Le propriétaire peut confirmer la remise puis le retour.
- Un emprunt en retard est visible et peut faire l’objet d’un rappel manuel.
- Les actions d’un utilisateur ne permettent pas de modifier les annonces ou décisions d’un autre profil.
