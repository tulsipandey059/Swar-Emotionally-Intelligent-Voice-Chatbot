import React from 'react';
import { motion } from 'framer-motion';
import { ChatMessage } from '../../types';

interface MemorySphereProps {
  messages: ChatMessage[];
}

const MemorySphere: React.FC<MemorySphereProps> = ({ messages }) => {
  const emotionalMessages = messages.filter(msg => 
    msg.emotion.intensity > 0.3 && msg.emotion.type !== 'neutral'
  ).slice(-8);

  return (
    <div className="glass-morph rounded-2xl p-6 h-full">
      <h3 className="text-lg font-semibold text-white mb-4">Memory Sphere</h3>
      
      <div className="grid grid-cols-2 gap-3 h-64 overflow-y-auto">
        {emotionalMessages.map((message, index) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className={`p-3 rounded-lg text-xs ${
              message.emotion.type === 'happy' ? 'bg-yellow-500/20' :
              message.emotion.type === 'sad' ? 'bg-blue-500/20' :
              message.emotion.type === 'angry' ? 'bg-red-500/20' :
              'bg-purple-500/20'
            }`}
          >
            <p className="text-white truncate">{message.text.slice(0, 30)}...</p>
            <div className="flex justify-between items-center mt-1">
              <span className="text-gray-400 text-xs">
                {message.emotion.type}
              </span>
              <span className="text-gray-400 text-xs">
                {Math.round(message.emotion.intensity * 100)}%
              </span>
            </div>
          </motion.div>
        ))}
        
        {emotionalMessages.length === 0 && (
          <div className="col-span-2 flex items-center justify-center h-32 text-gray-400">
            No emotional memories yet
          </div>
        )}
      </div>
    </div>
  );
};

export default MemorySphere;