import { motion } from 'motion/react'

interface ProgressBarProps {
  currentStep: number
  totalSteps: number
}

export default function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const progress = (currentStep / totalSteps) * 100

  return (
    <div className="w-full h-3 rounded-full overflow-hidden shadow-inner" style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)' }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ type: 'spring', stiffness: 50, damping: 15 }}
        className="h-full rounded-full"
        style={{ background: 'linear-gradient(to right, var(--ds-primary), color-mix(in srgb, var(--ds-primary) 70%, transparent))' }}
      />
    </div>
  )
}
