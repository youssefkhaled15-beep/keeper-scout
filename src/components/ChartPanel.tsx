import { useMemo, useState } from 'react';
import type { Shot } from '../types.ts';
import { countShots, filterShots, type SituationFilter } from '../lib/stats.ts';
import Counters from './Counters.tsx';
import GoalChart from './GoalChart.tsx';
import SituationChips from './SituationChips.tsx';
import { card } from './ui.ts';

interface Props {
  shots: readonly Shot[];
  label: string;
  filter?: SituationFilter;
  onFilterChange?: (f: SituationFilter) => void;
}

/** Situation chips + goal chart + counters. Filter can be controlled or internal. */
export default function ChartPanel({ shots, label, filter, onFilterChange }: Props) {
  const [own, setOwn] = useState<SituationFilter>('All');
  const active = filter ?? own;
  const setActive = onFilterChange ?? setOwn;
  const visible = useMemo(() => filterShots(shots, active), [shots, active]);

  return (
    <section className={`${card} space-y-3 p-4`}>
      <SituationChips value={active} onChange={setActive} shots={shots} />
      <GoalChart shots={visible} label={label} />
      <Counters counts={countShots(visible)} />
    </section>
  );
}
