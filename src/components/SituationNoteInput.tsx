import { useState } from 'react';
import type { Situation } from '../types.ts';
import { useDebouncedCallback } from '../hooks/useDebouncedCallback.ts';
import { useStore } from '../store/useStore.ts';
import { AUTOSAVE_MS } from './NotesField.tsx';

interface Props {
  playerId: string;
  situation: Situation;
  initial: string;
}

/** One-line free-text note for a situation; 300ms debounced autosave. */
export default function SituationNoteInput({ playerId, situation, initial }: Props) {
  const setSituationNote = useStore((s) => s.setSituationNote);
  const [value, setValue] = useState(initial);
  const [save, flush] = useDebouncedCallback((text: string) => setSituationNote(playerId, situation, text), AUTOSAVE_MS);
  return (
    <input
      aria-label={`${situation} note`}
      placeholder="Note…"
      value={value}
      onChange={(e) => {
        setValue(e.target.value);
        save(e.target.value);
      }}
      onBlur={flush}
      className="min-h-11 w-full rounded-lg border border-neutral-200 bg-white px-2 text-sm outline-none focus:border-neutral-900"
    />
  );
}
