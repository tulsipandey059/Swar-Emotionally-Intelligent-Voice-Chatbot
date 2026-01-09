import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Canvas } from '@react-three/fiber'
import { useSocket } from '../contexts/SocketContext'
import { useEmotion } from '../contexts/EmotionContext'
import { useVoice } from '../contexts/VoiceContext'

// Components
import ChatConsole from '../components/chat/ChatConsole'
import VoicePanel from '../components/chat/VoicePanel'
import AdvancedMoodVisualizer from '../components/chat/AdvancedMoodVisualizer'
import MemorySphere from '../components/chat/MemorySphere'
import VoiceUpload from '../components/chat/VoiceUpload'
import LivingBackground from '../components/layout/LivingBackground'
import LiveHUD from '../components/chat/LiveHUD'

// Types
import { ChatMessage } from '../types'

const AdvancedChatDashboard: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [chatStartTime] = useState<Date>(new Date())
  const [activeTab, setActiveTab] = useState<'chat' | 'voice'>('chat')
  
  const { socket, isConnected: socketConnected } = useSocket()
  const { currentEmotion, setEmotion } = useEmotion()
  const { isRecording, audioLevel, playAudio } = useVoice()

  // Real-time emotion effects
  useEffect(() => {
    const emotionClass = `dynamic-bg-${currentEmotion.type}`
    document.body.className = emotionClass

    // Add ripple effect on emotion change
    const ripple = document.createElement('div')
    ripple.className = 'ripple'
    ripple.style.left = '50%'
    ripple.style.top = '50%'
    document.body.appendChild(ripple)

    setTimeout(() => {
      ripple.remove()
    }, 1000)
  }, [currentEmotion.type])

  // Socket event handlers
  useEffect(() => {
    if (!socket) return

    const handleConnect = () => setIsConnected(true)
    const handleDisconnect = () => setIsConnected(false)
    
    const handleChatStream = (data: { token: string; messageId: string }) => {
      setMessages(prev => prev.map(msg => 
        msg.id === data.messageId 
          ? { ...msg, text: msg.text + data.token }
          : msg
      ))
    }

    const handleChatComplete = (data: { messageId: string; text: string; emotion: any }) => {
      setMessages(prev => prev.map(msg =>
        msg.id === data.messageId
          ? { ...msg, text: data.text, emotion: data.emotion }
          : msg
      ))
      setEmotion(data.emotion.type)
    }

    const handleTTSStart = (data: { messageId: string }) => {
      console.log('TTS started for message:', data.messageId)
    }

    const handleTTSEnd = (data: { messageId: string; audioUrl: string }) => {
      setMessages(prev => prev.map(msg =>
        msg.id === data.messageId
          ? { ...msg, audioUrl: data.audioUrl }
          : msg
      ))
      
      if (data.audioUrl) {
        playAudio(data.audioUrl)
      }
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('chat:stream', handleChatStream)
    socket.on('chat:complete', handleChatComplete)
    socket.on('tts:start', handleTTSStart)
    socket.on('tts:end', handleTTSEnd)

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('chat:stream', handleChatStream)
      socket.off('chat:complete', handleChatComplete)
      socket.off('tts:start', handleTTSStart)
      socket.off('tts:end', handleTTSEnd)
    }
  }, [socket, setEmotion, playAudio])

  const handleSendMessage = async (text: string) => {
    if (!socket || !text.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      from: 'user',
      text,
      emotion: { type: 'neutral', confidence: 1, intensity: 0.5, triggers: [] },
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])

    // Send to backend
    socket.emit('chat:message', {
      text,
      messageId: userMessage.id,
      emotionContext: currentEmotion
    })

    // Add placeholder for AI response
    const aiMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      from: 'swar',
      text: '',
      emotion: { type: 'neutral', confidence: 1, intensity: 0.5, triggers: [] },
      timestamp: new Date()
    }
    setMessages(prev => [...prev, aiMessage])
  }

  return (
    <div className="min-h-screen pt-16 relative overflow-hidden">
      {/* 3D Living Background */}
      <div className="fixed inset-0 -z-10">
        <Canvas>
          <LivingBackground />
        </Canvas>
      </div>

      {/* Animated Overlay */}
      <div className="fixed inset-0 -z-5">
        <AnimatePresence>
          {currentEmotion.type === 'happy' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 pointer-events-none"
            >
              {/* Floating sparkles for happy emotion */}
              {Array.from({ length: 20 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="sparkle absolute text-2xl"
                  initial={{ 
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight 
                  }}
                  animate={{
                    y: [0, -100, 0],
                    rotate: [0, 360],
                    scale: [0, 1, 0]
                  }}
                  transition={{
                    duration: 3 + Math.random() * 2,
                    repeat: Infinity,
                    delay: Math.random() * 2
                  }}
                >
                  ✨
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="container mx-auto px-4 py-6 relative z-10">
        {/* Live HUD */}
        <LiveHUD 
          emotion={currentEmotion}
          startTime={chatStartTime}
          isConnected={isConnected}
          messageCount={messages.length}
        />

        {/* Tab Navigation */}
        <div className="flex space-x-2 mb-6">
          {[
            { id: 'chat', label: '💬 Chat' },
            { id: 'voice', label: '🎤 Voice Setup' }
          ].map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                  : 'glass-morph text-gray-300 hover:text-white'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {tab.label}
            </motion.button>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-[70vh]">
          {/* Left - Memory Sphere & Mood Visualizer */}
          <div className="xl:col-span-3 space-y-6">
            <div className="h-64 xl:h-96">
              <MemorySphere messages={messages} />
            </div>
            <AdvancedMoodVisualizer />
          </div>
          
          {/* Center - Main Content */}
          <div className="xl:col-span-6">
            <AnimatePresence mode="wait">
              {activeTab === 'chat' ? (
                <motion.div
                  key="chat"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="h-full flex flex-col"
                >
                  <div className="flex-1 mb-4 min-h-[500px]">
                    <ChatConsole 
                      messages={messages}
                      onSendMessage={handleSendMessage}
                      currentEmotion={currentEmotion}
                    />
                  </div>
                  <VoicePanel 
                    onMessageSend={handleSendMessage}
                    isRecording={isRecording}
                    audioLevel={audioLevel}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="voice"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <VoiceUpload />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Right - Tools & Info */}
          <div className="xl:col-span-3 space-y-6">
            {/* Emotion Intensity Meter */}
            <motion.div
              className="glass-morph rounded-2xl p-6 border border-white/20"
              animate={{ 
                scale: [1, 1.02, 1],
                boxShadow: [
                  '0 0 20px rgba(168, 85, 247, 0.3)',
                  '0 0 40px rgba(168, 85, 247, 0.6)',
                  '0 0 20px rgba(168, 85, 247, 0.3)'
                ]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity 
              }}
            >
              <h3 className="text-lg font-semibold text-white mb-3">Emotion Energy</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300">Current</span>
                  <span className="text-white font-semibold capitalize">
                    {currentEmotion.type}
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <motion.div
                    className="h-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${currentEmotion.intensity * 100}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
                <p className="text-xs text-gray-400 text-center">
                  {Math.round(currentEmotion.intensity * 100)}% intensity
                </p>
              </div>
            </motion.div>

            {/* Quick Stats */}
            <div className="glass-morph rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-semibold text-white mb-3">Chat Stats</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Messages</span>
                  <span className="text-white">{messages.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Connection</span>
                  <span className={`${isConnected ? 'text-green-400' : 'text-red-400'}`}>
                    {isConnected ? 'Live' : 'Offline'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Voice Ready</span>
                  <span className="text-green-400">Yes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdvancedChatDashboard