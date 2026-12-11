import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { CalendarDays, Send } from 'lucide-react';
import type { Exchange, Listing } from './model';
import { today } from './model';
import type { Run } from './store';
import { useAction } from './useAction';
import { ErrorMessage, Modal } from './components/UI';
import { DateFields } from './components/DateFields';

export function DatesModal({ exchange, listing, run, onClose }: { exchange: Exchange; listing: Listing; run: Run; onClose: () => void }) {
  const [start, setStart] = useState(exchange.start);
  const [end, setEnd] = useState(exchange.end);
  const { error, act } = useAction(run);
  function submit(e: FormEvent) { e.preventDefault(); act({ type: 'dates', id: exchange.id, start, end }, 'Dates modifiées. Un récapitulatif a été ajouté à la conversation.', onClose); }
  return <Modal title="Modifier les dates de ma demande" onClose={onClose}><form className="stack" onSubmit={submit}><p>Les nouvelles dates seront communiquées au propriétaire dans la conversation.</p><DateFields listing={listing} start={start} end={end} onStart={setStart} onEnd={setEnd} /><ErrorMessage message={error} /><div className="dialog-actions"><button type="button" className="button secondary" onClick={onClose}>Garder les dates</button><button type="submit" className="button primary">Enregistrer les dates</button></div></form></Modal>;
}
export function CancelModal({ exchange, run, onClose }: { exchange: Exchange; run: Run; onClose: () => void }) {
  const [reason, setReason] = useState('');
  const { error, act } = useAction(run);
  const id = useId();
  function submit(e: FormEvent) { e.preventDefault(); act({ type: 'transition', id: exchange.id, status: 'Annulée', reason }, 'Échange annulé. Le motif a été ajouté à la conversation.', onClose); }
  return <Modal title="Annuler cet échange ?" onClose={onClose}><form className="stack" onSubmit={submit}><p>L’objet redeviendra disponible. Votre collègue retrouvera le motif dans la conversation.</p><label htmlFor={id}>Motif de l’annulation *<textarea id={id} required maxLength={1000} rows={3} value={reason} onChange={e => setReason(e.target.value)} /></label><ErrorMessage message={error} /><div className="dialog-actions"><button data-autofocus type="button" className="button secondary" onClick={onClose}>Garder l’échange</button><button type="submit" className="button danger">Confirmer l’annulation</button></div></form></Modal>;
}
export function MeetingForm({ exchange, listing, run }: { exchange: Exchange; listing: Listing; run: Run }) {
  const [date, setDate] = useState(exchange.meetingDate || (exchange.start >= today() ? exchange.start : today()));
  const [place, setPlace] = useState(exchange.meetingPlace || listing.place);
  const { error, act } = useAction(run);
  const id = useId();
  function submit(e: FormEvent) { e.preventDefault(); act({ type: 'meeting', id: exchange.id, date, place }, 'Remise convenue et ajoutée à la conversation.'); }
  return <details className="meeting-form"><summary><CalendarDays size={16} />{exchange.meetingDate ? 'Modifier le rendez-vous de remise' : 'Convenir de la remise'}</summary><form className="stack" onSubmit={submit}><div className="form-grid"><label htmlFor={`${id}-date`}>Date de remise<input id={`${id}-date`} type="date" min={today()} required value={date} onChange={e => setDate(e.target.value)} /></label><label htmlFor={`${id}-place`}>Lieu de remise<input id={`${id}-place`} required maxLength={200} value={place} onChange={e => setPlace(e.target.value)} /></label></div><ErrorMessage message={error} /><button type="submit" className="button secondary">Confirmer le rendez-vous</button></form></details>;
}
export function MessageForm({ id, run }: { id: string; run: Run }) {
  const [text, setText] = useState('');
  const { error, act } = useAction(run);
  function submit(e: FormEvent) { e.preventDefault(); act({ type: 'message', id, text }, 'Message envoyé.', () => setText('')); }
  return <form className="message-form" onSubmit={submit}><label htmlFor="conversation-message">Votre message<textarea id="conversation-message" maxLength={2000} required rows={2} placeholder="Un mot pour votre collègue…" value={text} onChange={e => setText(e.target.value)} /></label><button type="submit" className="button primary" disabled={!text.trim()}><Send size={16} />Envoyer</button><ErrorMessage message={error} /></form>;
}
