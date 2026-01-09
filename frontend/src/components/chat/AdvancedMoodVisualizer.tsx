import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useEmotion } from '../../contexts/EmotionContext';

const AdvancedMoodVisualizer: React.FC = () => {
  const { currentEmotion } = useEmotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const time = Date.now() * 0.001;
      
      const colors = {
        happy: ['#ffeb3b', '#ff4081'],
        sad: ['#2196f3', '#03a9f4'],
        angry: ['#f44336', '#ff5722'],
        calm: ['#673ab7', '#9c27b0']
      };

      const emotionColors = colors[currentEmotion.type] || colors.calm;

      // Draw emotion waves
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.strokeStyle = emotionColors[i % emotionColors.length];
        ctx.lineWidth = 2;
        
        for (let x = 0; x < canvas.width; x++) {
          const y = canvas.height / 2 + Math.sin(x * 0.02 + time * 2 + i) * 20 * currentEmotion.intensity;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const animate = () => {
      draw();
      requestAnimationFrame(animate);
    };

    animate();
  }, [currentEmotion]);

  const getEmotionEmoji = (emotion: string) => {
    const emojis: { [key: string]: string } = {
      happy: '😄',
      sad: '😢',
      angry: '😠',
      calm: '😌',
      neutral: '😐'
    };
    return emojis[emotion] || '😐';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-morph rounded-2xl p-6"
    >
      <h3 className="text-lg font-semibold text-white mb-4">Live Emotion</h3>
      
      <div className="relative h-32 mb-4">
        <canvas ref={canvasRef} className="w-full h-full rounded-lg" />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            key={currentEmotion.type}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-3xl"
          >
            {getEmotionEmoji(currentEmotion.type)}
          </motion.div>
        </div>
      </div>

      <div className="text-center">
        <p className="text-white font-semibold capitalize">{currentEmotion.type}</p>
        <p className="text-gray-400 text-sm">
          {Math.round(currentEmotion.intensity * 100)}% intensity
        </p>
      </div>
    </motion.div>
  );
};

export default AdvancedMoodVisualizer;