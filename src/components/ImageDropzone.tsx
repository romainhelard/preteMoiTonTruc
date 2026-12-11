import { useRef, useState } from 'react';
import type { RefObject } from 'react';
import { ImagePlus } from 'lucide-react';
import { IMAGE_TYPES } from '../listingImage';

interface Props {
  id: string;
  inputRef: RefObject<HTMLInputElement | null>;
  error: string;
  busy: boolean;
  value: string;
  onRemove: () => void;
  onFiles: (files: FileList | null) => void;
}

export function ImageDropzone({ id, inputRef, error, busy, value, onRemove, onFiles }: Props) {
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);
  return <div className={`image-dropzone ${dragging ? 'is-dragging' : ''} ${error ? 'has-error' : ''}`}
    onDragEnter={event => {
      event.preventDefault();
      if (!busy && event.dataTransfer.types.includes('Files')) { depth.current += 1; setDragging(true); }
    }}
    onDragOver={event => { event.preventDefault(); event.dataTransfer.dropEffect = busy ? 'none' : 'copy'; }}
    onDragLeave={event => { event.preventDefault(); depth.current = Math.max(0, depth.current - 1); if (!depth.current) setDragging(false); }}
    onDrop={event => {
      event.preventDefault();
      depth.current = 0;
      setDragging(false);
      if (!busy) onFiles(event.dataTransfer.files);
    }}>
    <input ref={inputRef} className="sr-only" id={`${id}-file`} name="imageFile" type="file" accept={IMAGE_TYPES.join(',')} aria-label="Importer une image" aria-invalid={!!error} aria-describedby={`${id}-help ${id}-error`} onChange={event => onFiles(event.target.files)} />
    <ImageSelection key={value} id={id} inputRef={inputRef} busy={busy} value={value} onRemove={onRemove} dragging={dragging} />
  </div>;
}

function ImageSelection({ id, inputRef, busy, value, onRemove, dragging }: Pick<Props, 'id' | 'inputRef' | 'busy' | 'value' | 'onRemove'> & { dragging: boolean }) {
  const [failed, setFailed] = useState(false);
  const preview = value.startsWith('data:image/') || /^https?:\/\//i.test(value);
  const placeholder = <>
    <span className="image-dropzone-icon" aria-hidden="true"><ImagePlus size={27} strokeWidth={1.6} /></span>
    <span className="image-dropzone-title">{busy ? 'Lecture de votre image…' : dragging ? 'Déposez votre image ici' : 'Glissez votre image ici'}</span>
    <span className="image-dropzone-description">JPEG, PNG, WebP ou GIF · 1 Mo maximum</span>
  </>;
  if (!value) return <label htmlFor={`${id}-file`} className="image-dropzone-picker">{placeholder}<span className="image-dropzone-button">Choisir une image</span></label>;
  return <>
    {preview && !failed ? <img className="listing-image-preview" src={value} alt="Aperçu de l’image de l’annonce" draggable={false} onError={() => setFailed(true)} /> : <>{placeholder}{preview && <p className="hint">L’aperçu de cette image n’est pas disponible.</p>}</>}
      <p className="image-dropzone-description">{busy ? 'Lecture de votre image…' : dragging ? 'Déposez la nouvelle image ici' : 'Glissez une autre image ici pour la remplacer.'}</p>
      <div className="image-dropzone-actions">
        <button type="button" className="image-dropzone-button" disabled={busy} onClick={() => inputRef.current?.click()}>Remplacer l’image</button>
        <button type="button" className="image-dropzone-button image-remove-button" disabled={busy} onClick={() => { onRemove(); inputRef.current?.focus(); }}>Supprimer l’image</button>
      </div>
  </>;
}
