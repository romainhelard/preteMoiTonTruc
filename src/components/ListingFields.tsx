import { categories, offers } from '../model';
import type { Category, ListingInput, Offer } from '../model';

interface Props {
  id: string;
  input: ListingInput;
  locked: boolean;
  update: <K extends keyof ListingInput>(key: K, value: ListingInput[K]) => void;
}
const offerDescriptions: Record<Offer, string> = {
  'Prêt': 'Partager, puis retrouver son objet',
  'Location': 'Prêter avec un tarif par jour',
  'Vente': 'Céder son objet à un collègue',
  'Don': 'Faire plaisir, tout simplement',
  'Bon plan': 'Partager une bonne découverte',
};
const lockedMessage = 'Le type d’offre et le prix sont figés tant que des demandes sont en attente.';

export function ListingOfferFields({ id, input, locked, update }: Props) {
  return <div className="stack listing-step-fields">
    <label htmlFor={`${id}-category`}>Catégorie<select data-autofocus id={`${id}-category`} name="category" value={input.category} onChange={e => update('category', e.target.value as Category)}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
    <fieldset className="listing-offers" disabled={locked}>
      <legend>Type d’offre</legend>
      <div className="listing-offer-options">{offers.map(offer => <label key={offer} className={`listing-offer-option ${input.offer === offer ? 'selected' : ''}`}>
        <input type="radio" name={`${id}-offer`} value={offer} checked={input.offer === offer} onChange={() => update('offer', offer)} />
        <span><strong>{offer}</strong><small>{offerDescriptions[offer]}</small></span>
      </label>)}</div>
    </fieldset>
    {locked && <p className="hint">{lockedMessage}</p>}
  </div>;
}

export function ListingDetailFields({ id, input, locked, update }: Props) {
  return <div className="stack listing-step-fields">
    <p className="listing-selection">{input.category}<span>{input.offer}</span></p>
    <p className="hint">Les champs marqués d’un * sont obligatoires.</p>
    <label htmlFor={`${id}-title`}>Titre de l’annonce *<input id={`${id}-title`} required maxLength={120} value={input.title} placeholder="Par exemple : une perceuse pour le week-end" onChange={e => update('title', e.target.value)} /></label>
    <label htmlFor={`${id}-description`}>Description {input.offer === 'Bon plan' ? '*' : ''}<textarea id={`${id}-description`} required={input.offer === 'Bon plan'} maxLength={2000} rows={3} value={input.description} placeholder="Ce qu’un collègue doit savoir…" onChange={e => update('description', e.target.value)} /></label>
    {['Location', 'Vente'].includes(input.offer) && <label htmlFor={`${id}-price`}>{input.offer === 'Location' ? 'Tarif journalier (€) *' : 'Prix (€) *'}<input id={`${id}-price`} disabled={locked} type="number" min="0.01" max="1000000" step="0.01" required value={input.price || ''} onChange={e => update('price', e.target.valueAsNumber)} /></label>}
    {locked && <p className="hint">{lockedMessage}</p>}
    {input.offer !== 'Bon plan' && <label htmlFor={`${id}-place`}>Lieu habituel de remise *<input id={`${id}-place`} list={`${id}-places`} required maxLength={200} value={input.place} onChange={e => update('place', e.target.value)} /><datalist id={`${id}-places`}><option>Accueil</option><option>Cafétéria</option><option>Étage 2</option></datalist></label>}
    {input.offer === 'Bon plan' && <p className="listing-step-note">Pas de remise à organiser : partagez les informations utiles, puis ajoutez un lien à l’étape suivante.</p>}
    {['Prêt', 'Don'].includes(input.offer) && <p className="listing-step-note">{input.offer === 'Prêt' ? 'Un prêt gratuit entre collègues. Vous conviendrez ensemble de la durée.' : 'Un objet qui trouve une nouvelle vie, sans contrepartie.'}</p>}
  </div>;
}
