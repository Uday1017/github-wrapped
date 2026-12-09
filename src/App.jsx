import { lazy, Suspense } from 'react'
import { Route, Routes, useParams } from 'react-router-dom'
import LandingPage from './pages/LandingPage.jsx'
import NotFound from './pages/NotFound.jsx'

// The Wrapped experience (charts, image export) loads only when needed.
const WrappedPage = lazy(() => import('./pages/WrappedPage.jsx'))
const ComparePage = lazy(() => import('./pages/ComparePage.jsx'))
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage.jsx'))
const ExplorerPage = lazy(() => import('./pages/ExplorerPage.jsx'))
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))

// Re-mount the Wrapped page when the username changes so state starts fresh.
function UserWrapped() {
  const { username } = useParams()
  return <WrappedPage key={username} />
}

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-void" />}>
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/u/:username" element={<UserWrapped />} />
      <Route path="/demo" element={<WrappedPage demo />} />
      <Route path="/compare" element={<ComparePage />} />
      <Route path="/leaderboard" element={<LeaderboardPage />} />
      <Route path="/explore" element={<ExplorerPage />} />
      <Route path="/explore/:username" element={<ExplorerPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
  )
}
