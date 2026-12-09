import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'
import Aurora from '../components/Aurora.jsx'
import PixelYear from '../components/PixelYear.jsx'

export default function NotFound() {
  return (
    <div className="grain flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
      <Aurora intensity={0.5} />
      <PixelYear value="404" cell={14} gap={3} />
      <h1 className="display mt-10 text-[clamp(1.8rem,5vw,3rem)]">This page was never committed</h1>
      <p className="mt-3 max-w-md text-haze">The link may be mistyped. Start again from the home page.</p>
      <Link to="/" className="btn-primary mt-8">
        <Home className="h-4 w-4" aria-hidden /> Go home
      </Link>
    </div>
  )
}
