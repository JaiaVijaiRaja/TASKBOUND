import { AppShell } from './components/layout/AppShell.jsx'
import { AppProvider } from './contexts/AppContext.jsx'
import { DesignSystemPreviewPage } from './pages/DesignSystemPreviewPage.jsx'

export default function App() {
  return (
    <AppProvider>
      <AppShell>
        <DesignSystemPreviewPage />
      </AppShell>
    </AppProvider>
  )
}
