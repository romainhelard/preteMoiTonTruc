import { isUploadedImage } from './listingImage';

export const categories = ['Jeux et loisirs', 'Livres, DVD et musique', 'Jardinage et bricolage', 'Maison et divers', 'Bons plans'] as const;
export const offers = ['Prêt', 'Location', 'Vente', 'Don', 'Bon plan'] as const;
export const weekdays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
export type Offer = typeof offers[number];
export type Category = typeof categories[number];
export type Status = 'En attente' | 'Acceptée' | 'En cours' | 'Terminée' | 'Refusée' | 'Annulée';
export interface Profile { id: string; name: string; site: string; department: string; days: number[]; color: string }
export interface Listing {
  id: string; ownerId: string; title: string; description: string; category: Category;
  offer: Offer; price: number; place: string; image: string; link: string; art: string;
  closed: boolean; withdrawn: boolean;
}
export type ListingInput = Pick<Listing, 'title' | 'description' | 'category' | 'offer' | 'price' | 'place' | 'image' | 'link'>;
export interface Message { id: string; authorId: string; text: string; at: string; system: boolean }
export interface Exchange {
  id: string; listingId: string; borrowerId: string; start: string; end: string; status: Status;
  messages: Message[]; meetingDate: string; meetingPlace: string;
}
export interface Database { version: 1; profiles: Profile[]; listings: Listing[]; exchanges: Exchange[] }
export type Command =
  | { type: 'saveListing'; id?: string; input: ListingInput }
  | { type: 'withdraw'; id: string }
  | { type: 'request'; listingId: string; start: string; end: string; message: string }
  | { type: 'dates'; id: string; start: string; end: string }
  | { type: 'transition'; id: string; status: Status; reason?: string }
  | { type: 'message'; id: string; text: string }
  | { type: 'meeting'; id: string; date: string; place: string }
  | { type: 'remind'; id: string }
  | { type: 'profile'; name: string; site: string; department: string; days: number[] };

