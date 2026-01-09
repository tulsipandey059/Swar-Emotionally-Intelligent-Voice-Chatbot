import React, { createContext, useContext, useState, useCallback } from 'react'

export type EmotionType = 'happy' | 'sad' | 'angry' | 'calm' | 'fearful' | 'neutral'

export interface EmotionData {
  type: EmotionType
  confidence: number
  intensity: number
  triggers: string[]
  timestamp?: Date
  id?: string
}

interface EmotionContextType {
  currentEmotion: EmotionData
  setEmotion: (emotion: EmotionData) => void
  emotionHistory: EmotionData[]
  detectEmotionFromText: (text: string) => EmotionData
}

const EmotionContext = createContext<EmotionContextType | undefined>(undefined)

export const useEmotion = (): EmotionContextType => {
  const context = useContext(EmotionContext)
  if (!context) throw new Error('useEmotion must be used within EmotionProvider')
  return context
}

interface EmotionProviderProps {
  children: React.ReactNode
}

export const EmotionProvider: React.FC<EmotionProviderProps> = ({ children }) => {
  const [currentEmotion, setCurrentEmotion] = useState<EmotionData>({
    type: 'neutral',
    confidence: 0.7,
    intensity: 0.5,
    triggers: []
  })
  
  const [emotionHistory, setEmotionHistory] = useState<EmotionData[]>([])

  const setEmotion = useCallback((emotion: EmotionData): void => {
    const newEmotion: EmotionData = {
      ...emotion,
      timestamp: new Date(),
      id: Date.now().toString()
    }
    
    setCurrentEmotion(newEmotion)
    setEmotionHistory(prev => [newEmotion, ...prev.slice(0, 9)])
  }, [])

  const detectEmotionFromText = useCallback((text: string): EmotionData => {
    const lowerText = text.toLowerCase()
    
    // Enhanced emotion detection logic
    if (lowerText.includes('amazing') || lowerText.includes('excited') || lowerText.includes('happy') || lowerText.includes('great') || lowerText.includes('wonderful')) {
      return { type: 'happy', confidence: 0.9, intensity: 0.8, triggers: ['positive_words'] }
    } else if (lowerText.includes('sad') || lowerText.includes('depressed') || lowerText.includes('unhappy') || lowerText.includes('bad') || lowerText.includes('upset')) {
      return { type: 'sad', confidence: 0.8, intensity: 0.7, triggers: ['negative_words'] }
    } else if (lowerText.includes('angry') || lowerText.includes('mad') || lowerText.includes('furious') || lowerText.includes('hate') || lowerText.includes('annoyed')) {
      return { type: 'angry', confidence: 0.85, intensity: 0.9, triggers: ['anger_words'] }
    } else if (lowerText.includes('calm') || lowerText.includes('peaceful') || lowerText.includes('relaxed') || lowerText.includes('chill')) {
      return { type: 'calm', confidence: 0.75, intensity: 0.6, triggers: ['calm_words'] }
    } else if (lowerText.includes('scared') || lowerText.includes('afraid') || lowerText.includes('anxious') || lowerText.includes('nervous') || lowerText.includes('worried')) {
      return { type: 'fearful', confidence: 0.8, intensity: 0.7, triggers: ['fear_words'] }
    } else {
      return { type: 'neutral', confidence: 0.7, intensity: 0.5, triggers: ['neutral'] }
    }
  }, [])

  return (
    <EmotionContext.Provider value={{ 
      currentEmotion, 
      setEmotion, 
      emotionHistory,
      detectEmotionFromText 
    }}>
      {children}
    </EmotionContext.Provider>
  )
}