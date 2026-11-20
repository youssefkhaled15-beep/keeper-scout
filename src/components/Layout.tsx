import { Outlet } from 'react-router';
import BackupBanner from './BackupBanner.tsx';
import TabBar from './TabBar.tsx';
import UndoToast from './UndoToast.tsx';

export default function Layout() {
  return (
    <div className="min-h-dvh pb-28">
      <BackupBanner />
      <Outlet />
      <UndoToast />
      <TabBar />
    </div>
  );
}
