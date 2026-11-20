import { Outlet } from 'react-router';
import TabBar from './TabBar.tsx';

export default function Layout() {
  return (
    <div className="min-h-dvh pb-24">
      <Outlet />
      <TabBar />
    </div>
  );
}
