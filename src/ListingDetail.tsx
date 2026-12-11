import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, MapPin, Pencil, MessageCircle, ExternalLink } from 'lucide-react';
import { busy, priceLabel, today } from './model';
import type { Database, Listing } from './model';
import type { Run } from './store';
import { useAction } from './useAction';
import { Avatar, ErrorMessage, Modal, Presence } from './components/UI';
import { ItemArt } from './components/ItemArt';
import { DateFields } from './components/DateFields';

interface Props { db: Database; actor: string; listing: Listing; run: Run; onBack: () => void; onEdit: () => void; onExchanges: () => void }
function RequestForm({ listing, run, onExchanges }: Pick<Props, 'listing' | 'run' | 'onExchanges'>) {
  const [start, setStart] = useState(today(1));
  const [end, setEnd] = useState(today(3));
  const [message, setMessage] = useState('');
  const { error, act } = useAction(run);
  function submit(event: FormEvent) { event.preventDefault(); act({ type: 'request', listingId: listing.id, start, end, message }, 'Demande envoyée au propriétaire.', onExchanges); }
  return <form className="stack" onSubmit={submit}><h2>Ça vous intéresse ?</h2><p className="muted">Envoyez une demande, puis convenez de la remise avec votre collègue.</p>
    <DateFields listing={listing} start={start} end={end} onStart={setStart} onEnd={setEnd} />
    <label htmlFor="request-message">Un petit mot (facultatif)<textarea id="request-message" maxLength={2000} rows={3} value={message} onChange={e => setMessage(e.target.value)} placeholder="Bonjour ! Est-ce que je peux…" /></label>
    <ErrorMessage message={error} /><button type="submit" className="button primary"><MessageCircle size={17} />Envoyer ma demande</button>
  </form>;
}
export default function ListingDetail({ db, actor, listing, run, onBack, onEdit, onExchanges }: Props) {
  const [confirm, setConfirm] = useState(false);
  const { error, act } = useAction(run);
  const owner = db.profiles.find(p => p.id === listing.ownerId)!;
  const me = db.profiles.find(p => p.id === actor)!;
  const own = owner.id === actor;
  const unavailable = busy(db, listing.id) || listing.closed || listing.withdrawn;
  const requested = db.exchanges.some(e => e.listingId === listing.id && e.borrowerId === actor && ['En attente', 'Acceptée', 'En cours'].includes(e.status));
  return <><button className="back-button" onClick={onBack}><ArrowLeft size={17} />Retour au catalogue</button><div className="detail-layout"><section className="detail-main"><ItemArt listing={listing} /><div className="detail-heading"><span className="badge">{listing.offer}</span><span className="muted">{listing.category}</span></div><h1 id="content" tabIndex={-1}>{listing.title}</h1><p className="detail-price">{priceLabel(listing)}</p><p className="description">{listing.description || 'Contactez le propriétaire pour en savoir plus sur cet objet.'}</p>
    {listing.offer !== 'Bon plan' && <p className="location"><MapPin size={18} />Remise habituelle : {listing.place}</p>}
    {listing.link && <a className="button secondary" href={listing.link} target="_blank" rel="noopener noreferrer">{listing.offer === 'Bon plan' ? 'Découvrir le bon plan' : 'Consulter le lien externe'} <ExternalLink size={16} /></a>}
    <div className="owner-block"><Avatar profile={owner} /><div><strong>Proposé par {owner.name}</strong><p>{owner.department} · {owner.site}</p></div></div>
    {own && <div className="actions"><button className="button secondary" disabled={unavailable} onClick={onEdit}><Pencil size={16} />Modifier l’annonce</button><button className="button danger-quiet" disabled={busy(db, listing.id) || listing.closed || listing.withdrawn} onClick={() => setConfirm(true)}>Retirer l’annonce</button></div>}
  </section><aside className="detail-sidebar">{own ? <div className="panel"><h2>C’est votre annonce</h2><p>Retrouvez les demandes de vos collègues et organisez vos remises dans « Mes échanges ».</p><button className="button primary" onClick={onExchanges}>Voir mes échanges</button></div> : listing.offer === 'Bon plan' ? <div className="panel"><h2>Un bon plan, ça se partage.</h2><p>Profitez de cette découverte. Les bons plans ne font pas l’objet de réservation.</p></div> : requested ? <div className="panel"><h2>Votre demande est bien là</h2><p>Continuez la conversation et suivez votre échange.</p><button className="button primary" onClick={onExchanges}>Retrouver ma demande</button></div> : unavailable ? <div className="panel"><h2>{listing.closed || listing.withdrawn ? 'Cette annonce n’est plus disponible' : 'Cet objet est déjà en échange'}</h2><p>{listing.closed || listing.withdrawn ? 'D’autres trouvailles vous attendent dans le catalogue.' : 'Revenez après son retour pour envoyer une demande.'}</p></div> : <div className="panel"><RequestForm listing={listing} run={run} onExchanges={onExchanges} /></div>}
    {!own && listing.offer !== 'Bon plan' && <Presence owner={owner} borrower={me} />}
    {listing.offer === 'Location' || listing.offer === 'Vente' ? <p className="hint">Paiement et éventuelle caution à organiser directement entre collègues.</p> : null}
  </aside></div>
  {confirm && <Modal title="Retirer cette annonce ?" onClose={() => setConfirm(false)}><p>Elle ne sera plus visible dans le catalogue. Les demandes en attente seront refusées avec un message explicatif.</p><ErrorMessage message={error} /><div className="dialog-actions"><button data-autofocus className="button secondary" onClick={() => setConfirm(false)}>Garder l’annonce</button><button className="button danger" onClick={() => act({ type: 'withdraw', id: listing.id }, 'Annonce retirée.', () => { setConfirm(false); onBack(); })}>Retirer l’annonce</button></div></Modal>}
  </>;
}
