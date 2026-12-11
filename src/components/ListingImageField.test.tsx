// @vitest-environment jsdom
import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ListingImageField } from './ListingImageField';
import ListingForm from '../ListingForm';
import { readListingImage } from '../listingImage';
import { createSeed } from '../seed';

vi.mock('../listingImage', async importOriginal => ({
  ...await importOriginal<typeof import('../listingImage')>(),
  readListingImage: vi.fn(),
}));

function Field() {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  return <ListingImageField value={value} onChange={setValue} busy={busy} onBusyChange={setBusy} />;
}
const file = new File(['image'], 'photo.png', { type: 'image/png' });
const upload = () => fireEvent.change(screen.getByLabelText('Importer une image'), { target: { files: [file] } });

beforeEach(() => { vi.mocked(readListingImage).mockReset(); });

describe('choix de l’image dans un formulaire', () => {
  it('affiche l’aperçu et les actions dans la zone, remplace le fichier puis supprime sans ouvrir le sélecteur', async () => {
    const first = 'data:image/png;base64,dGVzdA==';
    const second = 'data:image/png;base64,YWJj';
    vi.mocked(readListingImage).mockResolvedValueOnce(first).mockResolvedValueOnce(second);
    render(<Field />);
    const input = screen.getByLabelText('Importer une image') as HTMLInputElement;
    const open = vi.spyOn(input, 'click');
    upload();
    const preview = await screen.findByAltText('Aperçu de l’image de l’annonce');
    const zone = input.closest('.image-dropzone')!;
    expect(zone.contains(preview)).toBe(true);
    expect(zone.contains(screen.getByRole('button', { name: 'Supprimer l’image' }))).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Remplacer l’image' }));
    expect(open).toHaveBeenCalledOnce();
    upload();
    await waitFor(() => expect(screen.getByRole('img').getAttribute('src')).toBe(second));
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer l’image' }));
    expect(open).toHaveBeenCalledOnce();
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('Choisir une image')).toBeTruthy();
    expect(document.activeElement).toBe(input);
  });

  it('garde les actions disponibles lorsqu’une URL d’image ne fournit pas d’aperçu', () => {
    render(<Field />);
    fireEvent.change(screen.getByLabelText('URL d’image (facultatif)'), { target: { value: 'https://example.com/image.jpg' } });
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByText('L’aperçu de cette image n’est pas disponible.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer l’image' }));
    expect((screen.getByLabelText('URL d’image (facultatif)') as HTMLInputElement).value).toBe('');
  });

  it('importe par dépôt et signale les dépôts multiples sans remplacer l’image', async () => {
    vi.mocked(readListingImage).mockResolvedValue('data:image/png;base64,dGVzdA==');
    render(<Field />);
    const zone = screen.getByText('Glissez votre image ici').closest('.image-dropzone')!;
    fireEvent.dragEnter(zone, { dataTransfer: { types: ['Files'] } });
    expect(zone.classList.contains('is-dragging')).toBe(true);
    fireEvent.dragLeave(zone);
    expect(zone.classList.contains('is-dragging')).toBe(false);
    fireEvent.dragEnter(zone, { dataTransfer: { types: ['Files'] } });
    fireEvent.drop(zone, { dataTransfer: { files: [file] } });
    expect(zone.classList.contains('is-dragging')).toBe(false);
    expect(await screen.findByAltText('Aperçu de l’image de l’annonce')).toBeTruthy();
    expect(readListingImage).toHaveBeenCalledWith(file);
    fireEvent.drop(zone, { dataTransfer: { files: [file, file] } });
    expect(screen.getByRole('alert').textContent).toContain('une seule image');
    expect(readListingImage).toHaveBeenCalledOnce();
    expect(screen.getByAltText('Aperçu de l’image de l’annonce')).toBeTruthy();
  });

  it('ignore les dépôts supplémentaires pendant une lecture et accepte une correction après un rejet', async () => {
    let finish!: (value: string) => void;
    vi.mocked(readListingImage).mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
    render(<Field />);
    const zone = screen.getByText('Glissez votre image ici').closest('.image-dropzone')!;
    fireEvent.drop(zone, { dataTransfer: { files: [file] } });
    fireEvent.drop(zone, { dataTransfer: { files: [file] } });
    expect(readListingImage).toHaveBeenCalledOnce();
    finish('data:image/png;base64,dGVzdA==');
    await screen.findByAltText('Aperçu de l’image de l’annonce');
    vi.mocked(readListingImage).mockRejectedValueOnce(new Error('Format refusé'));
    fireEvent.drop(zone, { dataTransfer: { files: [file] } });
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Format refusé'));
    vi.mocked(readListingImage).mockResolvedValueOnce('data:image/png;base64,dGVzdA==');
    fireEvent.drop(zone, { dataTransfer: { files: [file] } });
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(''));
  });

  it('importe, affiche un aperçu, remplace par URL puis supprime l’image', async () => {
    vi.mocked(readListingImage).mockResolvedValue('data:image/png;base64,dGVzdA==');
    render(<Field />);
    fireEvent.change(screen.getByLabelText('Importer une image'), { target: { files: [] } });
    expect(readListingImage).not.toHaveBeenCalled();
    upload();
    expect(await screen.findByAltText('Aperçu de l’image de l’annonce')).toBeTruthy();
    expect((screen.getByLabelText('URL d’image (facultatif)') as HTMLInputElement).value).toBe('');
    fireEvent.change(screen.getByLabelText('URL d’image (facultatif)'), { target: { value: 'https://example.com/image.jpg' } });
    expect(screen.getByRole('img').getAttribute('src')).toBe('https://example.com/image.jpg');
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer l’image' }));
    expect((screen.getByLabelText('URL d’image (facultatif)') as HTMLInputElement).value).toBe('');
    expect(screen.queryByRole('button', { name: 'Supprimer l’image' })).toBeNull();
  });

  it.each([new Error('Image illisible'), 'échec inconnu'])('signale un import refusé et permet de corriger : %s', async cause => {
    vi.mocked(readListingImage).mockRejectedValue(cause);
    render(<Field />);
    upload();
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(cause instanceof Error ? cause.message : 'L’image n’a pas pu être importée.'));
    expect((screen.getByLabelText('Importer une image') as HTMLInputElement).checkValidity()).toBe(false);
    fireEvent.change(screen.getByLabelText('URL d’image (facultatif)'), { target: { value: 'https://example.com/ok.png' } });
    expect(screen.getByRole('alert').textContent).toBe('');
    expect((screen.getByLabelText('Importer une image') as HTMLInputElement).checkValidity()).toBe(true);
  });

  it('empêche la publication tant que la lecture de l’image n’est pas terminée', async () => {
    let finish!: (value: string) => void;
    vi.mocked(readListingImage).mockReturnValue(new Promise(resolve => { finish = resolve; }));
    const run = vi.fn();
    render(<ListingForm db={createSeed()} run={run} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    fireEvent.change(screen.getByLabelText('Titre de l’annonce *'), { target: { value: 'Photo en cours' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    upload();
    expect(screen.getByRole('status').textContent).toBe('Lecture de l’image…');
    const publish = screen.getByRole('button', { name: 'Publier une annonce' }) as HTMLButtonElement;
    expect(publish.disabled).toBe(true);
    fireEvent.submit(publish.closest('form')!);
    expect(run).not.toHaveBeenCalled();
    finish('data:image/png;base64,dGVzdA==');
    await screen.findByAltText('Aperçu de l’image de l’annonce');
    expect(publish.disabled).toBe(false);
    fireEvent.click(publish);
    expect(run).toHaveBeenCalledWith(expect.objectContaining({ input: expect.objectContaining({ image: 'data:image/png;base64,dGVzdA==' }) }), expect.any(String));
  });
});
