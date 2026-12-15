
import { useEffect } from 'react'

import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from 'motion/react'

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  description,
}) {

  // Respect accessibility preferences

  const reduceMotion = useReducedMotion()

  // Store the animated numerical value

  const count = useMotionValue(value)

  // Display whole numbers instead of decimals

  const rounded = useTransform(
    count,
    (latest) => Math.round(latest)
  )

  // Animate whenever the statistic changes

  useEffect(() => {

    if (reduceMotion) {

      count.set(value)

      return

    }

    const animation = animate(count, value, {
      duration: 0.6,
      ease: 'easeOut',
    })

    return () => animation.stop()

  }, [value, count, reduceMotion])

  return (

    <motion.div
      whileHover={
        reduceMotion ? undefined : { y: -3 }
      }
      transition={{ duration: 0.2 }}
      className="bg-[#111a29] border border-slate-800 rounded-xl p-5 hover:border-slate-600 transition-colors"
    >

      {/* Card Header */}

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm font-medium text-slate-400">
          {title}
        </p>

        <div
          className="p-2.5 rounded-lg shrink-0"
          style={{
            backgroundColor: `${color}15`,
          }}
        >

          <Icon size={22} color={color} />

        </div>

      </div>

      {/* Animated Statistic Value */}

      <motion.h2
        className="text-4xl font-bold mt-4 tabular-nums"
        style={{ color }}
        aria-label={`${title}: ${value}`}
      >

        {rounded}

      </motion.h2>

      {/* Description */}

      <p className="text-xs text-slate-500 mt-3">
        {description}
      </p>

    </motion.div>

  )
}

export default StatCard
