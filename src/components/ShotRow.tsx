import { useRef, useState, type PointerEvent } from 'react';
import type { Match, Shot } from '../types.ts';
import { formatShortDate } from '../lib/date.ts';
import { ZONE_LABEL } from '../lib/zones.ts';
import { TrashIcon } from './icons.tsx';

interface Props {
  shot: Shot;
  match: Match | undefined;
  onEdit: (s: Shot) => void;
  onDelete: (s: Shot) => void;
}

const REVEAL = 88;
const SLOP = 8;

/** Swipe left to reveal Delete; tap to edit. Mouse users get a visible delete button. */
export default function ShotRow({ shot, match, onEdit, onDelete }: Props) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const g = useRef<{ x: number; y: number; base: number; axis: 'x' | 'y' | null; moved: boolean } | null>(null);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return;
    g.current = { x: e.clientX, y: e.clientY, base: offset, axis: null, moved: false };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const s = g.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.axis) {
      if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
      s.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (s.axis === 'x') {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
      }
    }
    if (s.axis !== 'x') return;
    s.moved = true;
    setOffset(Math.max(-REVEAL - 16, Math.min(0, s.base + dx)));
  };
  const up = () => {
    const s = g.current;
    g.current = null;
    setDragging(false);
    if (s?.axis === 'x') setOffset((o) => (o < -REVEAL / 2 ? -REVEAL : 0));
  };
  const click = () => {
    if (offset !== 0) setOffset(0);
    else onEdit(shot);
  };

  const goal = shot.outcome === 'Goal';
  return (
    <li className="relative overflow-hidden bg-red-600">
      <button
        type="button"
        onClick={() => onDelete(shot)}
        className="absolute inset-y-0 right-0 flex items-center justify-center font-semibold text-white"
        style={{ width: REVEAL }}
        tabIndex={offset === 0 ? -1 : 0}
        aria-hidden={offset === 0}
      >
        Delete
      </button>
      <div
        role="button"
        tabIndex={0}
        aria-label={`Edit shot: ${shot.outcome}, ${shot.situation}, ${ZONE_LABEL[shot.zone]}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClick={click}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onEdit(shot);
        }}
        className={`relative flex min-h-14 items-center gap-3 bg-white px-4 py-2 select-none ${dragging ? '' : 'transition-transform'}`}
        style={{ transform: `translateX(${offset}px)`, touchAction: 'pan-y' }}
      >
        <span
          className={`size-4 shrink-0 rounded-full ${goal ? 'border border-goal-edge bg-goal' : 'border-[1.5px] border-ink'}`}
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium">
            {shot.situation} · {ZONE_LABEL[shot.zone]} <span className="text-neutral-400">· {shot.outcome}</span>
          </div>
          <div className="truncate text-xs text-neutral-500">
            {match ? `${match.name} · ${formatShortDate(match.date)}` : 'Unknown match'}
            {shot.notes && <span className="text-neutral-700 italic"> — {shot.notes}</span>}
          </div>
        </div>
        <button
          type="button"
          aria-label="Delete shot"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(shot);
          }}
          className="hidden size-11 items-center justify-center rounded-full text-neutral-400 hover:bg-red-50 hover:text-red-600 [@media(pointer:fine)]:flex"
        >
          <TrashIcon width={18} height={18} />
        </button>
      </div>
    </li>
  );
}
