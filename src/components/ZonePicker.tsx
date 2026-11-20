import type { Zone } from '../types.ts';
import { SCREEN_GRID, ZONE_LABEL } from '../lib/zones.ts';

interface Props {
  /** Selected zone(s). */
  selected: readonly Zone[];
  onPick: (z: Zone) => void;
  /** Checkbox behaviour (several zones) instead of radio. */
  multi?: boolean;
}

/** 3×3 tap grid drawn as a goal, CAMERA view (keeper's left on screen right). */
export default function ZonePicker({ selected, onPick, multi = false }: Props) {
  return (
    <div>
      <div
        role={multi ? 'group' : 'radiogroup'}
        aria-label={multi ? 'Zones (camera view)' : 'Zone (camera view)'}
        className="grid grid-cols-3 gap-1 border-x-[10px] border-t-[10px] border-frame bg-white p-1"
        style={{ aspectRatio: '3 / 2' }}
      >
        {SCREEN_GRID.flat().map((z) => {
          const on = selected.includes(z);
          return (
            <button
              key={z}
              type="button"
              role={multi ? 'checkbox' : 'radio'}
              aria-checked={on}
              aria-label={ZONE_LABEL[z]}
              onClick={() => onPick(z)}
              className={`flex min-h-11 items-center justify-center rounded-lg border text-xs font-semibold ${
                on ? 'border-neutral-900 bg-goal' : 'border-neutral-200 bg-neutral-50 active:bg-goal/60'
              }`}
            >
              {multi && on && <span aria-hidden>✓ </span>}
              {ZONE_LABEL[z]}
            </button>
          );
        })}
      </div>
      <div className="h-px bg-frame" />
      <p className="mt-1 text-center text-[11px] text-neutral-400">Camera view · labels are the keeper’s left/right</p>
    </div>
  );
}
