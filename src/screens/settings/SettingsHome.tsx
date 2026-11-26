import { Link } from 'react-router';
import PageHeader from '../../components/PageHeader.tsx';
import { ChevronIcon } from '../../components/icons.tsx';
import { card, page } from '../../components/ui.ts';
import { useStore } from '../../store/useStore.ts';

export default function SettingsHome() {
  const teams = useStore((s) => s.teams.length);
  const players = useStore((s) => s.players.length);
  const matches = useStore((s) => s.matches.length);
  const shots = useStore((s) => s.shots.length);
  const situations = useStore((s) => s.situations.length);

  const rows = [
    { to: '/settings/teams', title: 'Teams', sub: `${teams} teams` },
    { to: '/settings/players', title: 'Players', sub: `${players} players · photos` },
    { to: '/settings/matches', title: 'Matches', sub: `${matches} matches` },
    { to: '/settings/situations', title: 'Situations', sub: `${situations} situations · add, rename, reorder` },
    { to: '/settings/data', title: 'Backup & data', sub: `${shots} shots · export, import, clear` },
  ];

  return (
    <>
      <PageHeader title="Settings & data" back hideGear />
      <div className={page}>
        <ul className={`${card} divide-y divide-neutral-100`}>
          {rows.map((r) => (
            <li key={r.to}>
              <Link to={r.to} className="flex min-h-16 items-center gap-3 px-4">
                <div className="flex-1">
                  <div className="font-semibold">{r.title}</div>
                  <div className="text-sm text-neutral-500">{r.sub}</div>
                </div>
                <ChevronIcon className="text-neutral-400" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
