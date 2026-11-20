import { Outlet } from 'react-router';
import TabBar from './TabBar.tsx';
import UndoToast from './UndoToast.tsx';

export default function Layout() {
  return (
    <div className="min-h-dvh pb-28">
      <Outlet />
      <UndoToast />
      <TabBar />
    </div>
  );
}
