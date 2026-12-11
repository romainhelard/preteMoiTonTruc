// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ListingDetail from './ListingDetail';
import ListingForm from './ListingForm';
import Profile from './Profile';
import { createSeed } from './seed';

describe('détail des annonces', () => {
  it.each(['closed', 'withdrawn', 'busy'] as const)('explique l’indisponibilité : %s', state => {
    const db = createSeed();
    const listing = db.listings.find(l => l.id === 'guitar')!;
    if (state !== 'busy') listing[state] = true;
    render(<ListingDetail db={db} actor="thomas" listing={listing} run={vi.fn()} onBack={vi.fn()} onEdit={vi.fn()} onExchanges={vi.fn()} />);
    expect(screen.getByRole('heading', { name: state === 'busy' ? 'Cet objet est déjà en échange' : 'Cette annonce n’est plus disponible' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Envoyer ma demande' })).toBeNull();
  });

  it.each(['Bon plan', 'Vente'] as const)('affiche le lien externe et les conditions : %s', offer => {
    const db = createSeed();
    const listing = { ...db.listings[0], offer, link: 'https://example.com', description: '' };
    render(<ListingDetail db={db} actor="lea" listing={listing} run={vi.fn()} onBack={vi.fn()} onEdit={vi.fn()} onExchanges={vi.fn()} />);
    expect(screen.getByRole('link').getAttribute('href')).toBe(listing.link);
    expect(screen.getByText(/Contactez le propriétaire/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Envoyer ma demande' }) !== null).toBe(offer === 'Vente');
  });

  it('préserve la fenêtre en cas d’échec de retrait et permet de la fermer', () => {
    const db = createSeed();
    const listing = db.listings.find(l => l.id === 'camera')!;
    const onEdit = vi.fn();
    const run = vi.fn(() => { throw new Error('Retrait impossible'); });
    render(<ListingDetail db={db} actor="thomas" listing={listing} run={run} onBack={vi.fn()} onEdit={onEdit} onExchanges={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Modifier l’annonce' }));
    expect(onEdit).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Retirer l’annonce' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Retirer l’annonce' }));
    expect(within(screen.getByRole('dialog')).getByRole('alert').textContent).toBe('Retrait impossible');
    fireEvent.click(screen.getByRole('button', { name: 'Fermer la fenêtre' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('désactive les modifications d’un objet engagé pour son propriétaire', () => {
    const db = createSeed();
    render(<ListingDetail db={db} actor="alice" listing={db.listings.find(l => l.id === 'tools')!} run={vi.fn()} onBack={vi.fn()} onEdit={vi.fn()} onExchanges={vi.fn()} />);
    expect((screen.getByRole('button', { name: 'Modifier l’annonce' }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Retirer l’annonce' }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('formulaire d’annonce', () => {
  it.each(['Prêt', 'Don', 'Vente', 'Location', 'Bon plan'] as const)('transmet les champs appropriés : %s', offer => {
    const run = vi.fn();
    const onClose = vi.fn();
    render(<ListingForm db={createSeed()} run={run} onClose={onClose} />);
    fireEvent.change(screen.getByLabelText('Catégorie'), { target: { value: 'Maison et divers' } });
    fireEvent.click(screen.getByRole('radio', { name: new RegExp(`^${offer} `) }));
    expect(screen.queryByRole('textbox', { name: /Titre/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    fireEvent.change(screen.getByLabelText('Titre de l’annonce *'), { target: { value: 'Nouvelle annonce' } });
    fireEvent.change(screen.getByLabelText(/Description/), { target: { value: 'Descriptif' } });
    if (offer !== 'Bon plan') {
      if (offer === 'Vente' || offer === 'Location') fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '12.5' } });
      fireEvent.change(screen.getByLabelText(/^Lieu habituel de remise/), { target: { value: 'Accueil' } });
    } else {
      expect(screen.queryByLabelText('Lieu habituel de remise *')).toBeNull();
    }
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    fireEvent.change(screen.getByLabelText('Lien (facultatif)'), { target: { value: 'https://example.com' } });
    fireEvent.change(screen.getByLabelText('URL d’image (facultatif)'), { target: { value: 'https://example.com/photo.png' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Publier une annonce' }).closest('form')!);
    expect(run).toHaveBeenCalledWith(expect.objectContaining({ type: 'saveListing', input: expect.objectContaining({ title: 'Nouvelle annonce', offer, description: 'Descriptif', category: 'Maison et divers', link: 'https://example.com', image: 'https://example.com/photo.png' }) }), expect.any(String));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('fige le prix et le type en présence de demandes en attente', () => {
    const db = createSeed();
    const listing = { ...db.listings[0], offer: 'Location' as const, price: 4 };
    const run = vi.fn();
    render(<ListingForm listing={listing} db={db} run={run} onClose={vi.fn()} />);
    expect(screen.getByRole('radio', { name: /^Location / }).closest('fieldset')?.disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect((screen.getByRole('spinbutton') as HTMLInputElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    fireEvent.submit(screen.getByRole('button', { name: 'Enregistrer les modifications' }).closest('form')!);
    expect(run).toHaveBeenCalledWith(expect.objectContaining({ id: listing.id }), expect.stringContaining('modifiée'));
  });

  it('valide les détails avant de continuer et conserve les saisies lors des retours', () => {
    const run = vi.fn();
    render(<ListingForm db={createSeed()} run={run} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('radio', { name: /^Location / }));
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.getByText('Étape 2 sur 3')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Titre de l’annonce *'), { target: { value: 'Perceuse' } });
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '-3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.getByText('Étape 2 sur 3')).toBeTruthy();
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    fireEvent.change(screen.getByLabelText('Lien (facultatif)'), { target: { value: 'invalide' } });
    fireEvent.click(screen.getByRole('button', { name: 'Publier une annonce' }));
    expect(run).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Retour' }));
    expect((screen.getByLabelText('Titre de l’annonce *') as HTMLInputElement).value).toBe('Perceuse');
    fireEvent.click(screen.getByRole('button', { name: /Votre offre : revenir/ }));
    fireEvent.click(screen.getByRole('radio', { name: /^Don / }));
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.queryByRole('spinbutton')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect((screen.getByLabelText('Lien (facultatif)') as HTMLInputElement).value).toBe('invalide');
    fireEvent.change(screen.getByLabelText('Lien (facultatif)'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Publier une annonce' }));
    expect(run).toHaveBeenCalledOnce();
  });
});

describe('réinitialisation du profil', () => {
  it('affiche un échec sans fermer la confirmation', () => {
    render(<Profile profile={createSeed().profiles[0]} run={vi.fn()} onReset={() => { throw new Error('Stockage saturé'); }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser la démonstration' }));
    fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser les données' }));
    expect(screen.getByRole('alert').textContent).toBe('Stockage saturé');
    fireEvent.click(screen.getByRole('button', { name: 'Fermer la fenêtre' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
