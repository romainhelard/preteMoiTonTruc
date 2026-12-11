// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Catalog from './Catalog';
import { createSeed } from './seed';

describe('filtres du catalogue', () => {
  it('combine recherche, catégorie, offre, disponibilité et propriétaire puis efface les filtres', () => {
    const onOpen = vi.fn();
    const onPublish = vi.fn();
    render(<Catalog db={createSeed()} actor="alice" onOpen={onOpen} onPublish={onPublish} />);
    expect(screen.getAllByRole('article')).toHaveLength(10);
    fireEvent.click(screen.getByRole('button', { name: 'Publier une annonce' }));
    expect(onPublish).toHaveBeenCalledOnce();
    fireEvent.change(screen.getByLabelText('Rechercher par titre'), { target: { value: ' CATAN ' } });
    expect(screen.getAllByRole('article')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Voir l’annonce : Catan, pour vos soirées jeux' }));
    expect(onOpen).toHaveBeenCalledWith('catan');
    fireEvent.click(screen.getByRole('button', { name: 'Maison et divers' }));
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'effacez les filtres' }));
    fireEvent.change(screen.getByLabelText('Type d’offre'), { target: { value: 'Location' } });
    expect(screen.getAllByRole('article')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Maison et divers' }));
    expect(screen.getAllByRole('article')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Tout voir' }));
    fireEvent.change(screen.getByLabelText('Type d’offre'), { target: { value: '' } });
    fireEvent.click(screen.getByLabelText('Disponibles uniquement'));
    expect(screen.getAllByRole('article')).toHaveLength(8);
    fireEvent.click(screen.getByLabelText('Mes annonces'));
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    fireEvent.click(screen.getByLabelText('Disponibles uniquement'));
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('affiche les annonces terminées ou retirées uniquement dans mes annonces', () => {
    const db = createSeed();
    db.listings.find(l => l.id === 'guitar')!.closed = true;
    db.listings.find(l => l.id === 'tools')!.withdrawn = true;
    render(<Catalog db={db} actor="alice" onOpen={vi.fn()} onPublish={vi.fn()} />);
    expect(screen.getAllByRole('article')).toHaveLength(8);
    fireEvent.click(screen.getByLabelText('Mes annonces'));
    expect(screen.getByText('Terminée')).toBeTruthy();
    expect(screen.getByText('Retirée')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Disponibles uniquement'));
    expect(screen.getByText('Pas encore de trouvaille ici')).toBeTruthy();
  });
});
