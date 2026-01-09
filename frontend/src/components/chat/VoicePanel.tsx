import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mic, Square } from 'lucide-react'
import { useVoice } from '../../contexts/VoiceContext'

interface VoicePanelProps {
  onMessageSend: (message: string) => void
  isRecording: boolean
  audioLevel: number
}

const VoicePanel: React.FC<VoicePanelProps> = ({ onMessageSend, isRecording, audioLevel }) => {
  const { startRecording, stopRecording } = useVoice()
  const [recordingTime, setRecordingTime] = useState(0)

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null
    if (isRecording) {
      interval = setInterval(() => setRecordingTime((t) => t + 1), 1000)
    } else {
      setRecordingTime(0)
    }
    return () => {
      if (interval) {
        clearInterval(interval)
        interval = null
      }
    }
  }, [isRecording])

  const handleRecordClick = () => {
    if (isRecording) {
      stopRecording()
      setTimeout(() => {
        onMessageSend('This is a simulated voice message. In a real implementation, this would be converted from your speech.')
      }, 500)
    } else {
      startRecording()
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="glass-morph rounded-2xl p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Voice Control</h3>
      <div className="flex flex-col items-center space-y-4">
        <motion.button
          onClick={handleRecordClick}
          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
            isRecording ? 'bg-red-500 hover:bg-red-600 scale-110' : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105'
          }`}
          whileTap={{ scale: 0.95 }}
        >
          {isRecording ? <Square className="w-8 h-8 text-white" /> : <Mic className="w-8 h-8 text-white" />}
        </motion.button>

        <div className="text-center">
          {isRecording ? (
            <div className="flex items-center space-x-2 text-red-400">
              <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
              <span>Recording • {formatTime(recordingTime)}</span>
            </div>
          ) : (
            <span className="text-gray-400">Click to start recording</span>
          )}
        </div>

        {isRecording && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
            <div className="flex items-end justify-center space-x-1 h-12">
              {Array.from({ length: 20 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="w-2 bg-gradient-to-t from-purple-500 to-pink-500 rounded-t"
                  animate={{ height: `${Math.max(10, (audioLevel * 0.4) + (Math.sin(i * 0.5) * 20))}%` }}
                  transition={{ duration: 0.1, ease: 'easeOut' }}
                />
              ))}
            </div>
          </motion.div>
        )}

        <div className="text-sm text-gray-400 text-center mt-4">
          <p>Speak naturally and Swar will understand your emotions</p>
          <p className="text-xs mt-1">Voice cloning available in premium version</p>
        </div>
      </div>
    </div>
  )
}

export default VoicePanel
