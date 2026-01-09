import React from 'react';
import { useEmotion } from '../../contexts/EmotionContext';

const LivingBackground: React.FC = () => {
  const { currentEmotion } = useEmotion();

  const getGradient = () => {
    const gradients = {
      happy: 'linear-gradient(45deg, #ffeb3b, #ff4081, #ff9800)',
      sad: 'linear-gradient(45deg, #2196f3, #03a9f4, #00bcd4)',
      angry: 'linear-gradient(45deg, #f44336, #ff5722, #d32f2f)',
      calm: 'linear-gradient(45deg, #673ab7, #9c27b0, #3f51b5)',
      neutral: 'linear-gradient(45deg, #607d8b, #795548, #9e9e9e)'
    };
    return gradients[currentEmotion.type] || gradients.neutral;
  };

  return (
    <div 
      className="fixed inset-0 -z-10 transition-all duration-1000"
      style={{
        background: getGradient(),
        backgroundSize: '400% 400%',
        animation: 'gradientShift 8s ease infinite'
      }}
    />
  );
};

export default LivingBackground;