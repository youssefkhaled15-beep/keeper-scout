import { NavLink } from 'react-router';
import { PlayersIcon, PrepIcon, TeamsIcon } from './icons.tsx';

const TABS = [
  { to: '/players', label: 'Players', Icon: PlayersIcon },
  { to: '/teams', label: 'Teams', Icon: TeamsIcon },
  { to: '/prep', label: 'Match Prep', Icon: PrepIcon },
] as const;

export default function TabBar() {
  return (
    <nav
      aria-label="Main"
      className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-neutral-200 bg-white"
    >
      <ul className="mx-auto flex max-w-2xl">
        {TABS.map(({ to, label, Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              className={({ isActive }) =>
                `flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                  isActive ? 'text-neutral-900' : 'text-neutral-400'
                }`
              }
            >
              <Icon width={22} height={22} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
