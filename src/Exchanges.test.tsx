// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Exchanges from './Exchanges';
import ExchangeDetail from './ExchangeDetail';
import { CancelModal, DatesModal, MeetingForm } from './ExchangeForms';
import { createSeed } from './seed';
import { today } from './model';
import type { Exchange, Offer, Status } from './model';

const button = (name: string) => screen.getByRole('button', { name });

describe('actions selon le rôle et le statut', () => {
  it.each([
    ['En attente', 'thomas', 'Prêt', 'Accepter la demande', 'Acceptée'],
    ['En attente', 'thomas', 'Prêt', 'Refuser', 'Refusée'],
    ['En attente', 'alice', 'Prêt', 'Annuler la demande', 'Annulée'],
    ['Acceptée', 'thomas', 'Prêt', 'Confirmer la remise', 'En cours'],
    ['Acceptée', 'thomas', 'Vente', 'Confirmer la remise', 'Terminée'],
    ['En cours', 'thomas', 'Prêt', 'Confirmer le retour', 'Terminée'],
  ] as [Status, string, Offer, string, Status][])('%s : %s peut %s / %s', (status, actor, offer, label, next) => {
    const db = createSeed();
    const exchange = { ...db.exchanges[0], status };
    const listing = { ...db.listings[0], offer };
    const run = vi.fn();
    render(<ExchangeDetail db={db} actor={actor} exchange={exchange} listing={listing} run={run} onOpen={vi.fn()} />);
    fireEvent.click(button(label));
    expect(run).toHaveBeenCalledWith({ type: 'transition', id: exchange.id, status: next }, expect.any(String));
  });

  it('modifie les dates puis permet de fermer sans enregistrer', () => {
    const db = createSeed();
    const run = vi.fn();
    render(<ExchangeDetail db={db} actor="alice" exchange={db.exchanges[0]} listing={db.listings[0]} run={run} onOpen={vi.fn()} />);
    fireEvent.click(button('Modifier les dates'));
    fireEvent.click(button('Garder les dates'));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(button('Modifier les dates'));
    fireEvent.change(screen.getByLabelText('Date de début'), { target: { value: today(2) } });
    fireEvent.change(screen.getByLabelText('Retour prévu'), { target: { value: today(6) } });
    fireEvent.click(button('Enregistrer les dates'));
    expect(run).toHaveBeenCalledWith({ type: 'dates', id: 'pending', start: today(2), end: today(6) }, expect.any(String));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(button('Modifier les dates'));
    fireEvent.click(button('Fermer la fenêtre'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('annule un échange accepté avec un motif et permet de garder l’échange', () => {
    const db = createSeed();
    const run = vi.fn();
    render(<ExchangeDetail db={db} actor="alice" exchange={{ ...db.exchanges[0], status: 'Acceptée' }} listing={db.listings[0]} run={run} onOpen={vi.fn()} />);
    fireEvent.click(button('Annuler l’échange'));
    fireEvent.click(button('Garder l’échange'));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(button('Annuler l’échange'));
    fireEvent.change(screen.getByLabelText('Motif de l’annulation *'), { target: { value: 'Absent' } });
    fireEvent.click(button('Confirmer l’annulation'));
    expect(run).toHaveBeenCalledWith({ type: 'transition', id: 'pending', status: 'Annulée', reason: 'Absent' }, expect.any(String));
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(button('Annuler l’échange'));
    fireEvent.click(button('Fermer la fenêtre'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it.each(['date dépassée', 'objet engagé'])('bloque une acceptation impossible : %s', reason => {
    const db = createSeed();
    const exchange = { ...db.exchanges[0], start: today(-1) };
    if (reason === 'objet engagé') db.exchanges.push({ ...exchange, id: 'other', status: 'Acceptée' });
    render(<ExchangeDetail db={db} actor="thomas" exchange={exchange} listing={db.listings[0]} run={vi.fn()} onOpen={vi.fn()} />);
    expect((button('Accepter la demande') as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(reason === 'objet engagé' ? /déjà engagé/ : /date souhaitée est dépassée/)).toBeTruthy();
  });

  it.each(['dates', 'cancel'])('affiche une erreur et conserve la fenêtre : %s', modal => {
    const db = createSeed();
    const run = vi.fn(() => { throw new Error('Données refusées'); });
    const props = { exchange: db.exchanges[0], run, onClose: vi.fn() };
    render(modal === 'dates' ? <DatesModal {...props} listing={db.listings[0]} /> : <CancelModal {...props} />);
    fireEvent.submit(screen.getByRole('dialog').querySelector('form')!);
    expect(screen.getByRole('alert').textContent).toBe('Données refusées');
    expect(props.onClose).not.toHaveBeenCalled();
  });

  it('affiche les messages triés, les informations de rendez-vous et les erreurs d’action', () => {
    const db = createSeed();
    const exchange: Exchange = { ...db.exchanges[0], status: 'En cours', end: today(-1), meetingDate: today(), meetingPlace: 'Accueil', messages: [
      { id: 'later', authorId: 'thomas', text: 'Dernier', system: false, at: '2026-01-02T12:00:00Z' },
      { id: 'first', authorId: 'alice', text: 'Premier', system: true, at: '2026-01-01T12:00:00Z' },
    ] };
    const run = vi.fn(() => { throw new Error('Impossible'); });
    const onOpen = vi.fn();
    render(<ExchangeDetail db={db} actor="thomas" exchange={exchange} listing={db.listings[0]} run={run} onOpen={onOpen} />);
    const messages = screen.getAllByRole('listitem');
    expect(messages[0].textContent).toContain('Premier');
    expect(messages[1].textContent).toContain('Dernier');
    expect(screen.getByText(/Retour en retard depuis/)).toBeTruthy();
    expect(screen.getByText(/Rendez-vous/)).toBeTruthy();
    fireEvent.click(button(db.listings[0].title));
    expect(onOpen).toHaveBeenCalledOnce();
    fireEvent.click(button('Rappeler le retour'));
    expect(screen.getByRole('alert').textContent).toBe('Impossible');
  });
});

describe('liste des échanges et rendez-vous', () => {
  it.each(['sent', 'received'])('affiche un état vide dans le sens %s', tab => {
    const db = createSeed();
    db.exchanges = [];
    render(<Exchanges db={db} actor="alice" run={vi.fn()} onOpen={vi.fn()} />);
    if (tab === 'received') fireEvent.click(screen.getByRole('button', { name: /Demandes reçues/ }));
    expect(screen.getByRole('heading', { level: 2 }).textContent).toContain(tab === 'sent' ? 'Votre prochain échange' : 'Pas encore de demande');
    fireEvent.click(screen.getByRole('button', { name: /Mes demandes/ }));
    expect(screen.getByText('Votre prochain échange commence ici')).toBeTruthy();
  });

  it('sélectionne un autre échange reçu, ouvre son annonce et affiche les retards multiples', () => {
    const db = createSeed();
    db.exchanges.find(e => e.id === 'current')!.end = today(-2);
    const onOpen = vi.fn();
    render(<Exchanges db={db} actor="alice" run={vi.fn()} onOpen={onOpen} />);
    expect(screen.getByText('2 retours en retard')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Demandes reçues/ }));
    fireEvent.click(screen.getByRole('button', { name: /Thomas Dubois.*La boîte/ }));
    fireEvent.click(button('La boîte à outils qui dépanne'));
    expect(onOpen).toHaveBeenCalledWith('tools');
    fireEvent.click(screen.getByRole('button', { name: /Mes demandes/ }));
    expect(screen.getByRole('heading', { name: 'La conversation' })).toBeTruthy();
  });

  it.each([false, true])('initialise et modifie un rendez-vous existant : %s', existing => {
    const db = createSeed();
    const exchange = { ...db.exchanges[0], start: today(-1), meetingDate: existing ? today(2) : '', meetingPlace: existing ? 'Accueil' : '' };
    const run = vi.fn();
    render(<MeetingForm exchange={exchange} listing={db.listings[0]} run={run} />);
    fireEvent.click(screen.getByText(existing ? 'Modifier le rendez-vous de remise' : 'Convenir de la remise'));
    expect((screen.getByLabelText('Date de remise') as HTMLInputElement).value).toBe(existing ? today(2) : today());
    fireEvent.change(screen.getByLabelText('Date de remise'), { target: { value: today(3) } });
    fireEvent.change(screen.getByLabelText('Lieu de remise'), { target: { value: 'Étage 2' } });
    fireEvent.click(button('Confirmer le rendez-vous'));
    expect(run).toHaveBeenCalledWith({ type: 'meeting', id: 'pending', date: today(3), place: 'Étage 2' }, expect.any(String));
  });
});
