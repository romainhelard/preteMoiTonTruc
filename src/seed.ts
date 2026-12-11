import { today } from './model';
import type { Database, Listing, Profile, Exchange } from './model';

const profiles: Profile[] = [
  { id: 'alice', name: 'Alice Martin', site: 'Paris · République', department: 'Produit & design', days: [0, 1, 3], color: 'peach' },
  { id: 'thomas', name: 'Thomas Dubois', site: 'Paris · République', department: 'Développement', days: [1, 2, 3], color: 'blue' },
  { id: 'lea', name: 'Léa Bernard', site: 'Paris · République', department: 'Communication', days: [0, 2, 4], color: 'lilac' },
  { id: 'mehdi', name: 'Mehdi Laurent', site: 'Lyon · Part-Dieu', department: 'Relation clients', days: [0, 1, 4], color: 'mint' },
];
type SeedListing = Pick<Listing, 'id' | 'ownerId' | 'title' | 'offer' | 'category' | 'art' | 'description'> & Partial<Listing>;
const items: SeedListing[] = [
  { id: 'catan', ownerId: 'thomas', title: 'Catan, pour vos soirées jeux', offer: 'Prêt', category: 'Jeux et loisirs', art: 'game', description: 'Le classique des soirées entre amis ! Jeu complet pour 3 à 4 joueurs, avec les règles. Merci de compter les petites routes avant le retour.' },
  { id: 'drill', ownerId: 'lea', title: 'Perceuse-visseuse sans fil', offer: 'Location', price: 4, category: 'Jardinage et bricolage', art: 'drill', description: 'Pour enfin accrocher cette étagère. Deux batteries chargées et un coffret de forets inclus. À utiliser avec les protections adaptées.' },
  { id: 'books', ownerId: 'mehdi', title: 'Une pile de bonnes lectures', offer: 'Don', category: 'Livres, DVD et musique', art: 'books', description: 'Trois romans que j’ai adorés et que je préfère voir circuler. À récupérer ensemble ou séparément lors de votre passage à Lyon.' },
  { id: 'guitar', ownerId: 'alice', title: 'Guitare acoustique Yamaha', offer: 'Prêt', category: 'Livres, DVD et musique', art: 'guitar', description: 'Une guitare facile à prendre en main pour essayer quelques accords. Housse et accordeur fournis.' },
  { id: 'camera', ownerId: 'thomas', title: 'Instax Mini et sa petite housse', offer: 'Vente', price: 35, category: 'Jeux et loisirs', art: 'camera', description: 'Appareil photo instantané en très bon état. Parfait pour les souvenirs qui se collent sur le frigo. Films non inclus.' },
  { id: 'plant', ownerId: 'lea', title: 'Boutures de monstera', offer: 'Don', category: 'Maison et divers', art: 'plant', description: 'Des petites pousses bien enracinées cherchent de nouveaux bureaux ! Apportez simplement un pot pour repartir avec.' },
  { id: 'racket', ownerId: 'mehdi', title: 'Deux raquettes de badminton', offer: 'Prêt', category: 'Jeux et loisirs', art: 'racket', description: 'Deux raquettes et trois volants pour une pause un peu plus sportive.' },
  { id: 'tools', ownerId: 'alice', title: 'La boîte à outils qui dépanne', offer: 'Prêt', category: 'Jardinage et bricolage', art: 'tools', description: 'Marteau, tournevis, pinces, mètre et niveau : tout le nécessaire pour vos petits travaux du week-end.' },
  { id: 'projector', ownerId: 'thomas', title: 'Vidéoprojecteur pour le week-end', offer: 'Location', price: 8, category: 'Maison et divers', art: 'projector', description: 'Un grand écran à la maison sans pousser les murs. Câble HDMI et télécommande fournis.' },
  { id: 'deal', ownerId: 'lea', title: 'Un atelier vélo près du bureau', offer: 'Bon plan', category: 'Bons plans', art: 'bike', description: 'L’association de notre quartier vous aide à réparer votre vélo et propose des ateliers participatifs. Consultez les horaires avant de vous déplacer.', link: 'https://www.heureux-cyclage.org/' },
];
export function createSeed(): Database {
  const listings: Listing[] = items.map(item => ({ price: 0, image: '', link: '', place: 'Cafétéria, au rez-de-chaussée', closed: false, withdrawn: false, ...item }));
  const exchanges: Exchange[] = [
    { id: 'pending', listingId: 'catan', borrowerId: 'alice', start: today(1), end: today(4), status: 'En attente', meetingDate: '', meetingPlace: '', messages: [
      { id: 'm1', authorId: 'alice', text: 'Bonjour Thomas ! Je peux te l’emprunter pour une soirée jeux ce week-end ?', at: new Date(Date.now() - 7200000).toISOString(), system: false },
      { id: 'm2', authorId: 'thomas', text: 'Avec plaisir ! On peut se retrouver à la cafétéria.', at: new Date(Date.now() - 3600000).toISOString(), system: false },
    ] },
    { id: 'current', listingId: 'guitar', borrowerId: 'lea', start: today(-2), end: today(5), status: 'En cours', meetingDate: today(-2), meetingPlace: 'Accueil', messages: [
      { id: 'm3', authorId: 'alice', text: 'Guitare remise à l’accueil. Bonne musique !', at: new Date(Date.now() - 172800000).toISOString(), system: false },
    ] },
    { id: 'late', listingId: 'tools', borrowerId: 'thomas', start: today(-8), end: today(-1), status: 'En cours', meetingDate: today(-8), meetingPlace: 'Cafétéria', messages: [
      { id: 'm4', authorId: 'thomas', text: 'Merci pour la boîte, les étagères sont presque toutes montées !', at: new Date(Date.now() - 86400000).toISOString(), system: false },
    ] },
  ];
  return { version: 1, profiles: structuredClone(profiles), listings, exchanges };
}
