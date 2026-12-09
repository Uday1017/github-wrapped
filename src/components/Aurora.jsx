import { motion } from 'framer-motion'

// Soft moving light behind each screen. Colours change per screen.
export default function Aurora({ colors = ['#9D4DFF', '#2E7BFF', '#FF7AC6'], intensity = 1 }) {
  const [a, b, c] = colors
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-void">
      <motion.div
        className="absolute -left-[20%] -top-[25%] h-[70vmax] w-[70vmax] "
        animate={{ background: `radial-gradient(circle at center, ${a} 0%, rgba(0,0,0,0) 62%)`, opacity: 0.42 * intensity }}
        transition={{ duration: 1.2 }}
      />
      <motion.div
        className="absolute -right-[25%] top-[20%] h-[60vmax] w-[60vmax] "
        animate={{ background: `radial-gradient(circle at center, ${b} 0%, rgba(0,0,0,0) 62%)`, opacity: 0.32 * intensity }}
        transition={{ duration: 1.2 }}
      />
      <motion.div
        className="absolute -bottom-[35%] left-[10%] h-[55vmax] w-[55vmax] "
        animate={{ background: `radial-gradient(circle at center, ${c} 0%, rgba(0,0,0,0) 62%)`, opacity: 0.24 * intensity }}
        transition={{ duration: 1.2 }}
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse at 50% 40%, black 10%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 40%, black 10%, transparent 70%)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-void/30 to-void/80" />
    </div>
  )
}
