import { beforeEach, describe, expect, it } from 'vitest';
import { active, busy, dayCount, execute, overdue, today } from './model';
import type { Command, Database, ListingInput, Status } from './model';
import { createSeed } from './seed';

let db: Database;
beforeEach(() => { db = createSeed(); });
const request = (listingId: string): Command => ({ type: 'request', listingId, start: today(1), end: today(4), message: 'Bonjour !' });
function run(actor: string, command: Command) { db = execute(db, actor, command); }
function transition(actor: string, id: string, status: Status, reason?: string) { run(actor, { type: 'transition', id, status, reason }); }
function lastId() { return db.exchanges[0].id; }
const input: ListingInput = { title: 'Un nouvel objet', description: 'En bon état', category: 'Maison et divers', offer: 'Prêt', price: 0, image: '', place: 'Accueil', link: '' };

describe('parcours des échanges', () => {
  it('réalise demande, acceptation, rendez-vous, remise et retour sans modifier la source', () => {
    const source = db;
    const before = JSON.stringify(source);
    run('alice', request('drill'));
    const id = lastId();
    transition('lea', id, 'Acceptée');
    expect(busy(db, 'drill')).toBe(true);
    run('alice', { type: 'meeting', id, date: today(2), place: 'Accueil' });
    transition('lea', id, 'En cours');
    expect(db.exchanges[0].status).toBe('En cours');
    transition('lea', id, 'Terminée');
    expect(busy(db, 'drill')).toBe(false);
    expect(db.exchanges[0].messages.at(-1)?.text).toContain('Estimation : 16,00');
    expect(JSON.stringify(source)).toBe(before);
    expect(source.exchanges).toHaveLength(3);
  });
  it('conserve les autres demandes en attente et interdit une deuxième acceptation', () => {
    run('lea', request('catan')); const other = lastId();
    transition('thomas', 'pending', 'Acceptée');
    expect(db.exchanges.find(e => e.id === other)?.status).toBe('En attente');
    expect(() => transition('thomas', other, 'Acceptée')).toThrow('indisponible');
    transition('thomas', 'pending', 'En cours'); transition('thomas', 'pending', 'Terminée');
    transition('thomas', other, 'Acceptée');
    expect(db.exchanges.filter(e => e.listingId === 'catan' && active(e))).toHaveLength(1);
  });
  it.each(['camera', 'books'])('termine la vente ou le don à la remise et refuse les autres demandes : %s', listingId => {
    const listing = db.listings.find(l => l.id === listingId)!;
    run('alice', request(listingId)); const first = lastId();
    run('lea', request(listingId)); const second = lastId();
    transition(listing.ownerId, first, 'Acceptée');
    transition(listing.ownerId, first, 'Terminée');
    expect(db.listings.find(l => l.id === listingId)?.closed).toBe(true);
    const refused = db.exchanges.find(e => e.id === second)!;
    expect(refused.status).toBe('Refusée');
    expect(refused.messages.at(-1)?.text).toContain('Refusée automatiquement');
    expect(() => run('lea', request(listingId))).toThrow('indisponible');
  });
  it.each(['alice', 'thomas'])('permet l’annulation avant remise par %s avec motif', actor => {
    transition('thomas', 'pending', 'Acceptée');
    expect(() => transition(actor, 'pending', 'Annulée')).toThrow('motif');
    transition(actor, 'pending', 'Annulée', 'Absent cette semaine');
    expect(busy(db, 'catan')).toBe(false);
    expect(db.exchanges.find(e => e.id === 'pending')?.messages.at(-1)?.text).toContain('Absent cette semaine');
  });
  it('interdit l’annulation après remise et les transitions illégales', () => {
    expect(() => transition('alice', 'late', 'Annulée', 'Raison')).toThrow();
    expect(() => transition('thomas', 'pending', 'Terminée')).toThrow();
    expect(() => transition('alice', 'pending', 'Acceptée')).toThrow('propriétaire');
    expect(() => transition('thomas', 'current', 'Terminée')).toThrow('privée');
  });
});

