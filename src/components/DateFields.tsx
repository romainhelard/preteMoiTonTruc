import { useId } from 'react';
import { dateLabel, dayCount, longLoan, money, today } from '../model';
import type { Listing } from '../model';

export function DateFields({ listing, start, end, onStart, onEnd }: { listing: Listing; start: string; end: string; onStart: (value: string) => void; onEnd: (value: string) => void }) {
  const id = useId();
  const loan = longLoan(listing.offer);
  return <>
    <div className="form-grid">
      <label htmlFor={`${id}-start`}>{loan ? 'Date de début' : 'Date de remise souhaitée'}<input data-autofocus id={`${id}-start`} type="date" required min={today()} value={start} onChange={event => onStart(event.target.value)} /></label>
      {loan && <label htmlFor={`${id}-end`}>Retour prévu<input id={`${id}-end`} type="date" required min={start > today() ? start : today()} value={end} onChange={event => onEnd(event.target.value)} /></label>}
    </div>
    {listing.offer === 'Location' && start && end && end >= start && <p className="estimate">{dayCount(start, end)} jour(s), dates incluses : <strong>{money(dayCount(start, end) * listing.price)}</strong><small>Estimation du {dateLabel(start)} au {dateLabel(end)}. Paiement et caution directement entre collègues.</small></p>}
  </>;
}
