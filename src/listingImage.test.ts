import { describe, expect, it } from 'vitest';
import { IMAGE_TYPES, isUploadedImage, MAX_IMAGE_BYTES, readListingImage } from './listingImage';
import { execute } from './model';
import { createSeed } from './seed';

const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0yQAAAAASUVORK5CYII=';

describe('images importées', () => {
  it('conserve une image importée et un lien externe lors de la publication et de la modification', () => {
    const db = createSeed();
    const input = { ...db.listings[0], image: png, link: 'https://example.com/film' };
    const saved = execute(db, 'alice', { type: 'saveListing', input });
    expect(saved.listings[0]).toMatchObject({ image: png, link: input.link });
    const updated = execute(saved, 'alice', { type: 'saveListing', id: saved.listings[0].id, input: { ...input, image: '', link: '' } });
    expect(updated.listings[0]).toMatchObject({ image: '', link: '' });
  });
  it('accepte uniquement les formats raster prévus et une taille limitée', () => {
    expect(isUploadedImage(png)).toBe(true);
    for (const value of ['data:image/svg+xml;base64,PHN2Zz4=', 'data:text/html;base64,dGVzdA==', 'data:image/png;base64,%%%=', 'data:image/png;base64,abc', `data:image/png;base64,${'A'.repeat(4 * Math.ceil((MAX_IMAGE_BYTES + 1) / 3))}`]) {
      expect(isUploadedImage(value)).toBe(false);
      const db = createSeed();
      expect(() => execute(db, 'alice', { type: 'saveListing', input: { ...db.listings[0], image: value } })).toThrow();
    }
  });
  it('rejette les fichiers non autorisés, vides et trop volumineux avant leur lecture', async () => {
    await expect(readListingImage(new File(['test'], 'page.html', { type: 'text/html' }))).rejects.toThrow('JPEG');
    for (const type of IMAGE_TYPES) {
      await expect(readListingImage(new File([], 'empty', { type }))).rejects.toThrow('1 Mo');
      await expect(readListingImage(new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], 'big', { type }))).rejects.toThrow('1 Mo');
    }
  });
});
