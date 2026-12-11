import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Check, ChevronDown, Grid2X2, HeartHandshake, Plus, UserRound, X } from 'lucide-react';
import { useStore } from './store';
import { Avatar, ErrorMessage } from './components/UI';
import Catalog from './Catalog';
import ListingDetail from './ListingDetail';
import ListingForm from './ListingForm';
import Exchanges from './Exchanges';
import Profile from './Profile';

type Page = 'catalog' | 'detail' | 'exchanges' | 'profile';
export default function App() {
  const store = useStore();
  const [page, setPage] = useState<Page>('catalog');
  const [listingId, setListingId] = useState('');
  const [form, setForm] = useState<'new' | 'edit' | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const me = store.db.profiles.find(p => p.id === store.actor)!;
  const listing = store.db.listings.find(l => l.id === listingId);
  const receivedCount = store.db.exchanges.filter(e => e.status === 'En attente' && store.db.listings.find(l => l.id === e.listingId)?.ownerId === store.actor).length;
  function navigate(next: Page) { setPage(next); setForm(null); window.scrollTo({ top: 0 }); }
  function open(id: string) { setListingId(id); navigate('detail'); }
  useEffect(() => {
    const titles = { catalog: 'Catalogue', detail: listing?.title || 'Annonce', exchanges: 'Mes échanges', profile: 'Mon profil' };
    document.title = `${titles[page]} | Prête-moi ton truc`;
    mainRef.current?.querySelector<HTMLElement>('#content')?.focus({ preventScroll: true });
  }, [page, listing?.title]);
  return <><a className="skip-link" href="#content">Aller au contenu</a><div className="demo-banner">Un bureau, plein de ressources. <span>Bienvenue dans votre espace de partage entre collègues.</span><span className="demo-pill">Démonstration</span></div>
    <header className="site-header"><div className="header-inner"><button className="brand" onClick={() => navigate('catalog')} aria-label="Prête-moi ton truc, accueil"><span className="brand-icon"><HeartHandshake size={26} strokeWidth={1.7} /></span><span>Prête-moi<br /><strong>ton truc.</strong></span></button>
      <nav className="main-nav" aria-label="Navigation principale"><button className={page === 'catalog' || page === 'detail' ? 'active' : ''} aria-current={page === 'catalog' || page === 'detail' ? 'page' : undefined} onClick={() => navigate('catalog')}><Grid2X2 size={17} />Catalogue</button><button className={page === 'exchanges' ? 'active' : ''} aria-current={page === 'exchanges' ? 'page' : undefined} onClick={() => navigate('exchanges')}><ArrowLeftRight size={18} />Mes échanges{receivedCount > 0 && <span className="nav-count" aria-label={`${receivedCount} demandes en attente`}>{receivedCount}</span>}</button><button className={page === 'profile' ? 'active' : ''} aria-current={page === 'profile' ? 'page' : undefined} onClick={() => navigate('profile')}><UserRound size={17} />Mon profil</button></nav>
      <div className="profile-switch"><Avatar profile={me} small /><div><label htmlFor="demo-profile">Profil de démonstration</label><div className="profile-select"><select id="demo-profile" name="profile" value={store.actor} onChange={e => { store.switchProfile(e.target.value); setForm(null); }}>{store.db.profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><ChevronDown size={14} /></div></div></div>
    </div></header>
    <main ref={mainRef} className={`main-content page-${page}`}><ErrorMessage message={store.error} />
      {page === 'catalog' && <Catalog db={store.db} actor={store.actor} onOpen={open} onPublish={() => setForm('new')} />}
      {page === 'detail' && listing && <ListingDetail key={`${listing.id}-${store.actor}`} db={store.db} actor={store.actor} listing={listing} run={store.run} onBack={() => navigate('catalog')} onEdit={() => setForm('edit')} onExchanges={() => navigate('exchanges')} />}
      {page === 'exchanges' && <Exchanges key={store.actor} db={store.db} actor={store.actor} run={store.run} onOpen={open} />}
      {page === 'profile' && <Profile key={store.actor} profile={me} run={store.run} onReset={() => { store.reset(); navigate('catalog'); }} />}
      {page !== 'catalog' && <button className="floating-publish button primary" onClick={() => setForm('new')}><Plus size={18} />Publier une annonce</button>}
    </main>
    <footer className="site-footer"><span className="footer-brand"><HeartHandshake size={19} />Prête-moi ton truc.</span><span>Les objets circulent. Les liens se créent.</span><small>Données conservées dans ce navigateur.</small></footer>
    <div className="notice-region" role="status" aria-live="polite">{store.notice && <div className="toast"><Check size={19} /><span>{store.notice}</span><button aria-label="Masquer la confirmation" onClick={store.dismiss}><X size={16} /></button></div>}</div>
    {form && <ListingForm key={`${form}-${store.actor}`} listing={form === 'edit' ? listing : undefined} db={store.db} run={store.run} onClose={() => setForm(null)} />}
  </>;
}
