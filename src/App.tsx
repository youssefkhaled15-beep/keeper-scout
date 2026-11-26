import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout.tsx';
import MatchPrep from './screens/MatchPrep.tsx';
import TeamDetail from './screens/TeamDetail.tsx';
import TeamsList from './screens/TeamsList.tsx';
import PlayerDetail from './screens/PlayerDetail.tsx';
import PlayersList from './screens/PlayersList.tsx';
import DataAdmin from './screens/settings/DataAdmin.tsx';
import MatchesAdmin from './screens/settings/MatchesAdmin.tsx';
import PlayerForm from './screens/settings/PlayerForm.tsx';
import PlayersAdmin from './screens/settings/PlayersAdmin.tsx';
import SituationsAdmin from './screens/settings/SituationsAdmin.tsx';
import SettingsHome from './screens/settings/SettingsHome.tsx';
import TeamsAdmin from './screens/settings/TeamsAdmin.tsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/players" replace />} />
        <Route path="players" element={<PlayersList />} />
        <Route path="players/:playerId" element={<PlayerDetail />} />
        <Route path="teams" element={<TeamsList />} />
        <Route path="teams/:teamId" element={<TeamDetail />} />
        <Route path="prep" element={<MatchPrep />} />
        <Route path="settings" element={<SettingsHome />} />
        <Route path="settings/teams" element={<TeamsAdmin />} />
        <Route path="settings/players" element={<PlayersAdmin />} />
        <Route path="settings/players/new" element={<PlayerForm />} />
        <Route path="settings/players/:playerId" element={<PlayerForm />} />
        <Route path="settings/matches" element={<MatchesAdmin />} />
        <Route path="settings/situations" element={<SituationsAdmin />} />
        <Route path="settings/data" element={<DataAdmin />} />
        <Route path="*" element={<Navigate to="/players" replace />} />
      </Route>
    </Routes>
  );
}
