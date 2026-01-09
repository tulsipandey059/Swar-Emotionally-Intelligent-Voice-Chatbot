import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Volume2 } from 'lucide-react'
import { ChatMessage, EmotionData } from '../../types'
import { useVoice } from '../../contexts/VoiceContext'

interface ChatConsoleProps {
  messages: ChatMessage[]
  onSendMessage: (message: string) => void
  currentEmotion: EmotionData
}

const ChatConsole: React.FC<ChatConsoleProps> = ({ messages, onSendMessage, currentEmotion }) => {
  const [inputText, setInputText] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { playAudio } = useVoice()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputText.trim()) {
      onSendMessage(inputText)
      setInputText('')
    }
  }

  const getEmotionEmoji = (emotion: string) => {
    const emojis: { [key: string]: string } = {
      happy: '😄',
      sad: '😢',
      angry: '😠',
      calm: '😌',
      excited: '🎉',
      fearful: '😨',
      neutral: '😐'
    }
    return emojis[emotion] || emojis.neutral
  }

  return (
    <div className="glass-morph rounded-2xl h-full flex flex-col">
      {/* Chat Header */}
      <div className="p-4 border-b border-white/10">
        <h3 className="text-lg font-semibold text-white">Chat with Swar</h3>
        <div className="flex items-center space-x-2 mt-1">
          <div className={`w-2 h-2 rounded-full ${currentEmotion.type === 'happy' ? 'bg-green-400' : 
            currentEmotion.type === 'sad' ? 'bg-blue-400' : 
            currentEmotion.type === 'angry' ? 'bg-red-400' : 'bg-purple-400'}`} />
          <span className="text-sm text-gray-300">
            Swar is {currentEmotion.type} {getEmotionEmoji(currentEmotion.type)}
          </span>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`flex ${message.from === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] rounded-2xl p-4 ${
                message.from === 'user' 
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                  : 'glass-morph text-white'
              }`}>
                <div className="flex items-start space-x-2">
                  <div className="flex-1">
                    <p className="text-sm">{message.text}</p>
                    {message.emotion && message.from === 'swar' && (
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="text-xs opacity-70">
                          {getEmotionEmoji(message.emotion.type)} {message.emotion.type}
                        </span>
                      </div>
                    )}
                  </div>
                  {message.audioUrl && message.from === 'swar' && (
                    <button
                      onClick={() => playAudio(message.audioUrl!)}
                      className="flex-shrink-0 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
                    >
                      <Volume2 className="w-4 h-4 text-white" />
                    </button>
                  )}
                </div>
                <div className="text-xs opacity-60 mt-2 text-right">
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-white/10">
        <div className="flex space-x-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 glass-morph border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl px-6 py-3 font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  )
}

export default ChatConsole
