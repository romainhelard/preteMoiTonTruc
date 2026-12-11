import { useState } from 'react';
import { ArrowUpRight, Search, SlidersHorizontal, MapPin, Plus, BookOpen, Gamepad2, Sprout, Armchair, Ticket, LayoutGrid } from 'lucide-react';
import { busy, categories, offers, priceLabel } from './model';
import type { Database, Listing } from './model';
import { Avatar, Empty } from './components/UI';
import { ItemArt } from './components/ItemArt';

const icons = [Gamepad2, BookOpen, Sprout, Armchair, Ticket];
interface Props { db: Database; actor: string; onOpen: (id: string) => void; onPublish: () => void }
function ListingCard({ listing, db, onOpen }: { listing: Listing; db: Database; onOpen: (id: string) => void }) {
  const owner = db.profiles.find(p => p.id === listing.ownerId)!;
  const unavailable = busy(db, listing.id);
  const availability = listing.withdrawn ? 'Retirée' : listing.closed ? 'Terminée' : unavailable ? 'En échange' : 'Disponible';
  return <article className="listing-card">
    <button className="card-link" onClick={() => onOpen(listing.id)} aria-label={`Voir l’annonce : ${listing.title}`}>
      <div className="card-visual"><ItemArt listing={listing} /><span className={`offer-tag offer-${offers.indexOf(listing.offer)}`}>{listing.offer === 'Prêt' ? 'À prêter' : listing.offer === 'Don' ? 'À donner' : listing.offer === 'Vente' ? 'À vendre' : listing.offer}</span><span className="card-open" aria-hidden="true"><ArrowUpRight size={18} /></span></div>
      <div className="card-content"><span className="card-category">{listing.category}</span><h3>{listing.title}</h3><div className="card-price"><strong>{priceLabel(listing)}</strong><span className={unavailable || listing.closed || listing.withdrawn ? 'availability unavailable' : 'availability'}>{availability}</span></div></div>
    </button>
    <div className="card-owner"><Avatar profile={owner} small /><span>{owner.name}<small><MapPin size={11} /> {owner.site.split(' · ')[0]}</small></span></div>
  </article>;
}
export default function Catalog({ db, actor, onOpen, onPublish }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [offer, setOffer] = useState('');
  const [mine, setMine] = useState(false);
  const [available, setAvailable] = useState(false);
  const results = db.listings.filter(l => (mine ? l.ownerId === actor : !l.closed && !l.withdrawn) && l.title.toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr').trim()) && (!category || l.category === category) && (!offer || l.offer === offer) && (!available || (!busy(db, l.id) && !l.closed && !l.withdrawn)));
  function clear() { setQuery(''); setCategory(''); setOffer(''); setMine(false); setAvailable(false); }
  return <>
    <section className="hero"><div className="hero-copy"><span className="community-label"><span /> Entre collègues, tout simplement.</span><h1 id="content" tabIndex={-1}>Moins d’achats.<br />Plus de partage.</h1><p>Un jeu pour ce soir, un outil pour le week-end ?<br />Les bonnes trouvailles sont juste à côté de vous.</p><button className="button primary" onClick={onPublish}><Plus size={18} /> Publier une annonce</button></div>
      <div className="hero-art" aria-hidden="true"><span className="art-note note-top">Ça peut toujours servir !</span><div className="hero-book"><span>Les belles<br />choses<br />se partagent.</span><Sprout size={48} strokeWidth={1.2} /></div><div className="hero-pot"><span /><i /><b /></div><div className="hero-sticker"><span>Emprunter.<br />Partager.<br />Recommencer.</span></div><span className="art-note note-bottom">Une seconde vie, entre nous.</span><svg className="hero-spark" viewBox="0 0 70 70"><path d="m35 0 6 25 23-10-17 20 23 10-28-1-7 26-6-26L3 52l20-19L0 23l29 4Z" fill="#d5a649" /></svg></div>
    </section>
    <section className="catalog-section"><div className="section-heading"><div><h2>Le coin des trouvailles</h2><p>Ce qui dort chez l’un fait le bonheur de l’autre.</p></div><span className="count-label">{db.listings.filter(l => !l.closed && !l.withdrawn).length} annonces à découvrir</span></div>
      <div className="search-row">
        <label className="search-field" htmlFor="search"><span>Rechercher par titre</span><span className="search-control"><Search size={20} aria-hidden="true" /><input id="search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Un jeu, un livre, un outil…" /></span></label>
        <label className="search-field" htmlFor="offer-filter"><span>Type d’offre</span><span className="offer-filter"><SlidersHorizontal size={17} aria-hidden="true" /><select id="offer-filter" name="offer" value={offer} onChange={e => setOffer(e.target.value)}><option value="">Tous les types d’offre</option>{offers.map(o => <option key={o}>{o}</option>)}</select></span></label>
      </div>
      <div className="categories" aria-label="Filtrer par catégorie"><button className={!category ? 'selected' : ''} aria-pressed={!category} onClick={() => setCategory('')}><LayoutGrid size={16} /> Tout voir</button>{categories.map((c, i) => { const Icon = icons[i]; return <button key={c} className={category === c ? 'selected' : ''} aria-pressed={category === c} onClick={() => setCategory(c)}><Icon size={16} />{c}</button>; })}</div>
      <div className="result-toolbar"><span aria-live="polite">{results.length} annonce{results.length !== 1 ? 's' : ''}{category ? ` · ${category}` : ''}</span><div><label className="checkbox"><input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} />Disponibles uniquement</label><label className="checkbox"><input type="checkbox" checked={mine} onChange={e => setMine(e.target.checked)} />Mes annonces</label></div></div>
      {results.length ? <div className="listing-grid">{results.map(l => <ListingCard key={l.id} listing={l} db={db} onOpen={onOpen} />)}</div> : <Empty title="Pas encore de trouvaille ici">Essayez un autre mot ou <button className="text-button" onClick={clear}>effacez les filtres</button>. Vous pouvez aussi publier une annonce.</Empty>}
    </section>
    <aside className="sharing-note"><span aria-hidden="true">↔</span><div><strong>La meilleure ressource, ce sont vos collègues.</strong><p>Un objet prêté, c’est un achat évité et une bonne occasion de se croiser.</p></div></aside>
  </>;
}
