import React from 'react'
import { motion } from 'framer-motion'
import { Mic, Brain, Heart, Zap, Users, Shield } from 'lucide-react'

const FeaturesPage: React.FC = () => {
  const features = [
    {
      icon: Mic,
      title: "Voice Cloning",
      description: "Swar clones your voice and speaks exactly like you"
    },
    {
      icon: Brain,
      title: "Emotion AI",
      description: "Advanced emotion detection and empathetic responses"
    },
    {
      icon: Heart,
      title: "Real-time Chat",
      description: "Natural conversations with instant emotional understanding"
    },
    {
      icon: Zap,
      title: "Fast Processing",
      description: "Lightning-fast responses with real-time voice generation"
    },
    {
      icon: Users,
      title: "Multi-persona",
      description: "Switch between different personality modes"
    },
    {
      icon: Shield,
      title: "Privacy First",
      description: "Your data and conversations are completely private"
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
          Advanced Features
        </motion.h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mt-16">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              className="glass-morph p-6 rounded-2xl"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
            >
              <feature.icon className="w-12 h-12 text-neon-pink mb-4" />
              <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
              <p className="text-gray-300">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default FeaturesPage