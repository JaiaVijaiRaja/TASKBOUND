import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx'
import { AppLayout } from './components/layout/AppLayout.jsx'
import { ROUTES } from './constants/app.js'
import { AppProvider } from './contexts/AppContext.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import { NotificationProvider } from './contexts/NotificationContext.jsx'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import { AuthCurtainProvider } from './features/authentication/AuthCurtainProvider.jsx'
import { ProtectedRoute } from './features/authentication/ProtectedRoute.jsx'
import { MyPets } from './pages/MyPets.jsx'
import { OnboardingPage } from './pages/OnboardingPage.jsx'
import { PetSelectionPage } from './pages/PetSelectionPage.jsx'
import { ProfilePage } from './pages/ProfilePage.jsx'
import { Settings } from './pages/Settings.jsx'
import { Statistics } from './pages/Statistics.jsx'
import { Tasks } from './pages/Tasks.jsx'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage.jsx'
import { LoginPage } from './pages/auth/LoginPage.jsx'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage.jsx'
import { SignUpPage } from './pages/auth/SignUpPage.jsx'
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage.jsx'

export default function App() {
  return (
    <ErrorBoundary feature="root">
      <NotificationProvider>
        <AuthProvider>
          <AppProvider>
            <ThemeProvider>
              <BrowserRouter>
          <AuthCurtainProvider>
            <Routes>
            {/* Public Authentication routes */}
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.SIGNUP} element={<SignUpPage />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
            <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
            <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmailPage />} />

            {/* Protected Application routes */}
            <Route element={<ProtectedRoute />}>
              <Route path={ROUTES.ONBOARDING} element={<OnboardingPage />} />
              <Route path={ROUTES.PET_SELECTION} element={<PetSelectionPage />} />

              <Route element={<AppLayout />}>
                <Route path="/" element={<Navigate to={ROUTES.TASKS} replace />} />
                <Route path={ROUTES.DASHBOARD} element={<Navigate to={ROUTES.TASKS} replace />} />
                <Route path={ROUTES.TASKS} element={<Tasks />} />
                <Route path={ROUTES.PETS} element={<MyPets />} />
                <Route path={ROUTES.STATISTICS} element={<Statistics />} />
                <Route path={ROUTES.SETTINGS} element={<Settings />} />
                <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
                <Route path="*" element={<Navigate to={ROUTES.TASKS} replace />} />
              </Route>
            </Route>
            </Routes>
          </AuthCurtainProvider>
              </BrowserRouter>
            </ThemeProvider>
          </AppProvider>
        </AuthProvider>
      </NotificationProvider>
    </ErrorBoundary>
  )
}
