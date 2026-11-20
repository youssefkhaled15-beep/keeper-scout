import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout.tsx';
import PageHeader from './components/PageHeader.tsx';

function Placeholder({ title }: { title: string }) {
  return <PageHeader title={title} />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/players" replace />} />
        <Route path="players" element={<Placeholder title="Players" />} />
        <Route path="teams" element={<Placeholder title="Teams" />} />
        <Route path="prep" element={<Placeholder title="Match Prep" />} />
        <Route path="settings" element={<Placeholder title="Settings & data" />} />
        <Route path="*" element={<Navigate to="/players" replace />} />
      </Route>
    </Routes>
  );
}
