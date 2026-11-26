import { useState } from 'react';
import PageHeader from '../../components/PageHeader.tsx';
import { btnPrimary, card, input, page } from '../../components/ui.ts';
import { useStore } from '../../store/useStore.ts';
import SituationRow from './SituationRow.tsx';

/** Add, rename, reorder and (when unused) delete situations. */
export default function SituationsAdmin() {
  const situations = useStore((s) => s.situations);
  const addSituation = useStore((s) => s.addSituation);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <PageHeader title="Situations" back hideGear />
      <div className={`${page} space-y-4`}>
        <form
          className="space-y-1"
          onSubmit={(e) => {
            e.preventDefault();
            const err = addSituation(name);
            setError(err);
            if (!err) setName('');
          }}
        >
          <div className="flex gap-2">
            <input
              className={input}
              placeholder="New situation, e.g. Penalty throw"
              aria-label="New situation name"
              value={name}
              maxLength={30}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
            />
            <button type="submit" className={btnPrimary} disabled={!name.trim()}>
              Add
            </button>
          </div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        </form>
        <p className="text-xs text-neutral-500">
          Renaming updates every shot and note. A situation can only be deleted when no shot or note uses it. Use the
          arrows to change the order of the buttons and filter chips.
        </p>
        <ul className={`${card} divide-y divide-neutral-100`}>
          {situations.map((s, i) => (
            <SituationRow key={s} name={s} first={i === 0} last={i === situations.length - 1} />
          ))}
        </ul>
      </div>
    </>
  );
}
