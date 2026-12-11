// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { isUploadedImage, readListingImage } from './listingImage';

describe('lecture des fichiers image', () => {
  it('lit le fichier et vérifie que le navigateur peut décoder son contenu', async () => {
    const decode = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(Image.prototype, 'decode', { configurable: true, value: decode });
    const value = await readListingImage(new File(['test'], 'image.png', { type: 'image/png' }));
    expect(value).toBe('data:image/png;base64,dGVzdA==');
    expect(decode).toHaveBeenCalledOnce();
    expect(isUploadedImage(value)).toBe(true);
    expect(isUploadedImage('data:image/png;base64,YWI=')).toBe(true);
    expect(isUploadedImage('data:image/png;base64,YWJj')).toBe(true);
  });

  it('rejette un contenu qui ne peut pas être décodé', async () => {
    Object.defineProperty(Image.prototype, 'decode', { configurable: true, value: vi.fn().mockRejectedValue(new Error('Invalid image')) });
    await expect(readListingImage(new File(['test'], 'image.png', { type: 'image/png' }))).rejects.toThrow('image lisible');
  });

  it.each(['error', 'abort'] as const)('explique une lecture interrompue : %s', outcome => {
    vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader) {
      this.dispatchEvent(new ProgressEvent(outcome));
    });
    return expect(readListingImage(new File(['test'], 'image.png', { type: 'image/png' })))
      .rejects.toThrow(outcome === 'error' ? 'Lecture impossible' : 'Lecture interrompue');
  });
});
