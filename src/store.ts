import { useEffect, useState } from 'react';
import { execute } from './model';
import type { Command, Database } from './model';
import { createSeed } from './seed';

const KEY = 'prete-moi-ton-truc:v1';
interface Snapshot { db: Database; actor: string }
function initial(): Snapshot & { error: string } {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Snapshot;
      if (saved.db?.version !== 1 || !Array.isArray(saved.db.profiles) || !Array.isArray(saved.db.listings) || !Array.isArray(saved.db.exchanges) || !saved.db.profiles.some(p => p.id === saved.actor)) throw new Error('Données invalides');
      return { ...saved, error: '' };
    }
    const snapshot = { db: createSeed(), actor: 'alice' };
    localStorage.setItem(KEY, JSON.stringify(snapshot));
    return { ...snapshot, error: '' };
  } catch {
    return { db: createSeed(), actor: 'alice', error: 'Le stockage local est inaccessible ou contient des données invalides. Réinitialisez la démonstration ; vérifiez que le navigateur autorise le stockage.' };
  }
}
export function useStore() {
  const [snapshot, setSnapshot] = useState(initial);
  const [notice, setNotice] = useState({ message: '' });
  useEffect(() => {
    if (!notice.message) return;
    const timer = window.setTimeout(() => setNotice({ message: '' }), 10_000);
    return () => window.clearTimeout(timer);
  }, [notice]);
  function persist(next: Snapshot, message: string) {
    try { localStorage.setItem(KEY, JSON.stringify(next)); }
    catch { throw new Error('Enregistrement impossible. Libérez de l’espace ou autorisez le stockage dans ce navigateur.'); }
    setSnapshot({ ...next, error: '' });
    setNotice({ message });
  }
  function run(command: Command, message = 'Modification enregistrée.') {
    persist({ db: execute(snapshot.db, snapshot.actor, command), actor: snapshot.actor }, message);
  }
  function switchProfile(actor: string) {
    if (!snapshot.db.profiles.some(p => p.id === actor)) return;
    try { persist({ db: snapshot.db, actor }, 'Profil de démonstration changé.'); }
    catch (error) { setSnapshot({ ...snapshot, error: (error as Error).message }); }
  }
  function reset() { persist({ db: createSeed(), actor: 'alice' }, 'Les données de démonstration ont été réinitialisées.'); }
  return { ...snapshot, run, switchProfile, reset, notice: notice.message, dismiss: () => setNotice({ message: '' }) };
}
export type Run = (command: Command, message?: string) => void;