export const uid = () => crypto.randomUUID();
export function today(offset = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export const longLoan = (offer: Offer) => offer === 'Prêt' || offer === 'Location';
export const active = (exchange: Exchange) => exchange.status === 'Acceptée' || exchange.status === 'En cours';
export const busy = (db: Database, id: string) => db.exchanges.some(e => e.listingId === id && active(e));
export const overdue = (exchange: Exchange) => exchange.status === 'En cours' && exchange.end < today();
export const money = (amount: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(amount);
export const dateLabel = (date: string) => date ? new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : 'À convenir';
export const dayCount = (start: string, end: string) => Math.round((Date.parse(end) - Date.parse(start)) / 86400000) + 1;
export const priceLabel = (listing: Listing) => listing.offer === 'Location' ? `${money(listing.price)} / jour` : listing.offer === 'Vente' ? money(listing.price) : listing.offer === 'Bon plan' ? 'À découvrir' : 'Gratuit';
export const safeUrl = (value: string) => { try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; } };
function requireRule(value: unknown, message: string): asserts value { if (!value) throw new Error(message); }
function validateDate(date: string) {
  requireRule(/^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(`${date}T12:00:00Z`).toISOString().slice(0, 10) === date, 'Choisissez une date valide.');
  requireRule(date >= today(), 'Les dates ne peuvent pas être dans le passé.');
}
function validateDates(start: string, end: string, listing: Listing) {
  validateDate(start);
  if (longLoan(listing.offer)) { validateDate(end); requireRule(end >= start, 'Le retour doit être égal ou postérieur au début.'); }
}
function addMessage(exchange: Exchange, actor: string, text: string, system = true) {
  exchange.messages.push({ id: uid(), authorId: actor, text, at: new Date().toISOString(), system });
}
function recap(db: Database, exchange: Exchange): string {
  const listing = db.listings.find(l => l.id === exchange.listingId)!;
  const borrower = db.profiles.find(p => p.id === exchange.borrowerId)!;
  const owner = db.profiles.find(p => p.id === listing.ownerId)!;
  const period = longLoan(listing.offer) ? `du ${dateLabel(exchange.start)} au ${dateLabel(exchange.end)}` : `remise souhaitée le ${dateLabel(exchange.start)}`;
  const estimate = listing.offer === 'Location' ? ` Estimation : ${money(dayCount(exchange.start, exchange.end) * listing.price)}.` : '';
  return `${listing.title} — ${listing.offer}, ${priceLabel(listing)} ; ${borrower.name} auprès de ${owner.name}, ${period}. Remise : ${dateLabel(exchange.meetingDate)}, ${exchange.meetingPlace || listing.place}.${estimate}`;
}
function saveListing(db: Database, actor: string, command: Extract<Command, { type: 'saveListing' }>) {
  const input = command.input;
  requireRule(input.title.trim() && input.title.length <= 120, 'Le titre est obligatoire (120 caractères maximum).');
  requireRule(categories.includes(input.category) && offers.includes(input.offer), 'Catégorie ou type d’offre invalide.');
  requireRule(input.place.trim() || input.offer === 'Bon plan', 'Indiquez un lieu habituel de remise.');
  if (['Vente', 'Location'].includes(input.offer)) requireRule(Number.isFinite(input.price) && input.price > 0, 'Le prix doit être positif.');
  requireRule(!input.image || safeUrl(input.image) || isUploadedImage(input.image), 'Utilisez une URL http ou https, ou importez une image JPEG, PNG, WebP ou GIF de 1 Mo maximum.');
  requireRule(!input.link || safeUrl(input.link), 'Le lien doit utiliser une URL http ou https.');
  if (input.offer === 'Bon plan') requireRule(input.description.trim(), 'Décrivez le bon plan.');
  const existing = db.listings.find(l => l.id === command.id);
  if (command.id) {
    requireRule(existing && existing.ownerId === actor, 'Vous ne pouvez modifier que vos annonces.');
    requireRule(!existing.closed && !existing.withdrawn && !busy(db, existing.id), 'Cette annonce ne peut plus être modifiée pendant ou après cet échange.');
    requireRule(!db.exchanges.some(e => e.listingId === existing.id && e.status === 'En attente') || (input.offer === existing.offer && input.price === existing.price), 'Le type et le prix sont figés tant que des demandes sont en attente.');
  }
  const cleaned = { ...input, title: input.title.trim(), description: input.description.trim(), place: input.place.trim(), price: ['Vente', 'Location'].includes(input.offer) ? input.price : 0 };
  if (existing) Object.assign(existing, cleaned);
  else db.listings.unshift({ ...cleaned, id: uid(), ownerId: actor, art: 'default', closed: false, withdrawn: false });
}
function changeStatus(db: Database, actor: string, exchange: Exchange, listing: Listing, command: Extract<Command, { type: 'transition' }>) {
  const owner = listing.ownerId === actor;
  const status = command.status;
  if (status === 'Annulée') {
    requireRule((exchange.status === 'En attente' && exchange.borrowerId === actor) || exchange.status === 'Acceptée', 'L’annulation n’est possible qu’avant la remise.');
    if (exchange.status === 'Acceptée') requireRule(command.reason?.trim(), 'Indiquez un motif d’annulation.');
  } else {
    requireRule(owner, 'Seul le propriétaire peut prendre cette décision.');
    const allowed = (exchange.status === 'En attente' && ['Acceptée', 'Refusée'].includes(status)) ||
      (exchange.status === 'Acceptée' && status === (longLoan(listing.offer) ? 'En cours' : 'Terminée')) ||
      (exchange.status === 'En cours' && status === 'Terminée' && longLoan(listing.offer));
    requireRule(allowed, 'Cette action n’est pas autorisée pour ce statut.');
    if (status === 'Acceptée') {
      requireRule(!listing.closed && !listing.withdrawn && !busy(db, listing.id), 'Cet objet est indisponible pour le moment.');
      validateDates(exchange.start, exchange.end, listing);
    }
  }
  exchange.status = status;
  addMessage(exchange, actor, `${status}.${command.reason?.trim() ? ` Motif : ${command.reason.trim()}.` : ''} ${recap(db, exchange)}`);
  if (status === 'Terminée' && !longLoan(listing.offer)) {
    listing.closed = true;
    db.exchanges.filter(e => e.listingId === listing.id && e.status === 'En attente').forEach(e => {
      e.status = 'Refusée';
      addMessage(e, actor, `Refusée automatiquement : l’objet a été ${listing.offer === 'Vente' ? 'vendu' : 'donné'}. ${recap(db, e)}`);
    });
  }
}
function updateExchange(db: Database, actor: string, command: Exclude<Command, { type: 'saveListing' | 'withdraw' | 'request' | 'profile' }>) {
  const exchange = db.exchanges.find(e => e.id === command.id);
  requireRule(exchange, 'Échange introuvable.');
  const listing = db.listings.find(l => l.id === exchange.listingId)!;
  requireRule(actor === listing.ownerId || actor === exchange.borrowerId, 'Cette conversation est privée.');
  switch (command.type) {
    case 'transition': changeStatus(db, actor, exchange, listing, command); break;
    case 'dates':
      requireRule(exchange.borrowerId === actor && exchange.status === 'En attente', 'Seul le demandeur peut modifier les dates en attente.');
      validateDates(command.start, command.end, listing);
      exchange.start = command.start; exchange.end = longLoan(listing.offer) ? command.end : command.start;
      addMessage(exchange, actor, `Dates modifiées. ${recap(db, exchange)}`); break;
    case 'message':
      requireRule(command.text.trim() && command.text.length <= 2000, 'Écrivez un message de 1 à 2 000 caractères.');
      addMessage(exchange, actor, command.text.trim(), false); break;
    case 'meeting':
      requireRule(exchange.status === 'Acceptée', 'La remise peut être convenue après acceptation, avant la remise.');
      validateDate(command.date); requireRule(command.place.trim(), 'Indiquez le lieu de remise.');
      exchange.meetingDate = command.date; exchange.meetingPlace = command.place.trim();
      addMessage(exchange, actor, `Remise convenue. ${recap(db, exchange)}`); break;
    case 'remind':
      requireRule(actor === listing.ownerId && exchange.status === 'En cours' && longLoan(listing.offer), 'Seul le propriétaire peut rappeler un retour en cours.');
      addMessage(exchange, actor, `Petit rappel : le retour de « ${listing.title} » est prévu le ${dateLabel(exchange.end)}. Peux-tu me confirmer quand tu seras au bureau ?`, false); break;
  }
}
function createRequest(db: Database, actor: string, command: Extract<Command, { type: 'request' }>) {
  const listing = db.listings.find(l => l.id === command.listingId);
  requireRule(listing && !listing.withdrawn && !listing.closed && !busy(db, listing.id), 'Cet objet est indisponible.');
  requireRule(listing.ownerId !== actor && listing.offer !== 'Bon plan', 'Vous ne pouvez pas demander cette annonce.');
  requireRule(!db.exchanges.some(e => e.listingId === listing.id && e.borrowerId === actor && (active(e) || e.status === 'En attente')), 'Vous avez déjà une demande pour cet objet.');
  validateDates(command.start, command.end, listing);
  requireRule(command.message.length <= 2000, 'Le message doit rester inférieur à 2 000 caractères.');
  const exchange: Exchange = { id: uid(), listingId: listing.id, borrowerId: actor, start: command.start, end: longLoan(listing.offer) ? command.end : command.start, status: 'En attente', messages: [], meetingDate: '', meetingPlace: '' };
  addMessage(exchange, actor, `Demande envoyée. ${recap(db, exchange)}`);
  if (command.message.trim()) addMessage(exchange, actor, command.message.trim(), false);
  db.exchanges.unshift(exchange);
}
export function execute(source: Database, actor: string, command: Command): Database {
  const db = structuredClone(source);
  const profile = db.profiles.find(p => p.id === actor);
  requireRule(profile, 'Profil inconnu.');
  switch (command.type) {
    case 'saveListing': saveListing(db, actor, command); break;
    case 'profile':
      requireRule(command.name.trim() && command.site.trim() && command.department.trim(), 'Complétez le nom, le site et le service.');
      requireRule(command.days.every(d => Number.isInteger(d) && d >= 0 && d < 5), 'Jours de présence invalides.');
      Object.assign(profile, { name: command.name.trim(), site: command.site.trim(), department: command.department.trim(), days: [...new Set(command.days)].sort((a, b) => a - b) }); break;
    case 'withdraw': {
      const listing = db.listings.find(l => l.id === command.id);
      requireRule(listing && listing.ownerId === actor, 'Vous ne pouvez retirer que vos annonces.');
      requireRule(!busy(db, listing.id), 'Un échange est en cours pour cet objet.');
      listing.withdrawn = true;
      db.exchanges.filter(e => e.listingId === listing.id && e.status === 'En attente').forEach(e => {
        e.status = 'Refusée'; addMessage(e, actor, `Annonce retirée par son propriétaire. ${recap(db, e)}`);
      }); break;
    }
    case 'request': createRequest(db, actor, command); break;
    default: updateExchange(db, actor, command);
  }
  return db;
}
