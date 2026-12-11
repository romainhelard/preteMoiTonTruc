import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Database, Listing, ListingInput } from './model';
import type { Run } from './store';
import { useAction } from './useAction';
import { ErrorMessage, Modal } from './components/UI';
import { ListingImageField } from './components/ListingImageField';
import { ListingStepHeader } from './components/ListingSteps';
import { ListingOfferFields, ListingDetailFields } from './components/ListingFields';

export default function ListingForm({ listing, db, run, onClose }: { listing?: Listing; db: Database; run: Run; onClose: () => void }) {
  const [input, setInput] = useState<ListingInput>(listing ?? { title: '', description: '', category: 'Jeux et loisirs', offer: 'Prêt', price: 0, place: 'Accueil', image: '', link: '' });
  const id = useId();
  const [step, setStep] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const { error, act } = useAction(run);
  const locked = !!listing && db.exchanges.some(e => e.listingId === listing.id && e.status === 'En attente');
  function update<K extends keyof ListingInput>(key: K, value: ListingInput[K]) { setInput(current => ({ ...current, [key]: value })); }
  function goTo(next: number) {
    setStep(next);
    requestAnimationFrame(() => { heading.current?.focus(); heading.current?.scrollIntoView?.({ block: 'nearest' }); });
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    form.current?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]').forEach(field => {
      if (field.type !== 'number') field.setCustomValidity(field.value.trim() ? '' : 'Renseignez ce champ.');
    });
    if (imageLoading || !form.current?.reportValidity()) return;
    if (step < 2) { goTo(step + 1); return; }
    act({ type: 'saveListing', id: listing?.id, input }, listing ? 'Annonce modifiée.' : 'Annonce publiée. À vous les échanges !', onClose);
  }
  return <Modal title={listing ? 'Modifier mon annonce' : 'Un truc à partager ?'} onClose={onClose}>
    <form ref={form} noValidate onSubmit={submit} className="listing-wizard stack">
      <ListingStepHeader step={step} headingRef={heading} onBack={goTo} busy={imageLoading} />
      {step === 0 && <ListingOfferFields id={id} input={input} locked={locked} update={update} />}
      {step === 1 && <ListingDetailFields id={id} input={input} locked={locked} update={update} />}
      <fieldset hidden={step !== 2} disabled={step !== 2} className="stack listing-step-fields listing-media-step">
      <legend className="sr-only">Images et liens facultatifs</legend>
      <p className="listing-step-note">Ces ajouts sont facultatifs. Sans image, une illustration sera utilisée pour votre annonce.</p>
      <label htmlFor={`${id}-link`}>Lien (facultatif)<input id={`${id}-link`} name="link" type="url" maxLength={2000} value={input.link} placeholder="https://…" aria-describedby={`${id}-link-help`} autoCapitalize="none" spellCheck={false} onChange={e => update('link', e.target.value)} /></label>
      <p id={`${id}-link-help`} className="hint">Une page web, une fiche de film, une bande-annonce…</p>
      <ListingImageField value={input.image} onChange={value => update('image', value)} busy={imageLoading} onBusyChange={setImageLoading} />
      </fieldset>
      <ErrorMessage message={error} />
      <div className="dialog-actions listing-wizard-actions">
        <button type="button" className="button secondary" disabled={imageLoading} onClick={() => step === 0 ? onClose() : goTo(step - 1)}>{step === 0 ? 'Annuler' : <><ArrowLeft size={16} />Retour</>}</button>
        <button type="submit" className="button primary" disabled={imageLoading}>{step < 2 ? <>Continuer<ArrowRight size={16} /></> : listing ? 'Enregistrer les modifications' : 'Publier une annonce'}</button>
      </div>
    </form>
  </Modal>;
}
