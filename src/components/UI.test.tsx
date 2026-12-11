// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Modal, Presence } from './UI';
import { DateFields } from './DateFields';
import { ItemArt } from './ItemArt';
import { createSeed } from '../seed';
import { today } from '../model';

describe('présences et contrôles partagés', () => {
  it.each([
    { same: true, ownerDays: [0, 1], borrowerDays: [1], message: 'Vos jours en commun : mardi.' },
    { same: true, ownerDays: [], borrowerDays: [], message: 'Pas de jour habituel en commun' },
    { same: false, ownerDays: [0], borrowerDays: [0], message: 'Vous travaillez sur des sites différents' },
  ])('explique les jours communs sans bloquer la demande : $message', ({ same, ownerDays, borrowerDays, message }) => {
    const [owner, borrower] = createSeed().profiles;
    render(<Presence owner={{ ...owner, days: ownerDays }} borrower={{ ...borrower, site: same ? ` ${owner.site.toUpperCase()} ` : 'Lyon', days: borrowerDays }} />);
    expect(screen.getByText(new RegExp(message))).toBeTruthy();
    if (!ownerDays.length) expect(screen.getAllByText(/aucun jour habituel/)).toHaveLength(2);
  });

  it('ouvre le dialogue, ignore une fermeture quand il est encore ouvert puis appelle onClose', () => {
    const onClose = vi.fn();
    render(<Modal title="Confirmation" onClose={onClose}><input data-autofocus aria-label="Nom" /></Modal>);
    const dialog = screen.getByRole('dialog') as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(screen.getByLabelText('Nom').hasAttribute('autofocus')).toBe(true);
    fireEvent(dialog, new Event('close'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Fermer la fenêtre' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('actualise les dates, les bornes et le montant d’une location', () => {
    const listing = { ...createSeed().listings[1], price: 4 };
    const onStart = vi.fn();
    const onEnd = vi.fn();
    const view = render(<DateFields listing={listing} start={today(1)} end={today(3)} onStart={onStart} onEnd={onEnd} />);
    expect(screen.getByText(/12,00\s*€/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Date de début'), { target: { value: today(2) } });
    fireEvent.change(screen.getByLabelText('Retour prévu'), { target: { value: today(4) } });
    expect(onStart).toHaveBeenCalledWith(today(2));
    expect(onEnd).toHaveBeenCalledWith(today(4));
    view.rerender(<DateFields listing={listing} start={today(-1)} end="" onStart={onStart} onEnd={onEnd} />);
    expect(screen.getByLabelText('Retour prévu').getAttribute('min')).toBe(today());
    expect(screen.queryByText(/jour\(s\)/)).toBeNull();
    view.rerender(<DateFields listing={listing} start="" end="" onStart={onStart} onEnd={onEnd} />);
    expect(screen.queryByText(/jour\(s\)/)).toBeNull();
    view.rerender(<DateFields listing={listing} start={today(2)} end={today(1)} onStart={onStart} onEnd={onEnd} />);
    expect(screen.queryByText(/jour\(s\)/)).toBeNull();
    view.rerender(<DateFields listing={{ ...listing, offer: 'Don' }} start={today()} end={today()} onStart={onStart} onEnd={onEnd} />);
    expect(screen.getByLabelText('Date de remise souhaitée')).toBeTruthy();
    expect(screen.queryByLabelText('Retour prévu')).toBeNull();
  });

  it('remplace une image inaccessible par le dessin et réessaie si son URL change', () => {
    const listing = { ...createSeed().listings[0], image: 'https://example.com/a.png', art: 'inconnu' };
    const view = render(<ItemArt listing={listing} />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.queryByRole('img')).toBeNull();
    expect(view.container.querySelector('svg')).toBeTruthy();
    view.rerender(<ItemArt listing={{ ...listing, image: 'https://example.com/b.png' }} />);
    expect(screen.getByRole('img').getAttribute('src')).toContain('b.png');
  });
});
