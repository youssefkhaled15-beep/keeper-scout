import { useMemo, useState } from 'react';
import type { Player, Shot, Situation } from '../types.ts';
import { useStore } from '../store/useStore.ts';
import { situationOutcomes } from '../lib/stats.ts';
import SituationNoteInput from './SituationNoteInput.tsx';

/** Goals / saves per situation with a free-text note per row (Match Prep). */
export default function SituationTable({ player, shots }: { player: Player; shots: readonly Shot[] }) {
  const situations = useStore((s) => s.situations);
  const [added, setAdded] = useState<Situation[]>([]);
  const include = useMemo(
    () => new Set<Situation>([...Object.keys(player.situationNotes ?? {}), ...added]),
    [player.situationNotes, added],
  );
  const rows = situationOutcomes(situations, shots, include);
  const shown = new Set(rows.map((r) => r.situation));
  const remaining = situations.filter((s) => !shown.has(s));

  return (
    <div className="space-y-2">
      {rows.length > 0 && (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-neutral-500">
              <th className="py-1 font-medium">Situation</th>
              <th className="w-12 py-1 text-center font-medium">Goals</th>
              <th className="w-12 py-1 text-center font-medium">Saves</th>
              <th className="py-1 pl-2 font-medium">Note</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.situation} className="border-t border-neutral-100">
                <td className="py-1 pr-1 font-medium whitespace-nowrap">{r.situation}</td>
                <td className="text-center tabular-nums">{r.goals}</td>
                <td className="text-center tabular-nums">{r.saves}</td>
                <td className="py-1 pl-2">
                  <SituationNoteInput
                    playerId={player.id}
                    situation={r.situation}
                    initial={player.situationNotes?.[r.situation] ?? ''}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {remaining.length > 0 && (
        <select
          aria-label="Add a note for another situation"
          value=""
          onChange={(e) => {
            const s = situations.find((x) => x === e.target.value);
            if (s) setAdded((a) => [...a, s]);
          }}
          className="min-h-11 rounded-lg border border-dashed border-neutral-300 bg-white px-2 text-sm text-neutral-600"
        >
          <option value="">+ Note for another situation…</option>
          {remaining.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      )}
    </div>
  );
}
