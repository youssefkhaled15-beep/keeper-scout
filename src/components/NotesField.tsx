import { useState } from 'react';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback.ts';
import { useStore } from '../store/useStore.ts';

export const AUTOSAVE_MS = 300;

/** Player notes with 300ms debounced autosave. No save button. */
interface Props {
  playerId: string;
  initial: string;
  label?: string;
  rows?: number;
}

export default function NotesField({ playerId, initial, label = 'Notes', rows = 4 }: Props) {
  const updatePlayer = useStore((s) => s.updatePlayer);
  const [value, setValue] = useState(initial);
  const [status, setStatus] = useState<'idle' | 'typing' | 'saved'>('idle');

  const [save, flush] = useDebouncedCallback((text: string) => {
    updatePlayer(playerId, { notes: text.trim() === '' ? undefined : text });
    setStatus('saved');
  }, AUTOSAVE_MS);

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <label htmlFor={`player-notes-${playerId}`} className="text-sm font-semibold">{label}</label>
        <span className="text-xs text-neutral-400" aria-live="polite">
          {status === 'typing' ? 'Saving…' : status === 'saved' ? 'Saved ✓' : ''}
        </span>
      </div>
      <textarea
        id={`player-notes-${playerId}`}
        rows={rows}
        value={value}
        placeholder="e.g. Fastbreak: likes top corners. 7m: waits for keeper to move."
        onChange={(e) => {
          setValue(e.target.value);
          setStatus('typing');
          save(e.target.value);
        }}
        onBlur={flush}
        className="w-full rounded-xl border border-neutral-300 bg-white p-3 text-base outline-none focus:border-neutral-900"
      />
    </div>
  );
}
