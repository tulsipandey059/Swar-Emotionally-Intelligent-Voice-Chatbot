import React from 'react'
import type { EmotionData } from '../../types'

type Props = { emotion: EmotionData }

const MoodVisualizer: React.FC<Props> = ({ emotion }) => {
  return (
    <div className="glass-morph rounded-2xl p-4 h-full flex flex-col items-center justify-center text-center">
      <div className="text-sm opacity-70">Current mood</div>
      <div className="mt-2 text-3xl font-bold capitalize">{emotion.type}</div>
      <div className="mt-2 text-xs opacity-70">Intensity: {Math.round(emotion.intensity * 100)}%</div>
    </div>
  )
}

export default MoodVisualizer
