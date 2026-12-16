import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout.jsx'
import { ROUTES } from './constants/app.js'
import { AppProvider } from './contexts/AppContext.jsx'
import { Dashboard } from './pages/Dashboard.jsx'
import { MyPets } from './pages/MyPets.jsx'
import { Settings } from './pages/Settings.jsx'
import { Statistics } from './pages/Statistics.jsx'
import { Tasks } from './pages/Tasks.jsx'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
            <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
            <Route path={ROUTES.TASKS} element={<Tasks />} />
            <Route path={ROUTES.PETS} element={<MyPets />} />
            <Route path={ROUTES.STATISTICS} element={<Statistics />} />
            <Route path={ROUTES.SETTINGS} element={<Settings />} />
            <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
