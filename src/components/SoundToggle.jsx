import { useEffect, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { isSoundOn, setSoundOn, subscribeSound } from '../utils/sound.js'

export default function SoundToggle({ className = '' }) {
  const [on, setOn] = useState(isSoundOn())
  useEffect(() => subscribeSound(setOn), [])
  return (
    <button
      type="button"
      onClick={() => setSoundOn(!on)}
      aria-pressed={on}
      aria-label={on ? 'Mute sound effects' : 'Turn sound effects on'}
      title={on ? 'Sound on' : 'Sound off'}
      className={`flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-ink transition hover:bg-white/10 ${className}`}
    >
      {on ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-haze" />}
    </button>
  )
}
