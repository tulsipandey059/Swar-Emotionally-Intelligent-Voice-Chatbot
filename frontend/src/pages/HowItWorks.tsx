import React from 'react'
import { motion } from 'framer-motion'
import { Upload, Brain, MessageCircle } from 'lucide-react'

const HowItWorks: React.FC = () => {
  const steps = [
    {
      icon: Upload,
      title: "Upload Your Voice",
      description: "Record 30 seconds of clear speech for Swar to clone your voice"
    },
    {
      icon: Brain,
      title: "Emotion Detection",
      description: "Swar analyzes your emotions in real-time using advanced AI"
    },
    {
      icon: MessageCircle,
      title: "Intelligent Chat",
      description: "Have natural conversations with Swar responding in your cloned voice"
    }
  ]

  return (
    <div className="min-h-screen pt-20 dynamic-bg-calm">
      <div className="container mx-auto px-4 py-20">
        <motion.h1 
          className="text-5xl md:text-7xl font-bold text-center mb-4 text-gradient"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
        >
          How It Works
        </motion.h1>
        
        <motion.p 
          className="text-xl text-center text-white mb-16 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Three simple steps to create your emotional AI companion
        </motion.p>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              className="glass-morph p-8 rounded-2xl text-center"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.3 }}
              whileHover={{ scale: 1.05 }}
            >
              <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <step.icon className="w-10 h-10 text-white" />
              </div>
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold">
                {index + 1}
              </div>
              <h3 className="text-2xl font-semibold text-white mb-4">{step.title}</h3>
              <p className="text-gray-300 leading-relaxed">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default HowItWorks