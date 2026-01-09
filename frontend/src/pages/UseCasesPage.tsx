import React from 'react'
import { motion } from 'framer-motion'

const UseCasesPage: React.FC = () => {
  const useCases = [
    {
      icon: "🧠",
      title: "Mental Wellness",
      description: "Provide emotional support and mental health companionship through empathetic conversations",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      icon: "💭",
      title: "Memory Preservation",
      description: "Capture and preserve emotional memories and meaningful conversations over time",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      icon: "🤖",
      title: "Emotional AI Research",
      description: "Advance emotional intelligence in AI systems through natural conversation analysis",
      gradient: "from-green-500 to-teal-500"
    },
    {
      icon: "👥",
      title: "Virtual Companionship",
      description: "Offer meaningful companionship and emotional connection for those feeling isolated",
      gradient: "from-orange-500 to-red-500"
    },
    {
      icon: "🏥",
      title: "Therapeutic Support",
      description: "Assist therapists with emotional pattern analysis and conversation tracking",
      gradient: "from-indigo-500 to-purple-500"
    },
    {
      icon: "🎓",
      title: "Emotional Education",
      description: "Help users understand and manage their emotions through guided conversations",
      gradient: "from-yellow-500 to-orange-500"
    }
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black pt-20">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl font-bold text-white mb-4">
            Use Cases
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Discover how Swar AI's emotional intelligence transforms various aspects of human-computer interaction
          </p>
        </motion.div>

        {/* Use Cases Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto"
        >
          {useCases.map((useCase, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ scale: 1.05, y: -5 }}
              className="glass-morph rounded-2xl p-6 border border-white/10 hover:border-white/30 transition-all duration-300 group cursor-pointer"
            >
              {/* Icon */}
              <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${useCase.gradient} flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform duration-300`}>
                {useCase.icon}
              </div>
              
              {/* Content */}
              <h3 className="text-xl font-semibold text-white mb-3">
                {useCase.title}
              </h3>
              <p className="text-gray-300 leading-relaxed">
                {useCase.description}
              </p>
              
              {/* Hover Effect */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="text-center mt-16"
        >
          <div className="glass-morph rounded-2xl p-8 max-w-2xl mx-auto border border-white/10">
            <h2 className="text-2xl font-bold text-white mb-4">
              Ready to Experience Emotional AI?
            </h2>
            <p className="text-gray-300 mb-6">
              Start a conversation with Swar AI and discover the power of emotionally intelligent interactions
            </p>
            <div className="flex gap-4 justify-center">
              <a
                href="/text-chat"
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg font-semibold hover:scale-105 transition-all duration-300 shadow-lg shadow-purple-500/25"
              >
                💬 Start Text Chat
              </a>
              <a
                href="/voice-chat"
                className="glass-morph text-white px-6 py-3 rounded-lg font-semibold hover:scale-105 transition-all duration-300 border border-white/20"
              >
                🎤 Try Voice Lab
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default UseCasesPage