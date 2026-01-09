// App.tsx - Updated Routes
import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { SocketProvider } from './contexts/SocketContext'
import { EmotionProvider } from './contexts/EmotionContext'
import { VoiceProvider } from './contexts/VoiceContext'
import ErrorBoundary from './components/ErrorBoundary'

// Pages
import LandingPage from './pages/LandingPage'
import TextChatPage from './pages/TextChatPage'
import VoiceChatPage from './pages/VoiceChatPage'
import HowItWorks from './pages/HowItWorks'
import FeaturesPage from './pages/FeaturesPage'
import UseCasesPage from './pages/UseCasesPage'
import DemoPage from './pages/DemoPage'

// Components
import Navigation from './components/layout/Navigation'
import Footer from './components/layout/Footer'

import './styles/globals.css'

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <SocketProvider>
          <EmotionProvider>
            <VoiceProvider>
              <Router>
                <div className="min-h-screen bg-black">
                  <Navigation />
                  <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/chat" element={<TextChatPage />} /> {/* ADD THIS */}
                    <Route path="/text-chat" element={<TextChatPage />} />
                    <Route path="/voice-chat" element={<VoiceChatPage />} />
                    <Route path="/how-it-works" element={<HowItWorks />} />
                    <Route path="/features" element={<FeaturesPage />} />
                    <Route path="/use-cases" element={<UseCasesPage />} />
                    <Route path="/demo" element={<DemoPage />} />
                  </Routes>
                  <Footer />
                </div>
              </Router>
            </VoiceProvider>
          </EmotionProvider>
        </SocketProvider>
      </MotionConfig>
    </ErrorBoundary>
  )
}

export default App