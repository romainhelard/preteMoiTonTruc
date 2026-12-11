export const MAX_IMAGE_BYTES = 1024 * 1024;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export function isUploadedImage(value: string): boolean {
  const match = /^data:image\/(?:jpeg|png|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match || match[1].length % 4 !== 0) return false;
  const padding = match[1].endsWith('==') ? 2 : match[1].endsWith('=') ? 1 : 0;
  return match[1].length * 3 / 4 - padding <= MAX_IMAGE_BYTES;
}

export async function readListingImage(file: File): Promise<string> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Choisissez une image JPEG, PNG, WebP ou GIF.');
  if (!file.size || file.size > MAX_IMAGE_BYTES) throw new Error('L’image doit peser entre 1 octet et 1 Mo.');
  const value = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Lecture impossible. Sélectionnez à nouveau votre image.'));
    reader.onabort = () => reject(new Error('Lecture interrompue. Sélectionnez à nouveau votre image.'));
    reader.readAsDataURL(file);
  });
  const image = new Image();
  image.src = value;
  try { await image.decode(); }
  catch { throw new Error('Ce fichier ne contient pas une image lisible. Choisissez une autre image.'); }
  return value;
}