describe('dates, disponibilité et notifications', () => {
  it('réserve la modification des dates au demandeur tant que la demande est en attente', () => {
    const dates: Command = { type: 'dates', id: 'pending', start: today(2), end: today(5) };
    expect(() => run('thomas', dates)).toThrow('demandeur');
    run('alice', dates);
    expect(db.exchanges[0].messages.at(-1)?.text).toContain('Dates modifiées');
    expect(db.exchanges[0].messages.at(-1)?.text).toContain('Alice Martin');
    transition('thomas', 'pending', 'Acceptée');
    expect(() => run('alice', dates)).toThrow('demandeur');
  });
  it('rejette dates passées et retours avant le début', () => {
    expect(() => run('alice', { ...request('drill') as Extract<Command, { type: 'request' }>, start: today(-1) })).toThrow('passé');
    expect(() => run('alice', { ...request('drill') as Extract<Command, { type: 'request' }>, end: today() })).toThrow('retour');
    db.exchanges[0].start = today(-1);
    expect(() => transition('thomas', 'pending', 'Acceptée')).toThrow('passé');
  });
  it('compte les jours calendaires inclus même pendant un changement d’heure', () => {
    expect(dayCount('2026-03-28', '2026-03-30')).toBe(3);
    expect(dayCount('2026-12-10', '2026-12-10')).toBe(1);
  });
  it('détecte le retard et ajoute un rappel sans changer la date', () => {
    const late = db.exchanges.find(e => e.id === 'late')!;
    expect(overdue(late)).toBe(true);
    expect(overdue(db.exchanges.find(e => e.id === 'current')!)).toBe(false);
    run('alice', { type: 'remind', id: 'late' });
    expect(db.exchanges.find(e => e.id === 'late')?.messages.at(-1)?.text).toContain('Petit rappel');
    expect(() => run('thomas', { type: 'remind', id: 'late' })).toThrow('propriétaire');
  });
  it('inclut toutes les informations dans le récapitulatif d’acceptation ou de refus', () => {
    transition('thomas', 'pending', 'Refusée');
    const text = db.exchanges[0].messages.at(-1)!.text;
    for (const value of ['Catan', 'Prêt', 'Gratuit', 'Alice Martin', 'Thomas Dubois', 'Remise']) expect(text).toContain(value);
  });
});

describe('annonces, profils et permissions', () => {
  it('publie puis modifie une annonce et interdit les modifications par un autre profil', () => {
    run('alice', { type: 'saveListing', input }); const id = db.listings[0].id;
    expect(() => run('lea', { type: 'saveListing', id, input })).toThrow('vos annonces');
    run('alice', { type: 'saveListing', id, input: { ...input, title: 'Nouveau titre' } });
    expect(db.listings[0].title).toBe('Nouveau titre');
  });
  it('valide prix, liens, titre, lieu et description du bon plan', () => {
    for (const invalid of [{ title: ' ' }, { offer: 'Location', price: -1 }, { offer: 'Vente', price: NaN }, { image: 'javascript:alert(1)' }, { link: 'data:text/html,test' }, { place: '' }, { offer: 'Bon plan', description: '' }] as Partial<ListingInput>[]) {
      expect(() => run('alice', { type: 'saveListing', input: { ...input, ...invalid } })).toThrow();
    }
  });
  it('empêche auto-demande, doublon et réservation des bons plans', () => {
    expect(() => run('thomas', request('camera'))).toThrow();
    expect(() => run('alice', request('catan'))).toThrow('déjà');
    expect(() => run('alice', request('deal'))).toThrow();
  });
  it('interdit de retirer ou modifier un objet engagé et fige les conditions en attente', () => {
    expect(() => run('alice', { type: 'withdraw', id: 'tools' })).toThrow('en cours');
    const listing = db.listings.find(l => l.id === 'tools')!;
    expect(() => run('alice', { type: 'saveListing', id: listing.id, input: listing })).toThrow();
    const catan = db.listings.find(l => l.id === 'catan')!;
    expect(() => run('thomas', { type: 'saveListing', id: catan.id, input: { ...catan, offer: 'Don' } })).toThrow('figés');
  });
  it('retire l’annonce et refuse les demandes en attente avec un récapitulatif', () => {
    run('thomas', { type: 'withdraw', id: 'catan' });
    expect(db.listings.find(l => l.id === 'catan')?.withdrawn).toBe(true);
    expect(db.exchanges[0].status).toBe('Refusée');
    expect(db.exchanges[0].messages.at(-1)?.text).toContain('Annonce retirée');
  });
  it('réserve les messages aux participants et rejette les messages vides', () => {
    expect(() => run('mehdi', { type: 'message', id: 'pending', text: 'Espion' })).toThrow('privée');
    expect(() => run('alice', { type: 'message', id: 'pending', text: '   ' })).toThrow();
    run('alice', { type: 'message', id: 'pending', text: 'Bonjour Thomas !' });
    expect(db.exchanges[0].messages.at(-1)?.text).toBe('Bonjour Thomas !');
  });
  it('modifie uniquement le profil actif et valide les jours', () => {
    run('alice', { type: 'profile', name: 'Alice M.', site: 'Lyon', department: 'Produit', days: [0, 0, 4] });
    expect(db.profiles[0].days).toEqual([0, 4]);
    expect(db.profiles[1].name).toBe('Thomas Dubois');
    expect(() => run('alice', { type: 'profile', name: 'Alice', site: 'Lyon', department: 'Produit', days: [7] })).toThrow();
  });
});

