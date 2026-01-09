import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../contexts/SocketContext';
import { useEmotion } from '../contexts/EmotionContext';
import { useVoice } from '../contexts/VoiceContext';
import { ChatMessage } from '../types';

const ChatDashboard: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [conversationContext, setConversationContext] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { socket, isConnected } = useSocket();
  const { currentEmotion, setEmotion } = useEmotion();
  const { isRecording, audioLevel, startRecording, stopRecording, playAudio } = useVoice();

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Socket event handlers for human-like conversations
  useEffect(() => {
    if (!socket) return;

    const handleChatStream = (data: { token: string; messageId: string; currentText: string }) => {
      setMessages(prev => prev.map(msg => 
        msg.id === data.messageId 
          ? { ...msg, text: data.currentText }
          : msg
      ));
    };

    const handleChatComplete = (data: { messageId: string; text: string; emotion: any }) => {
      setMessages(prev => prev.map(msg =>
        msg.id === data.messageId
          ? { ...msg, text: data.text, emotion: data.emotion, isComplete: true }
          : msg
      ));
      
      // Update conversation context
      setConversationContext(prev => [...prev.slice(-4), data.text]);
    };

    const handleEmotionUpdate = (emotion: any) => {
      console.log('🎭 Emotion detected:', emotion.type, 'Confidence:', Math.round(emotion.confidence * 100) + '%');
      setEmotion(emotion);
    };

    const handleTyping = (data: { isTyping: boolean }) => {
      setIsTyping(data.isTyping);
    };

    const handleTTSStart = (data: { messageId: string }) => {
      console.log('🔊 TTS started for message:', data.messageId);
    };

    const handleTTSEnd = (data: { messageId: string; audioUrl: string }) => {
      setMessages(prev => prev.map(msg =>
        msg.id === data.messageId
          ? { ...msg, audioUrl: data.audioUrl }
          : msg
      ));
      
      // Auto-play the audio
      setTimeout(() => {
        playAudio(data.audioUrl);
      }, 500);
    };

    const handleVoiceProcessed = (data: { text: string; emotion: any; message: string }) => {
      console.log('🎤 Voice processed with emotion:', data.emotion.type);
      // Add the processed voice message to chat
      handleSendMessage(data.text);
      setIsUploading(false);
      
      // Show notification
      const notification = document.createElement('div');
      notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      notification.textContent = `✅ ${data.message}`;
      document.body.appendChild(notification);
      
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 3000);
    };

    const handleChatError = (data: { messageId: string; error: string }) => {
      console.error('❌ Chat error:', data.error);
      setMessages(prev => prev.map(msg =>
        msg.id === data.messageId
          ? { ...msg, text: "⚠️ Sorry, I'm having trouble responding right now. Please try again.", error: true }
          : msg
      ));
      setIsTyping(false);
    };

    // Register all event listeners
    socket.on('chat:stream', handleChatStream);
    socket.on('chat:complete', handleChatComplete);
    socket.on('emotion:update', handleEmotionUpdate);
    socket.on('chat:typing', handleTyping);
    socket.on('tts:start', handleTTSStart);
    socket.on('tts:end', handleTTSEnd);
    socket.on('voice:processed', handleVoiceProcessed);
    socket.on('chat:error', handleChatError);

    return () => {
      // Clean up event listeners
      socket.off('chat:stream', handleChatStream);
      socket.off('chat:complete', handleChatComplete);
      socket.off('emotion:update', handleEmotionUpdate);
      socket.off('chat:typing', handleTyping);
      socket.off('tts:start', handleTTSStart);
      socket.off('tts:end', handleTTSEnd);
      socket.off('voice:processed', handleVoiceProcessed);
      socket.off('chat:error', handleChatError);
    };
  }, [socket, setEmotion, playAudio]);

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

    // Update conversation context
    setConversationContext(prev => [...prev.slice(-4), text]);

    // Send to backend with conversation context
    socket.emit('chat:message', {
      text: text,
      messageId: userMessage.id,
      emotionContext: currentEmotion,
      context: conversationContext.join(' | ')
    });

    // Add AI response placeholder
    const aiMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      from: 'swar',
      text: '', // Start empty, will be filled by streaming
      emotion: { type: 'neutral', confidence: 1, intensity: 0.5, triggers: [] },
      timestamp: new Date(),
      isComplete: false
    };
    setMessages(prev => [...prev, aiMessage]);
  };

  const handleVoiceRecord = async () => {
    if (!socket) return;

    if (isRecording) {
      // Stop recording and process
      const audioBlob = await stopRecording();
      
      // Create a simple message for voice recording
      const voiceMessage: ChatMessage = {
        id: Date.now().toString(),
        from: 'user',
        text: '[Voice message recorded]',
        emotion: currentEmotion,
        timestamp: new Date(),
        isComplete: true,
        isVoiceMessage: true
      };

      setMessages(prev => [...prev, voiceMessage]);

      // Add AI response placeholder for voice
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        from: 'swar',
        text: '',
        emotion: { type: 'neutral', confidence: 1, intensity: 0.5, triggers: [] },
        timestamp: new Date(),
        isComplete: false
      };
      setMessages(prev => [...prev, aiMessage]);

      // Send voice data to backend (simulated for now)
      const simulatedText = "I just sent a voice message with emotional tone.";
      socket.emit('chat:message', {
        text: simulatedText,
        messageId: aiMessage.id,
        emotionContext: currentEmotion,
        isVoice: true
      });

    } else {
      startRecording();
    }
  };

  const handleVoiceUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && socket) {
      console.log('📁 Uploading voice file:', file.name);
      setIsUploading(true);
      
      // Send file info to backend
      socket.emit('voice:upload', {
        fileName: file.name,
        fileSize: file.size,
        timestamp: new Date().toISOString()
      });

      // Reset file input
      event.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      handleSendMessage(inputText);
      setInputText('');
    }
  };

  const getEmotionClass = () => {
    const classes = {
      happy: 'dynamic-bg-happy',
      sad: 'dynamic-bg-sad',
      angry: 'dynamic-bg-angry',
      calm: 'dynamic-bg-calm',
      fearful: 'dynamic-bg-fearful',
      neutral: 'dynamic-bg-neutral'
    };
    return classes[currentEmotion.type] || 'dynamic-bg-calm';
  };

  const getEmotionEmoji = (emotion: string) => {
    const emojis: { [key: string]: string } = {
      happy: '😄',
      sad: '😢',
      angry: '😠',
      calm: '😌',
      fearful: '😨',
      neutral: '😐'
    };
    return emojis[emotion] || '😐';
  };

  const getEmotionColor = (emotion: string) => {
    const colors = {
      happy: 'from-yellow-400 to-pink-500',
      sad: 'from-blue-400 to-cyan-400',
      angry: 'from-red-500 to-orange-500',
      calm: 'from-purple-500 to-indigo-400',
      fearful: 'from-purple-600 to-red-500',
      neutral: 'from-gray-500 to-gray-600'
    };
    return colors[emotion] || 'from-gray-500 to-gray-600';
  };

  const getMessageColor = (message: ChatMessage) => {
    if (message.from === 'user') {
      return 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg';
    }
    
    if (message.error) {
      return 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg';
    }
    
    return 'glass-morph text-white border border-white/10';
  };

  // Quick conversation starters
  const conversationStarters = [
    "I had a really tough day at work today",
    "I got some amazing news!",
    "I'm feeling a bit anxious about tomorrow",
    "Can you help me process something that happened?",
    "I'm really excited about a new project!"
  ];

  return (
    <div className={`min-h-screen pt-16 transition-all duration-1000 ${getEmotionClass()}`}>
      <div className="container mx-auto px-4 py-6">
        {/* Connection Status */}
        <div className="flex justify-between items-center mb-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-4"
          >
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
            <span className="text-white text-sm font-medium">
              {isConnected ? '🟢 Connected to Swar AI' : '🔴 Disconnected'}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-center"
          >
            <h2 className="text-2xl font-bold text-white">
              Swar is feeling <span className="text-gradient capitalize">{currentEmotion.type}</span>
              <span className="ml-2">{getEmotionEmoji(currentEmotion.type)}</span>
            </h2>
            <p className="text-gray-200 text-sm">
              {Math.round(currentEmotion.intensity * 100)}% intensity • {Math.round(currentEmotion.confidence * 100)}% confidence
            </p>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {/* Left Sidebar */}
          <div className="space-y-6">
            {/* Emotion Meter */}
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="glass-morph rounded-2xl p-6 border border-white/10"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <span className="w-2 h-2 bg-purple-400 rounded-full mr-2 animate-pulse"></span>
                Emotion Radar
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-300">Current Mood</span>
                    <span className="text-white font-semibold capitalize">{currentEmotion.type} {getEmotionEmoji(currentEmotion.type)}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3 mb-2">
                    <motion.div
                      className={`h-3 rounded-full bg-gradient-to-r ${getEmotionColor(currentEmotion.type)}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${currentEmotion.intensity * 100}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Intensity</span>
                    <span>{Math.round(currentEmotion.intensity * 100)}%</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {['happy', 'sad', 'angry', 'calm', 'fearful', 'neutral'].map(emotion => (
                    <motion.div
                      key={emotion}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`p-2 rounded text-center capitalize transition-all cursor-pointer ${
                        currentEmotion.type === emotion
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10'
                      }`}
                      onClick={() => setEmotion({ ...currentEmotion, type: emotion })}
                    >
                      {emotion}
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Quick Starters */}
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="glass-morph rounded-2xl p-6 border border-white/10"
            >
              <h3 className="text-lg font-semibold text-white mb-4">Quick Starters</h3>
              <div className="space-y-2">
                {conversationStarters.map((starter, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSendMessage(starter)}
                    className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all text-sm"
                  >
                    {starter}
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Voice Recording */}
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="glass-morph rounded-2xl p-6 border border-white/10"
            >
              <h3 className="text-lg font-semibold text-white mb-4">Voice Recording</h3>
              
              <div className="text-center space-y-4">
                {/* Recording Button */}
                <motion.button
                  onClick={handleVoiceRecord}
                  className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isRecording 
                      ? 'bg-red-500 hover:bg-red-600 scale-110 shadow-lg shadow-red-500/25' 
                      : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 shadow-lg shadow-purple-500/25'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isRecording ? (
                    <div className="w-8 h-8 bg-white rounded-sm animate-pulse" />
                  ) : (
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                      <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                    </svg>
                  )}
                </motion.button>

                {/* Recording Status */}
                <div>
                  {isRecording ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-center space-x-2 text-red-400">
                        <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                        <span className="text-sm font-medium">Recording... Click to stop</span>
                      </div>
                      
                      {/* Audio Visualizer */}
                      <div className="flex items-end justify-center space-x-1 h-8 mt-2">
                        {Array.from({ length: 15 }).map((_, i) => (
                          <motion.div
                            key={i}
                            className="w-1 bg-gradient-to-t from-purple-500 to-pink-500 rounded-t"
                            animate={{
                              height: `${Math.max(4, (audioLevel * 0.5) + (Math.sin(i * 0.8) * 20))}px`
                            }}
                            transition={{ duration: 0.1 }}
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-300 text-sm">
                      Click to record your voice
                    </p>
                  )}
                </div>

                {/* Instructions */}
                <div className="text-xs text-gray-400 space-y-1">
                  <p>🎙️ Speak clearly and naturally</p>
                  <p>😊 Swar will detect your emotions</p>
                  <p>⚡ Real-time contextual response</p>
                </div>
              </div>
            </motion.div>

            {/* Voice File Upload */}
            <motion.div
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="glass-morph rounded-2xl p-6 border border-white/10"
            >
              <h3 className="text-lg font-semibold text-white mb-4">Upload Voice File</h3>
              
              <div className="space-y-4">
                <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                  isUploading 
                    ? 'border-green-400 bg-green-400/10' 
                    : 'border-white/20 hover:border-purple-400 cursor-pointer'
                }`}>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleVoiceUpload}
                    className="hidden"
                    id="voice-upload"
                    disabled={isUploading}
                  />
                  <label htmlFor="voice-upload" className={`cursor-pointer ${isUploading ? 'pointer-events-none' : ''}`}>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 ${
                      isUploading 
                        ? 'bg-green-500 animate-pulse' 
                        : 'bg-gradient-to-r from-blue-500 to-cyan-500'
                    }`}>
                      {isUploading ? (
                        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                      )}
                    </div>
                    <p className="text-white font-medium mb-1">
                      {isUploading ? 'Processing Audio...' : 'Upload Audio File'}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {isUploading ? 'Analyzing emotions...' : 'MP3, WAV, or M4A files'}
                    </p>
                  </label>
                </div>

                <div className="text-xs text-gray-400 space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span>Upload pre-recorded audio</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span>Emotion detection from audio</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                    <span>Contextual responses</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Main Chat Area */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="glass-morph rounded-2xl h-[600px] flex flex-col border border-white/10 shadow-2xl"
            >
              {/* Chat Header */}
              <div className="p-4 border-b border-white/10 bg-black/20">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white">Chat with Swar AI</h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <div className={`w-2 h-2 rounded-full ${
                        currentEmotion.type === 'happy' ? 'bg-green-400' : 
                        currentEmotion.type === 'sad' ? 'bg-blue-400' : 
                        currentEmotion.type === 'angry' ? 'bg-red-400' : 
                        currentEmotion.type === 'fearful' ? 'bg-orange-400' : 'bg-purple-400'
                      }`} />
                      <span className="text-sm text-gray-300">
                        {isTyping ? 'Swar is typing...' : `Swar is ${currentEmotion.type} ${getEmotionEmoji(currentEmotion.type)}`}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    {conversationContext.length > 0 && `Context: ${conversationContext.length} messages`}
                  </div>
                </div>
              </div>

              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-transparent to-black/10">
                {messages.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center text-gray-400 py-12"
                  >
                    <div className="text-6xl mb-4">👋</div>
                    <p className="text-lg mb-2 text-white">Welcome to Swar AI!</p>
                    <p className="text-sm mb-6">Start a conversation to experience human-like AI responses</p>
                    <div className="flex flex-wrap justify-center gap-2 max-w-md mx-auto">
                      {conversationStarters.slice(0, 3).map((starter, index) => (
                        <motion.button
                          key={index}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleSendMessage(starter)}
                          className="px-3 py-2 text-xs bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all"
                        >
                          {starter.substring(0, 20)}...
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}

                <AnimatePresence>
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -20, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      className={`flex ${message.from === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] rounded-2xl p-4 relative ${getMessageColor(message)}`}>
                        {message.isVoiceMessage && (
                          <div className="flex items-center space-x-2 mb-2">
                            <div className="w-4 h-4 bg-purple-400 rounded-full animate-pulse"></div>
                            <span className="text-xs text-white/70">Voice message</span>
                          </div>
                        )}
                        
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">
                          {message.text}
                          {!message.isComplete && message.from === 'swar' && (
                            <span className="inline-block w-2 h-4 bg-white/50 ml-1 animate-pulse"></span>
                          )}
                        </p>
                        
                        {message.emotion && message.from === 'swar' && !message.error && (
                          <div className="flex items-center space-x-2 mt-2">
                            <span className="text-xs opacity-70 flex items-center">
                              <span className="mr-1">{getEmotionEmoji(message.emotion.type)}</span>
                              {message.emotion.type}
                            </span>
                            <span className="text-xs opacity-50">
                              {Math.round(message.emotion.confidence * 100)}% confident
                            </span>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between mt-2">
                          <div className="text-xs opacity-60">
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          {message.audioUrl && (
                            <button
                              onClick={() => playAudio(message.audioUrl!)}
                              className="text-xs opacity-70 hover:opacity-100 transition-opacity flex items-center space-x-1"
                            >
                              <span>🔊</span>
                              <span>Play</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Typing Indicator */}
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="flex justify-start"
                  >
                    <div className="glass-morph rounded-2xl p-4 text-white border border-white/10">
                      <div className="flex items-center space-x-3">
                        <div className="flex space-x-1">
                          <motion.div
                            className="w-2 h-2 bg-purple-400 rounded-full"
                            animate={{ y: [0, -8, 0] }}
                            transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                          />
                          <motion.div
                            className="w-2 h-2 bg-pink-400 rounded-full"
                            animate={{ y: [0, -8, 0] }}
                            transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                          />
                          <motion.div
                            className="w-2 h-2 bg-blue-400 rounded-full"
                            animate={{ y: [0, -8, 0] }}
                            transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                          />
                        </div>
                        <span className="text-sm text-gray-300">Swar is crafting a response...</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <form onSubmit={handleSubmit} className="p-4 border-t border-white/10 bg-black/20">
                <div className="flex space-x-3">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Share your thoughts... (Try emotional conversations)"
                    className="flex-1 glass-morph border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    disabled={isTyping}
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || isTyping}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl px-6 py-3 font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 shadow-lg shadow-purple-500/25 flex items-center space-x-2"
                  >
                    <span>Send</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-2 text-center">
                  💡 Swar remembers conversation context and provides human-like responses
                </p>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatDashboard;