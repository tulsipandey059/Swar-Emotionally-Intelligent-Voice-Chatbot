// src/components/TextChatPage.tsx - COMPLETE FIXED VERSION
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../contexts/SocketContext';
import { useEmotion } from '../contexts/EmotionContext';
import { Volume2, Play, Square, Send, Loader2, Smile, Frown, Meh, AlertTriangle, Zap, Heart } from 'lucide-react';

interface ChatMessage {
  id: string;
  from: 'user' | 'swar';
  text: string;
  emotion: any;
  timestamp: Date;
  isComplete: boolean;
  error?: boolean;
  audioUrl?: string;
  useManualAudio?: boolean;
}

const emotionConfig = {
  happy: {
    emoji: '😄',
    color: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
    glow: 'shadow-green-500/20',
    icon: Smile,
    bgColor: 'from-green-500 to-emerald-500'
  },
  sad: {
    emoji: '😢',
    color: 'from-blue-500/20 to-indigo-500/20 border-blue-500/30',
    glow: 'shadow-blue-500/20',
    icon: Frown,
    bgColor: 'from-blue-500 to-indigo-500'
  },
  angry: {
    emoji: '😠',
    color: 'from-red-500/20 to-orange-500/20 border-red-500/30',
    glow: 'shadow-red-500/20',
    icon: AlertTriangle,
    bgColor: 'from-red-500 to-orange-500'
  },
  neutral: {
    emoji: '😐',
    color: 'from-slate-500/20 to-gray-500/20 border-slate-500/30',
    glow: 'shadow-slate-500/20',
    icon: Meh,
    bgColor: 'from-slate-500 to-gray-500'
  },
  fearful: {
    emoji: '😨',
    color: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30',
    glow: 'shadow-yellow-500/20',
    icon: Zap,
    bgColor: 'from-yellow-500 to-amber-500'
  },
  love: {
    emoji: '❤️',
    color: 'from-pink-500/20 to-rose-500/20 border-pink-500/30',
    glow: 'shadow-pink-500/20',
    icon: Heart,
    bgColor: 'from-pink-500 to-rose-500'
  },
  surprised: {
    emoji: '😲',
    color: 'from-purple-500/20 to-violet-500/20 border-purple-500/30',
    glow: 'shadow-purple-500/20',
    icon: Heart,
    bgColor: 'from-purple-500 to-violet-500'
  },
  disgust: {
    emoji: '😖',
    color: 'from-green-600/20 to-lime-500/20 border-green-600/30',
    glow: 'shadow-green-500/20',
    icon: AlertTriangle,
    bgColor: 'from-green-600 to-lime-500'
  },
  calm: {
    emoji: '😌',
    color: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30',
    glow: 'shadow-cyan-500/20',
    icon: Meh,
    bgColor: 'from-cyan-500 to-blue-500'
  }
};

const quickStarters = [
  "I'm feeling happy today!",
  "I'm feeling sad today.",
  "I'm really angry right now.",
  "I'm feeling calm today.",
  "I'm scared about my presentation.",
  "I'm okay, just normal today.",
  "I really love someone.",
  "You won't believe it — I got selected!",
  "Ugh, the food in the cafeteria was awful today.",
  "I got good marks in my exams!",
  "I didn't score well in my exams.",
  "My project partner didn't do their part."
];

const TextChatPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState<number>(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const ttsIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const { socket, isConnected } = useSocket();
  const { currentEmotion, setEmotion } = useEmotion();

  // Browser TTS function (ONLY as fallback)
  const speakText = (text: string): boolean => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      const voices = speechSynthesis.getVoices();
      const preferredVoices = voices.filter(voice => 
        voice.name.includes('Google') || 
        voice.name.includes('Natural') ||
        voice.name.includes('Samantha') ||
        voice.name.includes('Alex') ||
        voice.lang.includes('en-US')
      );
      
      if (preferredVoices.length > 0) {
        utterance.voice = preferredVoices[0];
      }
      
      utterance.onend = () => {
        setPlayingAudio(null);
        setAudioProgress(0);
        if (ttsIntervalRef.current) {
          clearInterval(ttsIntervalRef.current);
          ttsIntervalRef.current = null;
        }
      };

      utterance.onerror = () => {
        setPlayingAudio(null);
        setAudioProgress(0);
        if (ttsIntervalRef.current) {
          clearInterval(ttsIntervalRef.current);
          ttsIntervalRef.current = null;
        }
      };
      
      speechSynthesis.speak(utterance);
      return true;
    }
    return false;
  };

  useEffect(() => {
    return () => {
      if (ttsIntervalRef.current) clearInterval(ttsIntervalRef.current);
      speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    const handleChatComplete = (data: { 
      messageId: string; 
      text: string; 
      emotion: any; 
      audioUrl?: string;
      useManualAudio?: boolean;
    }) => {
      setMessages(prev => prev.map(msg =>
        msg.id === data.messageId
          ? { 
              ...msg, 
              text: data.text, 
              emotion: data.emotion, 
              isComplete: true, 
              audioUrl: data.audioUrl,
              useManualAudio: data.useManualAudio
            }
          : msg
      ));
      setEmotion(data.emotion);
      setIsTyping(false);
    };

    const handleEmotionUpdate = (emotion: any) => {
      setEmotion(emotion);
    };

    const handleTyping = (data: { isTyping: boolean }) => {
      setIsTyping(data.isTyping);
    };

    const handleChatError = (data: { messageId: string; error: string }) => {
      setMessages(prev => prev.map(msg =>
        msg.id === data.messageId
          ? { ...msg, text: `⚠️ ${data.error}`, error: true }
          : msg
      ));
      setIsTyping(false);
    };

    socket.on('chat:complete', handleChatComplete);
    socket.on('emotion:update', handleEmotionUpdate);
    socket.on('chat:typing', handleTyping);
    socket.on('chat:error', handleChatError);

    return () => {
      socket.off('chat:complete', handleChatComplete);
      socket.off('emotion:update', handleEmotionUpdate);
      socket.off('chat:typing', handleTyping);
      socket.off('chat:error', handleChatError);
    };
  }, [socket, setEmotion]);

  const detectEmotionFromText = (text: string): string => {
    const lowerText = text.toLowerCase().trim();
    
    if (lowerText.includes('happy') || lowerText.includes('good marks') || lowerText.includes('congrat') || lowerText.includes('selected')) {
      return 'happy';
    }
    if (lowerText.includes('sad') || lowerText.includes("didn't score") || lowerText.includes('fail') || lowerText.includes('hurt')) {
      return 'sad';
    }
    if (lowerText.includes('angry') || lowerText.includes('frustrated') || lowerText.includes('annoyed') || lowerText.includes('project partner')) {
      return 'angry';
    }
    if (lowerText.includes('scared') || lowerText.includes('nervous') || lowerText.includes('presentation') || lowerText.includes('afraid')) {
      return 'fearful';
    }
    if (lowerText.includes('calm') || lowerText.includes('peaceful') || lowerText.includes('meditating') || lowerText.includes('relaxed')) {
      return 'calm';
    }
    if (lowerText.includes('love') || lowerText.includes('someone') || lowerText.includes('special person')) {
      return 'love';
    }
    if (lowerText.includes('surprised') || lowerText.includes('selected') || lowerText.includes("didn't expect") || lowerText.includes('believe')) {
      return 'surprised';
    }
    if (lowerText.includes('disgust') || lowerText.includes('awful') || lowerText.includes('gross') || lowerText.includes('tasted bad') || lowerText.includes('cafeteria')) {
      return 'disgust';
    }
    
    return 'neutral';
  };

  const handleSendMessage = (text: string) => {
    if (!socket || !text.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      from: 'user',
      text: text,
      emotion: currentEmotion,
      timestamp: new Date(),
      isComplete: true
    };

    setMessages(prev => [...prev, userMessage]);

    const aiMessageId = `${userMessage.id}-ai`;
    const detectedEmotion = detectEmotionFromText(text);
    
    const aiMessage: ChatMessage = {
      id: aiMessageId,
      from: 'swar',
      text: "Thinking...",
      emotion: { 
        type: detectedEmotion, 
        confidence: 1, 
        intensity: 0.8,
        color: emotionConfig[detectedEmotion]?.color || emotionConfig.neutral.color,
        emoji: emotionConfig[detectedEmotion]?.emoji || emotionConfig.neutral.emoji
      },
      timestamp: new Date(),
      isComplete: false
    };
    
    setMessages(prev => [...prev, aiMessage]);
    
    const voiceId = localStorage.getItem('clonedVoiceId');
    const userId = localStorage.getItem('userId') || `user_${Date.now()}`;
    
    socket.emit('chat:message', {
      text: text,
      messageId: aiMessageId,
      emotionContext: { 
        type: detectedEmotion, 
        confidence: 1, 
        intensity: 0.8 
      },
      useVoiceClone: true,
      voiceId,
      userId
    });
  };

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (inputText.trim()) {
      handleSendMessage(inputText);
      setInputText('');
    }
  };

  // COMPLETELY FIXED AUDIO PLAYBACK FUNCTION
  const playAudio = async (audioUrl: string | undefined, messageId: string, text: string) => {
    // Stop any currently playing audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    speechSynthesis.cancel();
    
    if (ttsIntervalRef.current) {
      clearInterval(ttsIntervalRef.current);
      ttsIntervalRef.current = null;
    }

    setPlayingAudio(messageId);
    setAudioProgress(0);

    console.log('🎵 Attempting to play manual audio:', audioUrl);

    // If we have a manual audio URL, try to play it
    if (audioUrl) {
      try {
        // Add timestamp to prevent caching and ensure fresh load
        const audioUrlWithTimestamp = `${audioUrl}?t=${Date.now()}`;
        console.log('🔊 Loading audio from:', audioUrlWithTimestamp);

        // Create new audio element
        const audio = new Audio();
        audioRef.current = audio;

        // Set up event listeners
        audio.onloadeddata = () => {
          console.log('✅ Manual audio loaded successfully, duration:', audio.duration);
        };

        audio.oncanplaythrough = () => {
          console.log('✅ Audio can play through');
        };

        audio.ontimeupdate = () => {
          if (audio.duration) {
            const progress = (audio.currentTime / audio.duration) * 100;
            setAudioProgress(progress);
          }
        };

        audio.onended = () => {
          console.log('✅ Manual audio finished playing');
          setPlayingAudio(null);
          setAudioProgress(0);
          audioRef.current = null;
        };

        audio.onerror = (e) => {
          console.error('❌ Manual audio error:', e);
          console.log('🔄 Falling back to TTS');
          // If manual audio fails, fallback to TTS
          fallbackToTTS(text, messageId);
        };

        // Set source and play
        audio.src = audioUrlWithTimestamp;
        audio.preload = 'auto';
        
        try {
          await audio.play();
          console.log('✅ Manual audio started playing successfully');
        } catch (playError) {
          console.error('❌ Audio play failed:', playError);
          fallbackToTTS(text, messageId);
        }

      } catch (error) {
        console.error('❌ Manual audio setup failed:', error);
        fallbackToTTS(text, messageId);
      }
    } else {
      // No audio URL, use TTS directly
      fallbackToTTS(text, messageId);
    }
  };

  // Fallback to TTS if manual audio fails
  const fallbackToTTS = (text: string, messageId: string) => {
    console.log('🔤 Using TTS fallback for text:', text);
    
    if (speakText(text)) {
      const words = text.split(' ').length;
      const estimatedDuration = Math.max(2000, (words / 3) * 1000);
      
      let progress = 0;
      ttsIntervalRef.current = setInterval(() => {
        progress += 100;
        const newProgress = Math.min(100, (progress / estimatedDuration) * 100);
        setAudioProgress(newProgress);
        
        if (progress >= estimatedDuration || !speechSynthesis.speaking) {
          if (ttsIntervalRef.current) {
            clearInterval(ttsIntervalRef.current);
            ttsIntervalRef.current = null;
          }
          if (progress >= estimatedDuration) {
            setPlayingAudio(null);
            setAudioProgress(0);
          }
        }
      }, 100);
    } else {
      setPlayingAudio(null);
      setAudioProgress(0);
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    speechSynthesis.cancel();
    
    if (ttsIntervalRef.current) {
      clearInterval(ttsIntervalRef.current);
      ttsIntervalRef.current = null;
    }
    
    setPlayingAudio(null);
    setAudioProgress(0);
  };

  const EmotionIcon = ({ emotion }: { emotion: string | null }) => {
    if (!emotion) return null;
    const config = emotionConfig[emotion] || emotionConfig.neutral;
    const IconComponent = config.icon;
    return <IconComponent className="w-4 h-4" />;
  };

  const MessageBubble = ({ message, onPlayAudio, playingAudio, audioProgress }: { 
    message: ChatMessage; 
    onPlayAudio: (audioUrl: string | undefined, messageId: string, text: string) => void;
    playingAudio: string | null;
    audioProgress: number;
  }) => {
    const emotionType = message.emotion?.type || 'neutral';
    const config = emotionConfig[emotionType] || emotionConfig.neutral;
    const IconComponent = config.icon;

    return (
      <div className={`flex ${message.from === 'user' ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-[80%] rounded-2xl p-4 ${
          message.from === 'user' 
            ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg' 
            : `bg-gradient-to-r ${config.color} backdrop-blur-sm border text-white ${config.glow} shadow-lg`
        } ${message.error ? 'bg-gradient-to-r from-red-500 to-orange-500' : ''}`}>
          
          <p className="text-sm whitespace-pre-wrap leading-relaxed mb-3">
            {message.text}
          </p>
          
          {message.from === 'swar' && message.isComplete && (
            <div className="space-y-2">
              {playingAudio === message.id && (
                <div className="w-full bg-gray-700 rounded-full h-1">
                  <motion.div
                    className="h-1 rounded-full bg-gradient-to-r from-green-400 to-blue-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${audioProgress}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
              )}
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <IconComponent className="w-4 h-4" />
                  <span className="text-xs opacity-75 capitalize">
                    {config.emoji} {emotionType}
                  </span>
                  <span className="text-xs text-gray-400">
                    {message.useManualAudio ? 'Your Audio' : 'TTS Voice'}
                    {playingAudio === message.id ? ' - Playing...' : ''}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  {playingAudio === message.id ? (
                    <button
                      onClick={stopAudio}
                      className="flex items-center space-x-1 text-xs bg-red-500/20 hover:bg-red-500/30 text-red-300 px-3 py-1.5 rounded-lg transition-colors border border-red-500/30"
                    >
                      <Square className="w-3 h-3" />
                      <span>Stop</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onPlayAudio(message.audioUrl, message.id, message.text)}
                      className="flex items-center space-x-1 text-xs bg-green-500/20 hover:bg-green-500/30 text-green-300 px-3 py-1.5 rounded-lg transition-colors border border-green-500/30"
                    >
                      <Play className="w-3 h-3" />
                      <span>Speak</span>
                    </button>
                  )}
                </div>
              </div>
              
              {message.useManualAudio && message.audioUrl && (
                <div className="flex items-center space-x-2 mt-1">
                  <Volume2 className="w-3 h-3 text-blue-400" />
                  <span className="text-xs text-blue-400">Using your recorded voice</span>
                </div>
              )}
            </div>
          )}
          
          <div className="text-xs opacity-60 mt-2 text-right">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-4xl mx-auto h-screen flex flex-col">
        <div className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700/50 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Volume2 className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Swar AI Chat</h1>
              <p className="text-sm text-slate-400">With Your Recorded Voice</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-slate-400">{isConnected ? 'Connected' : 'Disconnected'}</span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400 text-lg mb-4">Start a conversation!</p>
              <p className="text-slate-500 text-sm">Your messages will be analyzed for emotion</p>
              <p className="text-slate-500 text-xs mt-2">🎵 Each response has your recorded voice</p>
              
              <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto mt-6">
                {quickStarters.map((starter, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSendMessage(starter)}
                    disabled={!isConnected}
                    className={`px-3 py-2 text-xs rounded-lg text-white transition-all border ${
                      !isConnected ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/20'
                    } bg-slate-800/50 border-slate-600/50 hover:border-blue-500/50`}
                  >
                    {starter.substring(0, 30)}...
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence>
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                onPlayAudio={playAudio}
                playingAudio={playingAudio}
                audioProgress={audioProgress}
              />
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex justify-start"
            >
              <div className="bg-white/5 rounded-2xl p-4 text-white border border-white/10">
                <div className="flex items-center space-x-3">
                  <div className="flex space-x-1">
                    <motion.div
                      className="w-2 h-2 bg-blue-400 rounded-full"
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-cyan-400 rounded-full"
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-purple-400 rounded-full"
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                    />
                  </div>
                  <span className="text-sm text-gray-400">AI is thinking...</span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-slate-800/50 backdrop-blur-sm border-t border-slate-700/50">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isConnected ? "Type your message..." : "Connecting to server..."}
              className="flex-1 bg-slate-700/50 text-white placeholder-slate-400 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all duration-200"
              disabled={isTyping || !isConnected}
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isTyping || !isConnected}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TextChatPage;