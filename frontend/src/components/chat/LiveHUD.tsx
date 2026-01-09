import React from 'react';
import { motion } from 'framer-motion';
import { EmotionData } from '../../types';

interface LiveHUDProps {
  emotion: EmotionData;
  startTime: Date;
  isConnected: boolean;
  messageCount: number;
}

const LiveHUD: React.FC<LiveHUDProps> = ({ emotion, startTime, isConnected, messageCount }) => {
  const getDuration = () => {
    const diff = new Date().getTime() - startTime.getTime();
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-morph rounded-xl p-4 mb-6"
    >
      <div className="flex justify-between items-center text-sm">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
            <span className="text-gray-300">{isConnected ? 'Live' : 'Offline'}</span>
          </div>
          
          <div className="text-gray-300">
            ⏱️ {getDuration()}
          </div>
          
          <div className="text-gray-300">
            💬 {messageCount} messages
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className="text-gray-300">Mood:</span>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${
            emotion.type === 'happy' ? 'bg-yellow-500/20 text-yellow-300' :
            emotion.type === 'sad' ? 'bg-blue-500/20 text-blue-300' :
            emotion.type === 'angry' ? 'bg-red-500/20 text-red-300' :
            'bg-purple-500/20 text-purple-300'
          }`}>
            {emotion.type}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default LiveHUD;