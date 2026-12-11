import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { X, MapPin, Building2 } from 'lucide-react';
import type { Profile, Status } from '../model';
import { weekdays } from '../model';

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.querySelector('[data-autofocus]')?.setAttribute('autofocus', '');
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);
  return <dialog ref={ref} aria-labelledby={titleId} onClose={() => { if (!ref.current?.open) onClose(); }}>
    <div className="dialog-heading"><h1 id={titleId}>{title}</h1><button className="icon-button" type="button" aria-label="Fermer la fenêtre" onClick={() => ref.current?.close()}><X size={20} /></button></div>
    {children}
  </dialog>;
}
export function Avatar({ profile, small = false }: { profile: Profile; small?: boolean }) {
  return <span aria-hidden="true" className={`avatar ${profile.color} ${small ? 'small' : ''}`}>{profile.name.split(' ').map(word => word[0]).slice(0, 2).join('')}</span>;
}
export function StatusBadge({ status }: { status: Status }) {
  return <span className={`badge status-${status.replaceAll(' ', '-').toLowerCase()}`}>{status}</span>;
}
export function ErrorMessage({ message }: { message: string }) {
  return message ? <p className="error" role="alert">{message}</p> : null;
}
export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return <div className="empty"><span aria-hidden="true">☀</span><h2>{title}</h2><p>{children}</p></div>;
}
export function Presence({ owner, borrower }: { owner: Profile; borrower: Profile }) {
  const same = owner.site.trim().toLocaleLowerCase('fr') === borrower.site.trim().toLocaleLowerCase('fr');
  const common = same ? owner.days.filter(d => borrower.days.includes(d)) : [];
  return <div className="presence"><h3>On se croise au bureau ?</h3>
    <p><MapPin size={15} /> {owner.name} : {owner.site}</p><p><Building2 size={15} /> {owner.department}</p>
    <p>Présence : {owner.days.length ? owner.days.map(d => weekdays[d]).join(', ') : 'aucun jour habituel'}.</p>
    <p>Vous : {borrower.site} · {borrower.department}<br />Présence : {borrower.days.length ? borrower.days.map(d => weekdays[d]).join(', ') : 'aucun jour habituel'}.</p>
    <strong>{common.length ? `Vos jours en commun : ${common.map(d => weekdays[d].toLowerCase()).join(', ')}.` : same ? 'Pas de jour habituel en commun : convenez d’un créneau.' : 'Vous travaillez sur des sites différents : pensez au lieu de remise.'}</strong>
    <small>Autres jours ouvrés : télétravail. Présences indicatives, sans blocage de la demande.</small>
  </div>;
}
