import { useId, useRef, useState } from 'react';
import { readListingImage } from '../listingImage';
import { ImageDropzone } from './ImageDropzone';

interface Props { value: string; onChange: (value: string) => void; busy: boolean; onBusyChange: (busy: boolean) => void }

export function ListingImageField({ value, onChange, busy, onBusyChange }: Props) {
  const id = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const processing = useRef(false);
  const [error, setError] = useState('');
  const uploaded = value.startsWith('data:');
  function clearError() { setError(''); fileInput.current?.setCustomValidity(''); }
  function clearImage() {
    clearError();
    onChange('');
    if (fileInput.current) fileInput.current.value = '';
  }
  async function selectFiles(files: FileList | null) {
    if (busy || processing.current) return;
    clearError();
    const file = files?.[0];
    if (!file) return;
    if (files.length > 1) {
      const message = 'Déposez une seule image à la fois.';
      setError(message);
      fileInput.current?.setCustomValidity(message);
      return;
    }
    processing.current = true;
    onBusyChange(true);
    try { onChange(await readListingImage(file)); }
    catch (cause) {
      const message = cause instanceof Error ? cause.message : 'L’image n’a pas pu être importée.';
      setError(message);
      fileInput.current?.setCustomValidity(message);
    } finally {
      processing.current = false;
      onBusyChange(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  }
  return <fieldset className="listing-image-field stack" disabled={busy}>
    <legend>Image (facultative)</legend>
    <ImageDropzone id={id} inputRef={fileInput} error={error} busy={busy} value={value} onRemove={clearImage} onFiles={selectFiles} />
    <p id={`${id}-help`} className="hint">Ou utilisez une URL ci-dessous. Chaque choix remplace l’image précédente. Les images importées restent dans ce navigateur.</p>
    <label htmlFor={`${id}-url`}>URL d’image (facultatif)<input id={`${id}-url`} name="imageUrl" type="url" maxLength={2000} value={uploaded ? '' : value} placeholder="https://…" autoCapitalize="none" spellCheck={false} onChange={e => { clearError(); onChange(e.target.value); if (fileInput.current) fileInput.current.value = ''; }} /></label>
    <p id={`${id}-error`} role="alert" className={error ? 'error' : undefined}>{error}</p>
    {busy && <p role="status" className="hint">Lecture de l’image…</p>}
    {!value && error && <button type="button" className="button secondary" onClick={clearImage}>Supprimer l’image</button>}
  </fieldset>;
}
