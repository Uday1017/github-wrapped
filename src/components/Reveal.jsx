import { motion, useReducedMotion } from 'framer-motion'

// One orchestrated entrance per screen: children rise in sequence.
export default function Reveal({ delay = 0, children, className = '', as = 'div', y = 22 }) {
  const reduce = useReducedMotion()
  const Tag = motion[as] || motion.div
  return (
    <Tag
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: reduce ? 0 : delay, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Tag>
  )
}
