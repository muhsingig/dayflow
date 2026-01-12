import { useEffect } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import './ProgressRing.css'

/**
 * ProgressRing Component
 * 
 * Displays a circular progress ring showing daily task completion.
 * 
 * @param {number} completed - Number of completed tasks
 * @param {number} total - Total number of tasks
 * @param {string} color - Accent color for the ring (default: #6366F1)
 * @param {number} size - Size of the ring in pixels (default: 120)
 * @param {number} strokeWidth - Width of the stroke (default: 8)
 */
function ProgressRing({ completed = 0, total = 0, color = '#6366F1', size = 120, strokeWidth = 8 }) {
  // Calculate percentage (0-100)
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0
  
  // Animated progress value (0-100)
  const progress = useMotionValue(0)
  const springProgress = useSpring(progress, {
    stiffness: 100,
    damping: 20,
    mass: 1
  })

  // SVG calculations
  const center = size / 2
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius

  // Transform springProgress to strokeDashoffset
  const strokeDashoffset = useTransform(
    springProgress,
    (value) => circumference - (value / 100) * circumference
  )

  // Update progress when percentage changes
  useEffect(() => {
    progress.set(percentage)
  }, [percentage, progress])

  return (
    <div className="progress-ring-container" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="progress-ring-svg"
        style={{ transform: 'rotate(-90deg)' }}
      >
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(229, 231, 235, 0.3)"
          strokeWidth={strokeWidth}
          className="progress-ring-bg"
        />
        
        {/* Progress circle */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          className="progress-ring-progress"
          style={{
            strokeDashoffset: strokeDashoffset
          }}
        />
      </svg>

      {/* Center text */}
      <div className="progress-ring-content">
        <div className="progress-ring-percentage" style={{ color }}>
          {percentage}%
        </div>
        <div className="progress-ring-text">
          {completed} / {total}
        </div>
        <div className="progress-ring-label">tasks</div>
      </div>
    </div>
  )
}

export default ProgressRing
