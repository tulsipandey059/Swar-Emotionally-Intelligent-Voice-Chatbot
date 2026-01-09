import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mic, Brain, Heart } from 'lucide-react'

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen pt-20 dynamic-bg-calm">
      <div className="container mx-auto px-4 py-20 text-center">
        <motion.h1 
          className="text-6xl md:text-8xl font-bold mb-6 text-gradient"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Swar AI
        </motion.h1>
        
        <motion.p 
          className="text-xl md:text-2xl text-white mb-8 max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Your Emotions. Their Voice. One AI — <span className="text-gradient font-semibold">Swar.</span>
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <Link to="/chat" className="btn-glow text-lg px-8 py-4 inline-flex items-center">
            <Mic className="w-5 h-5 mr-2" />
            Start Chatting
          </Link>
        </motion.div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          {[
            { icon: Brain, title: "Emotion AI", desc: "Understands your feelings" },
            { icon: Mic, title: "Voice Clone", desc: "Speaks like you" },
            { icon: Heart, title: "Real-time", desc: "Live conversations" }
          ].map((feature, index) => (
            <motion.div
              key={feature.title}
              className="glass-morph p-6 rounded-2xl"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
            >
              <feature.icon className="w-12 h-12 text-neon-pink mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-gray-300">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default LandingPage