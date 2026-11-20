import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { BackIcon, GearIcon } from './icons.tsx';

interface Props {
  title: string;
  back?: boolean;
  hideGear?: boolean;
  actions?: ReactNode;
}

export default function PageHeader({ title, back = false, hideGear = false, actions }: Props) {
  const navigate = useNavigate();
  return (
    <header className="pt-safe sticky top-0 z-10 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-1 px-2">
        {back && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Back"
            className="flex size-11 items-center justify-center rounded-full hover:bg-neutral-100"
          >
            <BackIcon />
          </button>
        )}
        <h1 className={`flex-1 truncate text-lg font-bold ${back ? '' : 'pl-2'}`}>{title}</h1>
        {actions}
        {!hideGear && (
          <Link
            to="/settings"
            aria-label="Settings & data"
            className="flex size-11 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100"
          >
            <GearIcon />
          </Link>
        )}
      </div>
    </header>
  );
}
