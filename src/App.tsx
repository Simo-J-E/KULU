import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthProvider'
import { DataProvider, useData } from './data/DataProvider'
import { isConfigured } from './lib/supabase'
import { Layout } from './components/Layout'
import { Landing } from './pages/Landing'
import { AuthPage } from './pages/Auth'
import { Overview } from './pages/Overview'
import { Transactions } from './pages/Transactions'
import { Budget } from './pages/Budget'
import { Shopping } from './pages/Shopping'
import { Analytics } from './pages/Analytics'
import { Settings } from './pages/Settings'
import { Privacy } from './pages/Privacy'
import { Onboarding } from './pages/Onboarding'

function ProtectedContent() {
  const data = useData()
  if (!data.profile && data.loading) return <div className="center-message">Loading…</div>
  if (!data.profile) return <div className="center-message">Could not load your KULU profile.</div>
  if (!data.profile.onboarding_completed) return <Onboarding />
  return <Layout />
}

function Protected() {
  const { session, loading } = useAuth()
  if (loading) return <div className="center-message">Loading…</div>
  if (!session) return <Navigate to="/auth" replace />
  return (
    <DataProvider>
      <ProtectedContent />
    </DataProvider>
  )
}

export default function App() {
  const { session } = useAuth()
  if (!isConfigured)
    return (
      <div className="config-page">
        <div className="brand">KULU</div>
        <h1>Connect Supabase</h1>
        <p>
          Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> as GitHub Actions repository secrets,
          then redeploy.
        </p>
        <p>
          Run the SQL migrations in <code>supabase/migrations</code> on your Supabase project first.
        </p>
      </div>
    )

  return (
    <Routes>
      <Route path="/" element={session ? <Navigate to="/app" replace /> : <Landing />} />
      <Route path="/auth" element={session ? <Navigate to="/app" replace /> : <AuthPage />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route element={<Protected />}>
        <Route path="/app" element={<Overview />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/shopping" element={<Shopping />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
