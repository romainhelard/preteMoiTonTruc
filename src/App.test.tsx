// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import { createSeed } from './seed';

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const change = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label, { exact: false }), { target: { value } });

describe('parcours applicatifs avec persistance réelle', () => {
  it('publie, modifie et retire une annonce, puis restaure les exemples', async () => {
    const user = userEvent.setup();
    const view = render(<App />);
    click('Publier une annonce');
    click('Continuer');
    change('Titre de l’annonce', 'Une scie à partager');
    change('Description', 'Avec sa mallette');
    click('Continuer');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Publier une annonce' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('Annonce publiée');
    click('Masquer la confirmation');
    expect(screen.getByRole('status').textContent).toBe('');
    click('Voir l’annonce : Une scie à partager');
    expect(document.title).toContain('Une scie à partager');
    click('Modifier l’annonce');
    click('Continuer');
    change('Titre de l’annonce', 'Scie modifiée');
    click('Continuer');
    click('Enregistrer les modifications');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Scie modifiée');
    view.unmount();
    render(<App />);
    click('Voir l’annonce : Scie modifiée');
    click('Retirer l’annonce');
    click('Garder l’annonce');
    expect(screen.queryByRole('dialog')).toBeNull();
    click('Retirer l’annonce');
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Retirer l’annonce' }));
    expect(screen.queryByRole('button', { name: 'Voir l’annonce : Scie modifiée' })).toBeNull();
    click('Mon profil');
    click('Publier une annonce');
    click('Annuler');
    click('Réinitialiser la démonstration');
    click('Conserver mes données');
    click('Réinitialiser la démonstration');
    click('Réinitialiser les données');
    expect(screen.getAllByRole('article')).toHaveLength(10);
    click('Prête-moi ton truc, accueil');
    expect(document.title).toContain('Catalogue');
  });

  it('demande une location, convient de la remise et confirme le retour', () => {
    render(<App />);
    click('Voir l’annonce : Perceuse-visseuse sans fil');
    change('Un petit mot', 'Pour mon étagère');
    click('Envoyer ma demande');
    expect(screen.getByText('Pour mon étagère').textContent).toBe('Pour mon étagère');
    change('Profil de démonstration', 'lea');
    fireEvent.click(screen.getByRole('button', { name: /Demandes reçues/ }));
    click('Accepter la demande');
    fireEvent.click(screen.getByText('Convenir de la remise'));
    change('Lieu de remise', 'Accueil nord');
    click('Confirmer le rendez-vous');
    change('Votre message', 'À demain !');
    click('Envoyer');
    expect((screen.getByLabelText('Votre message') as HTMLTextAreaElement).value).toBe('');
    expect(screen.getByText('À demain !')).toBeTruthy();
    click('Confirmer la remise');
    click('Rappeler le retour');
    expect(screen.getByText(/Petit rappel/)).toBeTruthy();
    click('Confirmer le retour');
    expect(screen.getAllByText('Terminée').length).toBeGreaterThan(0);
    click('Perceuse-visseuse sans fil');
    click('Retour au catalogue');
    expect(screen.getByRole('button', { name: 'Voir l’annonce : Perceuse-visseuse sans fil' })).toBeTruthy();
  });

  it('modifie le profil et ferme une fenêtre lorsque le profil actif change', () => {
    render(<App />);
    click('Mon profil');
    change('Nom complet', 'Alice Test');
    change('Site de travail', 'Lyon');
    change('Service', 'Qualité');
    fireEvent.click(screen.getByLabelText('Lundi'));
    fireEvent.click(screen.getByLabelText('Mercredi'));
    click('Enregistrer mon profil');
    expect(screen.getByRole('heading', { name: 'Alice Test' })).toBeTruthy();
    click('Publier une annonce');
    change('Profil de démonstration', 'thomas');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect((screen.getByLabelText('Nom complet *') as HTMLInputElement).value).toBe('Thomas Dubois');
  });

  it('retrouve une demande existante et navigue vers les demandes du propriétaire', () => {
    render(<App />);
    click('Voir l’annonce : Catan, pour vos soirées jeux');
    click('Retrouver ma demande');
    click('Catalogue');
    change('Profil de démonstration', 'thomas');
    click('Voir l’annonce : Catan, pour vos soirées jeux');
    click('Voir mes échanges');
    expect(screen.getByRole('heading', { name: 'Mes échanges' })).toBeTruthy();
  });

  it('signale une erreur de stockage dès le chargement', () => {
    localStorage.setItem('prete-moi-ton-truc:v1', JSON.stringify({ db: createSeed(), actor: 'absent' }));
    render(<App />);
    expect(screen.getByRole('alert').textContent).toContain('données invalides');
  });
});
