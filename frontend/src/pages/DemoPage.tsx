import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Square, Volume2, Zap, Brain, Mic, MessageCircle, ArrowRight, Users, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DemoPage: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeDemo, setActiveDemo] = useState<string | null>(null);
  const navigate = useNavigate();

  const features = [
    {
      id: 'voice-chat',
      title: 'Voice Analysis Lab',
      description: 'Record your voice or upload samples to analyze emotions and get AI insights',
      duration: 'Interactive',
      icon: Mic,
      color: 'from-purple-500 to-pink-500',
      route: '/voice-chat',
      capabilities: ['Voice Recording', 'Emotion Analysis', 'Audio Upload', 'Real-time Processing']
    },
    {
      id: 'text-chat',
      title: 'AI Text Chat',
      description: 'Have meaningful conversations with emotional intelligence and voice responses',
      duration: 'Live',
      icon: MessageCircle,
      color: 'from-blue-500 to-cyan-500',
      route: '/text-chat',
      capabilities: ['Emotional Responses', 'Voice Cloning', 'Context Memory', 'Real-time Streaming']
    },
    {
      id: 'emotion-ai',
      title: 'Emotion Intelligence',
      description: 'Advanced emotion detection and empathetic responses powered by AI',
      duration: 'Always On',
      icon: Heart,
      color: 'from-green-500 to-emerald-500',
      route: '/voice-chat',
      capabilities: ['Real-time Detection', 'Emotion Mapping', 'Personalized Responses', 'Progress Tracking']
    }
  ];

  const testimonials = [
    {
      name: "Sarah M.",
      role: "Therapy Patient",
      content: "The voice analysis helped me understand my anxiety patterns better than any traditional therapy session.",
      emotion: "Calm"
    },
    {
      name: "James K.",
      role: "Content Creator", 
      content: "The voice cloning feature is incredible! My AI assistant now speaks exactly like me.",
      emotion: "Excited"
    },
    {
      name: "Dr. Lisa R.",
      role: "Psychologist",
      content: "This technology is revolutionizing how we approach emotional intelligence in mental health.",
      emotion: "Impressed"
    }
  ];

  const handlePlayDemo = (demoId: string) => {
    setActiveDemo(demoId);
    setIsPlaying(true);
    
    setTimeout(() => {
      setIsPlaying(false);
      setActiveDemo(null);
    }, 3000);
  };

  const handleNavigate = (route: string) => {
    navigate(route);
  };

  const handleStopDemo = () => {
    setIsPlaying(false);
    setActiveDemo(null);
  };

  return (
    <div className="min-h-screen pt-20 dynamic-bg-calm">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-gradient">
            Experience Swar AI
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
            Discover the future of emotional AI through interactive demonstrations and real features
          </p>
          
          {/* Quick Action Buttons */}
          <div className="flex flex-wrap justify-center gap-4">
            <motion.button
              onClick={() => navigate('/voice-chat')}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-xl font-semibold hover:scale-105 transition-transform flex items-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Mic className="w-5 h-5 mr-2" />
              Try Voice Lab
            </motion.button>
            
            <motion.button
              onClick={() => navigate('/text-chat')}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-8 py-4 rounded-xl font-semibold hover:scale-105 transition-transform flex items-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Start Chatting
            </motion.button>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const isActive = activeDemo === feature.id;
            
            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                className={`glass-morph rounded-2xl p-6 border-2 transition-all duration-300 ${
                  isActive 
                    ? 'border-purple-500 shadow-2xl shadow-purple-500/25' 
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                {/* Icon */}
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${feature.color} flex items-center justify-center mb-4`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>

                {/* Content */}
                <h3 className="text-xl font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-300 mb-4 text-sm leading-relaxed">
                  {feature.description}
                </p>

                {/* Capabilities */}
                <div className="mb-4">
                  <h4 className="text-white text-sm font-semibold mb-2">Capabilities:</h4>
                  <div className="flex flex-wrap gap-1">
                    {feature.capabilities.map((capability, idx) => (
                      <span 
                        key={idx}
                        className="text-xs bg-white/10 text-white/80 px-2 py-1 rounded-full"
                      >
                        {capability}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Demo Info */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-400 text-sm">⏱️ {feature.duration}</span>
                  <span className="text-green-400 text-sm font-medium">● Live</span>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <motion.button
                    onClick={() => handleNavigate(feature.route)}
                    className="flex-1 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:scale-105"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Try Now
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </motion.button>

                  <motion.button
                    onClick={() => isActive ? handleStopDemo() : handlePlayDemo(feature.id)}
                    className="glass-morph p-3 rounded-lg hover:bg-white/10 transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {isActive ? (
                      <Square className="w-4 h-4 text-red-400" />
                    ) : (
                      <Play className="w-4 h-4 text-white" />
                    )}
                  </motion.button>
                </div>

                {/* Progress Bar */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4"
                    >
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <motion.div
                          className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 3, ease: 'linear' }}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-2 text-center">
                        Demo preview playing...
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* How It Works */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-morph rounded-2xl p-8 mb-12 max-w-4xl mx-auto border border-purple-500/30"
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">
              How Swar AI Works
            </h2>
            <p className="text-gray-300">
              A seamless integration of cutting-edge AI technologies for emotional intelligence
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              { 
                step: '1', 
                title: 'Voice Input', 
                desc: 'Record or upload voice samples',
                icon: Mic
              },
              { 
                step: '2', 
                title: 'AI Processing', 
                desc: 'Real-time emotion analysis',
                icon: Brain
              },
              { 
                step: '3', 
                title: 'Voice Cloning', 
                desc: 'Learn and replicate voice patterns',
                icon: Users
              },
              { 
                step: '4', 
                title: 'Emotional Response', 
                desc: 'Context-aware AI conversations',
                icon: Heart
              }
            ].map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                  className="text-center p-6 rounded-lg bg-white/5 border border-white/10"
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="w-6 h-6 rounded-full bg-purple-500 text-white text-xs flex items-center justify-center mx-auto mb-2">
                    {step.step}
                  </div>
                  <h3 className="text-white font-semibold mb-2">{step.title}</h3>
                  <p className="text-gray-400 text-sm">{step.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        
        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="text-center mt-12"
        >
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Experience Emotional AI?
          </h2>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Join thousands of users who have discovered the power of voice-based emotional intelligence
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <motion.button
              onClick={() => navigate('/voice-chat')}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-xl font-semibold hover:scale-105 transition-transform"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Start with Voice Lab
            </motion.button>
            <motion.button
              onClick={() => navigate('/text-chat')}
              className="bg-white/10 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/20 transition-colors border border-white/20"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Try Text Chat
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DemoPage;