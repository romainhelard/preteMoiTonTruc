import { useState } from 'react';
import type { Command } from './model';
import type { Run } from './store';

export function useAction(run: Run) {
  const [error, setError] = useState('');
  function act(command: Command, message: string, done?: () => void) {
    try { run(command, message); setError(''); done?.(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'L’action n’a pas pu être enregistrée. Réessayez.'); }
  }
  return { error, act };
}
