import { useState } from 'react';
import { BellRing, CalendarDays, Check, MapPin } from 'lucide-react';
import { busy, dateLabel, dayCount, longLoan, money, overdue, priceLabel, today } from './model';
import type { Database, Exchange, Listing, Status } from './model';
import type { Run } from './store';
import { useAction } from './useAction';
import { Avatar, ErrorMessage, Presence, StatusBadge } from './components/UI';
import { CancelModal, DatesModal, MeetingForm, MessageForm } from './ExchangeForms';

interface Props { db: Database; actor: string; exchange: Exchange; listing: Listing; run: Run; onOpen: () => void }
function ExchangeActions({ db, actor, exchange, listing, run }: Omit<Props, 'onOpen'>) {
  const [modal, setModal] = useState<'cancel' | 'dates' | null>(null);
  const { error, act } = useAction(run);
  const owner = actor === listing.ownerId;
  const waiting = exchange.status === 'En attente';
  const blocked = busy(db, listing.id) || exchange.start < today();
  function transition(status: Status) { act({ type: 'transition', id: exchange.id, status }, `Demande ${status.toLocaleLowerCase('fr')}. La conversation a été mise à jour.`); }
  return <><div className="exchange-actions">
    {owner && waiting && <><button className="button primary" disabled={blocked} onClick={() => transition('Acceptée')}><Check size={16} />Accepter la demande</button><button className="button secondary" onClick={() => transition('Refusée')}>Refuser</button></>}
    {!owner && waiting && <><button className="button secondary" onClick={() => setModal('dates')}>Modifier les dates</button><button className="button danger-quiet" onClick={() => transition('Annulée')}>Annuler la demande</button></>}
    {owner && exchange.status === 'Acceptée' && <button className="button primary" onClick={() => transition(longLoan(listing.offer) ? 'En cours' : 'Terminée')}>Confirmer la remise</button>}
    {exchange.status === 'Acceptée' && <button className="button danger-quiet" onClick={() => setModal('cancel')}>Annuler l’échange</button>}
    {owner && exchange.status === 'En cours' && <><button className="button primary" onClick={() => transition('Terminée')}>Confirmer le retour</button><button className="button secondary" onClick={() => act({ type: 'remind', id: exchange.id }, 'Rappel ajouté à la conversation.')}><BellRing size={16} />Rappeler le retour</button></>}
  </div>{owner && waiting && blocked && <p className="hint">{busy(db, listing.id) ? 'L’objet est déjà engagé. Cette demande reste en attente jusqu’à sa disponibilité.' : 'La date souhaitée est dépassée. Le demandeur doit actualiser les dates avant acceptation.'}</p>}<ErrorMessage message={error} />
    {modal === 'cancel' && <CancelModal exchange={exchange} run={run} onClose={() => setModal(null)} />}
    {modal === 'dates' && <DatesModal exchange={exchange} listing={listing} run={run} onClose={() => setModal(null)} />}
  </>;
}
export default function ExchangeDetail({ db, actor, exchange, listing, run, onOpen }: Props) {
  const owner = db.profiles.find(p => p.id === listing.ownerId)!;
  const borrower = db.profiles.find(p => p.id === exchange.borrowerId)!;
  const other = actor === owner.id ? borrower : owner;
  const late = overdue(exchange);
  const messages = [...exchange.messages].sort((a, b) => a.at.localeCompare(b.at));
  return <section className="exchange-detail"><div className="exchange-heading"><div><button className="text-button exchange-title" onClick={onOpen}>{listing.title}</button><p>{actor === owner.id ? 'Demande de' : 'Proposé par'} {other.name}</p></div><StatusBadge status={exchange.status} /></div>
    <div className="exchange-info"><p><CalendarDays size={17} />{longLoan(listing.offer) ? `${dateLabel(exchange.start)} → ${dateLabel(exchange.end)}` : `Remise souhaitée : ${dateLabel(exchange.start)}`}</p><p><MapPin size={17} />{exchange.meetingDate ? `Rendez-vous : ${dateLabel(exchange.meetingDate)}, ${exchange.meetingPlace}` : `Lieu habituel : ${listing.place}`}</p><p>{listing.offer} · {priceLabel(listing)}{listing.offer === 'Location' && ` · Estimation : ${money(dayCount(exchange.start, exchange.end) * listing.price)} (${dayCount(exchange.start, exchange.end)} jours, dates incluses)`}</p></div>
    {late && <p className="late-alert"><BellRing size={18} /><strong>Retour en retard depuis le {dateLabel(exchange.end)}</strong></p>}
    {exchange.status === 'En cours' && !late && <p className="return-info">Retour prévu le {dateLabel(exchange.end)}.</p>}
    <ExchangeActions db={db} actor={actor} exchange={exchange} listing={listing} run={run} />
    {exchange.status === 'Acceptée' && <MeetingForm key={exchange.id} exchange={exchange} listing={listing} run={run} />}
    <div className="conversation-heading"><h2>La conversation</h2><span>Visible uniquement par vous deux</span></div>
    <ol className="messages" aria-label="Messages de la conversation">{messages.map(m => {
      const author = db.profiles.find(p => p.id === m.authorId)!;
      return <li key={m.id} className={m.system ? 'system-message' : `message ${m.authorId === actor ? 'mine' : ''}`}>
        {m.system ? <><span className="system-label">Mise à jour de l’échange · {author.name}</span><p>{m.text}</p></> : <><div className="message-author"><Avatar profile={author} small /><strong>{author.name}</strong></div><p>{m.text}</p></>}
        <time dateTime={m.at}>{new Date(m.at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time>
      </li>;
    })}</ol>
    <MessageForm key={exchange.id} id={exchange.id} run={run} />
    <details className="presence-details"><summary>Voir nos présences au bureau</summary><Presence owner={owner} borrower={borrower} /></details>
  </section>;
}
