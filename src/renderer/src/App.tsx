import { Routes, Route, Navigate } from 'react-router-dom'
import { MainLayout } from './components/layout/main-layout'
import { DashboardPage } from './pages/dashboard'
import { ServersPage } from './pages/servers'
import EmailsPage from './pages/emails'
import ActivityLogPage from './pages/activity-log'
import SettingsPage from './pages/settings'

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="servers" element={<ServersPage />} />
        <Route path="emails" element={<EmailsPage />} />
        <Route path="activity-log" element={<ActivityLogPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
