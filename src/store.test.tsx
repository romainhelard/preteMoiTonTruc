// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useStore } from './store';
import { useAction } from './useAction';
import { createSeed } from './seed';

const key = 'prete-moi-ton-truc:v1';

describe('persistance locale', () => {
  it('initialise, enregistre, recharge et réinitialise les données', () => {
    const { result, unmount } = renderHook(useStore);
    expect(result.current.actor).toBe('alice');
    expect(JSON.parse(localStorage.getItem(key)!).db.listings).toHaveLength(10);
    act(() => result.current.run({ type: 'profile', name: 'Alice modifiée', site: 'Lyon', department: 'Produit', days: [4, 1, 1] }));
    expect(result.current.db.profiles[0].days).toEqual([1, 4]);
    expect(result.current.notice).toBe('Modification enregistrée.');
    act(() => result.current.dismiss());
    expect(result.current.notice).toBe('');
    act(() => result.current.switchProfile('thomas'));
    act(() => result.current.switchProfile('inconnu'));
    expect(result.current.actor).toBe('thomas');
    unmount();
    const reloaded = renderHook(useStore).result;
    expect(reloaded.current.actor).toBe('thomas');
    expect(reloaded.current.db.profiles[0].name).toBe('Alice modifiée');
    act(() => reloaded.current.reset());
    expect(reloaded.current.actor).toBe('alice');
    expect(reloaded.current.db.profiles[0].name).toBe('Alice Martin');
  });

  it.each([
    'json invalide', {}, { db: {} },
    { db: { version: 1, profiles: null } },
    { db: { version: 1, profiles: [], listings: null } },
    { db: { version: 1, profiles: [], listings: [], exchanges: null } },
    { db: createSeed(), actor: 'inconnu' },
  ])('récupère des données corrompues sans bloquer le démarrage : %j', saved => {
    localStorage.setItem(key, typeof saved === 'string' ? saved : JSON.stringify(saved));
    const { result } = renderHook(useStore);
    expect(result.current.db.listings).toHaveLength(10);
    expect(result.current.error).toContain('données invalides');
    act(() => result.current.reset());
    expect(result.current.error).toBe('');
  });

  it('signale un stockage inaccessible et ne perd pas les changements en mémoire', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Refus'); });
    const { result } = renderHook(useStore);
    expect(result.current.error).toContain('stockage local');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Quota'); });
    act(() => result.current.switchProfile('thomas'));
    expect(result.current.actor).toBe('alice');
    expect(result.current.error).toContain('Enregistrement impossible');
    expect(() => act(() => result.current.reset())).toThrow('Enregistrement impossible');
  });

  it('récupère aussi une erreur au premier enregistrement', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Quota'); });
    const { result } = renderHook(useStore);
    expect(result.current.error).toContain('stockage local');
  });
});

describe('notifications temporaires', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('conserve la notification pendant dix secondes puis la masque', () => {
    vi.useFakeTimers();
    const { result } = renderHook(useStore);
    act(() => result.current.switchProfile('thomas'));
    act(() => vi.advanceTimersByTime(9_999));
    expect(result.current.notice).toBe('Profil de démonstration changé.');
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.notice).toBe('');
  });

  it.each(['Profil de démonstration changé.', 'Nouvelle notification'])('redémarre le délai pour chaque nouveau message : %s', message => {
    vi.useFakeTimers();
    const { result } = renderHook(useStore);
    act(() => result.current.switchProfile('thomas'));
    act(() => vi.advanceTimersByTime(9_000));
    act(() => result.current.run({ type: 'profile', name: 'Thomas', site: 'Lyon', department: 'Produit', days: [1] }, message));
    act(() => vi.advanceTimersByTime(1_000));
    expect(result.current.notice).toBe(message);
    act(() => vi.advanceTimersByTime(8_999));
    expect(result.current.notice).toBe(message);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.notice).toBe('');
  });

  it('annule le minuteur lors d’une fermeture manuelle ou du démontage', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { result, unmount } = renderHook(useStore);
    const schedule = vi.spyOn(window, 'setTimeout');
    const cancel = vi.spyOn(window, 'clearTimeout');
    act(() => result.current.switchProfile('thomas'));
    const firstTimer = schedule.mock.results[schedule.mock.calls.findIndex(([, delay]) => delay === 10_000)].value;
    act(() => result.current.dismiss());
    expect(result.current.notice).toBe('');
    expect(cancel).toHaveBeenCalledWith(firstTimer);
    schedule.mockClear();
    cancel.mockClear();
    act(() => result.current.switchProfile('alice'));
    const secondTimer = schedule.mock.results[schedule.mock.calls.findIndex(([, delay]) => delay === 10_000)].value;
    unmount();
    expect(cancel).toHaveBeenCalledWith(secondTimer);
  });
});

describe('retour des actions', () => {
  it('affiche les erreurs puis les efface après une réussite et appelle le callback', () => {
    const run = vi.fn().mockImplementationOnce(() => { throw new Error('Objet indisponible'); })
      .mockImplementationOnce(() => { throw 'Erreur inconnue'; });
    const done = vi.fn();
    const { result } = renderHook(() => useAction(run));
    const command = { type: 'withdraw' as const, id: 'guitar' };
    act(() => result.current.act(command, 'Retirée', done));
    expect(result.current.error).toBe('Objet indisponible');
    expect(done).not.toHaveBeenCalled();
    act(() => result.current.act(command, 'Retirée'));
    expect(result.current.error).toContain('Réessayez');
    act(() => result.current.act(command, 'Retirée', done));
    expect(result.current.error).toBe('');
    expect(done).toHaveBeenCalledOnce();
  });
});
