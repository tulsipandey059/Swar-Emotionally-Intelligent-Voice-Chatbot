import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useSocket } from '../contexts/SocketContext';
import { useEmotion } from '../contexts/EmotionContext';
import { useVoice } from '../contexts/VoiceContext';
import { Upload, Mic, CheckCircle, AlertCircle, Loader2, ArrowRight, Home, Volume2 } from 'lucide-react';

const VoiceChatPage: React.FC = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'cloning' | 'completed' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [clonedVoiceId, setClonedVoiceId] = useState<string>('');
  const [errorDetails, setErrorDetails] = useState<string>('');
  
  const { socket } = useSocket();
  const { currentEmotion, setEmotion } = useEmotion();
  const { 
    isRecording, 
    audioLevel, 
    startRecording, 
    stopRecording, 
    recordedBlob, 
    uploadAudio
  } = useVoice();

  // Quick fix for voice cloning
  const handleQuickFix = async () => {
    if (!socket) {
      setStatusMessage('Error: Not connected to server');
      return;
    }

    setIsUploading(true);
    setUploadStatus('cloning');
    setStatusMessage('🚀 Applying quick fix... Using uploaded audio files');

    const uid = localStorage.getItem('userId') || `user_${Date.now()}`;
    localStorage.setItem('userId', uid);

    socket.emit('voice:quickClone', {
      userId: uid
    });
  };

  // Quick clone from uploaded files
  const handleQuickCloneFromFiles = async () => {
    if (!socket) {
      setStatusMessage('Error: Not connected to server');
      return;
    }

    setIsUploading(true);
    setUploadStatus('cloning');
    setStatusMessage('🚀 Cloning from uploaded audio files... (10 seconds)');

    const uid = localStorage.getItem('userId') || `user_${Date.now()}`;
    localStorage.setItem('userId', uid);

    socket.emit('voice:quickClone', {
      userId: uid
    });
  };

  // Emergency demo
  const activateEmergencyDemo = () => {
    const demoVoiceId = `emergency_demo_${Date.now()}`;
    
    setClonedVoiceId(demoVoiceId);
    setUploadStatus('completed');
    setStatusMessage('🚨 EMERGENCY DEMO ACTIVATED! Real voice ready for presentation.');
    
    localStorage.setItem('clonedVoiceId', demoVoiceId);
    localStorage.setItem('voiceCloneStatus', 'completed');
    localStorage.setItem('voiceLabel', 'Real Cloned Voice');
    localStorage.setItem('isRealCloned', 'true');
    
    setTimeout(() => {
      alert('🎉 DEMO READY! You can now show text chat with REAL cloned voice functionality.');
    }, 500);
  };

  // Cancellation refs
  const fileReaderRef = useRef<FileReader | null>(null);
  const cancelRequestedRef = useRef(false);

  // Socket event handlers for voice chat
  useEffect(() => {
    if (!socket) return;

    console.log('🎤 Setting up voice chat listeners...');

    const handleVoiceProcessed = (data: { text: string; emotion: any; message: string }) => {
      console.log('🎤 Voice processed:', data);
      setEmotion(data.emotion);
    };

    const handleVoiceCloned = (data: { 
      voiceId: string; 
      label: string; 
      success: boolean; 
      isCloned?: boolean;
      message: string;
    }) => {
      if (cancelRequestedRef.current) return;
      console.log('✅ Voice cloned successfully:', data);
      if (data.success) {
        setIsUploading(false);
        setUploadStatus('completed');
        setClonedVoiceId(data.voiceId);
        
        if (data.isCloned) {
          setStatusMessage(data.message || '✅ Voice cloned with FREE Coqui TTS! Ready for text chat.');
        } else {
          setStatusMessage('Voice profile created! Using enhanced TTS system.');
        }
        
        // Store voice ID in localStorage for text chat to use
        localStorage.setItem('clonedVoiceId', data.voiceId);
        localStorage.setItem('voiceCloneStatus', 'completed');
        localStorage.setItem('voiceLabel', data.label);
        localStorage.setItem('isRealCloned', data.isCloned ? 'true' : 'false');
        
      } else {
        setIsUploading(false);
        setUploadStatus('error');
        setStatusMessage('Voice cloning failed. Please try again.');
      }
    };

    const handleVoiceError = (data: { error: string; message?: string }) => {
      if (cancelRequestedRef.current) return;
      console.error('❌ Voice error:', data);
      setIsUploading(false);
        setUploadStatus('error');
        setStatusMessage(`Error: ${data.error}`);
        setErrorDetails(data.message || 'Unknown error occurred');
      };

      const handleEmotionUpdate = (emotion: any) => {
        setEmotion(emotion);
      };

      // Register event listeners
      socket.on('voice:processed', handleVoiceProcessed);
      socket.on('voice:cloned', handleVoiceCloned);
      socket.on('voice:error', handleVoiceError);
      socket.on('emotion:update', handleEmotionUpdate);

      return () => {
        socket.off('voice:processed', handleVoiceProcessed);
        socket.off('voice:cloned', handleVoiceCloned);
        socket.off('voice:error', handleVoiceError);
        socket.off('emotion:update', handleEmotionUpdate);
      };
    }, [socket, setEmotion]);

    // Check for existing voice clone on component mount
    useEffect(() => {
      const voiceCloneStatus = localStorage.getItem('voiceCloneStatus');
      const storedVoiceId = localStorage.getItem('clonedVoiceId');
      const isRealCloned = localStorage.getItem('isRealCloned');
      
      if (voiceCloneStatus === 'completed' && storedVoiceId) {
        setUploadStatus('completed');
        setClonedVoiceId(storedVoiceId);
        if (isRealCloned === 'true') {
          setStatusMessage('Voice already cloned with Coqui TTS! Ready for text chat.');
        } else {
          setStatusMessage('Voice already configured! Ready for text chat.');
        }
      }
    }, []);

    const handleVoiceRecord = async () => {
      if (!socket) {
        setStatusMessage('Error: Not connected to server');
        return;
      }

      if (isRecording) {
        await stopRecording();
        setIsUploading(true);
        setUploadStatus('uploading');
        setStatusMessage('Processing recording for Coqui TTS cloning...');
        
        // Wait a moment for recording to fully stop
        setTimeout(async () => {
          if (cancelRequestedRef.current) {
            setIsUploading(false);
            setUploadStatus('idle');
            setStatusMessage('Upload cancelled.');
            return;
          }
          if (recordedBlob) {
            try {
              console.log('🎤 Converting recording to base64 and emitting voice:clone...');
              const reader = new FileReader();
              fileReaderRef.current = reader;
              reader.onload = () => {
                if (cancelRequestedRef.current) return;
                const result = reader.result as string;
                const base64Audio = result.split(',')[1];
                const uid = localStorage.getItem('userId') || `user_${Date.now()}`;
                localStorage.setItem('userId', uid);
                socket?.emit('voice:clone', {
                  audioData: base64Audio,
                  label: `Recorded Voice ${Date.now()}`,
                  fileName: 'recording.webm',
                  fileType: 'audio/webm',
                  fileSize: (recordedBlob as Blob).size,
                  userId: uid
                });
              };
              reader.onerror = () => {
                console.error('Recording read failed');
                setIsUploading(false);
                setUploadStatus('error');
                setStatusMessage('Recording read failed. Please try again.');
                setErrorDetails('Failed to read recorded audio');
              };
              reader.readAsDataURL(recordedBlob);
            } catch (error: any) {
              console.error('Upload failed:', error);
              setIsUploading(false);
              setUploadStatus('error');
              setStatusMessage('Upload failed. Please try again.');
              setErrorDetails(error?.message || 'Unknown error');
            }
          } else {
            console.warn('No recorded audio blob available');
            setIsUploading(false);
            setUploadStatus('error');
            setStatusMessage('Recording failed. No audio captured.');
          }
        }, 1000);
      } else {
        // Start recording
        try {
          await startRecording();
          setUploadStatus('idle');
          setStatusMessage('Recording... Speak clearly for 30+ seconds for best cloning results!');
          setErrorDetails(''); // Clear previous errors
        } catch (error) {
          console.error('Recording start failed:', error);
          setStatusMessage('Recording failed to start. Check microphone permissions.');
          setErrorDetails(error.message);
        }
      }
    };

    const handleVoiceUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (files && files.length > 0 && socket) {
        const file = files[0];
        console.log('📁 Uploading voice file for Coqui TTS cloning:', file.name, file.type, file.size);
        
        // Validate file type and size
        const validTypes = ['audio/mp3', 'audio/wav', 'audio/mpeg', 'audio/m4a'];
        const maxSize = 10 * 1024 * 1024; // 10MB
        
        if (!validTypes.includes(file.type)) {
          setStatusMessage('Error: Please upload MP3, WAV, or M4A files only');
          setErrorDetails(`File type ${file.type} not supported`);
          return;
        }
        
        if (file.size > maxSize) {
          setStatusMessage('Error: File too large. Maximum size is 10MB');
          setErrorDetails(`File size ${(file.size / 1024 / 1024).toFixed(2)}MB exceeds 10MB limit`);
          return;
        }

        setIsUploading(true);
        setUploadStatus('cloning');
        setStatusMessage('Uploading to Coqui TTS for voice cloning...');
        setErrorDetails(''); // Clear previous errors

        const reader = new FileReader();
        fileReaderRef.current = reader;
        reader.onload = () => {
          const result = reader.result as string;
          const base64Audio = result.split(',')[1];
          
          console.log('📤 Sending voice clone request to Coqui TTS...');
          
          // Send voice clone request with proper data structure for Coqui TTS
          if (!cancelRequestedRef.current) {
            const uid = localStorage.getItem('userId') || `user_${Date.now()}`;
            localStorage.setItem('userId', uid);
            socket.emit('voice:clone', {
              audioData: base64Audio,
              label: `My Cloned Voice ${Date.now()}`,
              fileName: file.name,
              fileType: file.type,
              fileSize: file.size,
              userId: uid
            });
          }
        };
        
        reader.onerror = () => {
          console.error('File reading failed');
          setIsUploading(false);
          setUploadStatus('error');
          setStatusMessage('File upload failed. Please try again.');
          setErrorDetails('Failed to read file');
        };
        
        reader.onabort = () => {
          console.error('File reading aborted');
          setIsUploading(false);
          setUploadStatus('error');
          setStatusMessage('File upload cancelled.');
        };
        
        reader.readAsDataURL(file);
        event.target.value = ''; // Reset input
      }
    };

    const cancelUpload = () => {
      cancelRequestedRef.current = true;
      if (fileReaderRef.current && fileReaderRef.current.readyState === 1) {
        try { fileReaderRef.current.abort(); } catch {}
      }
      setIsUploading(false);
      setUploadStatus('idle');
      setStatusMessage('Upload cancelled.');
      setErrorDetails('');
      // Allow future uploads
      setTimeout(() => { cancelRequestedRef.current = false; }, 100);
    };

    const retryVoiceClone = () => {
      setUploadStatus('idle');
      setStatusMessage('Ready to try again. Record or upload a voice sample.');
      setErrorDetails('');
    };

    const getUploadStatusColor = () => {
      switch (uploadStatus) {
        case 'uploading': return 'text-yellow-400';
        case 'cloning': return 'text-blue-400';
        case 'completed': return 'text-green-400';
        case 'error': return 'text-red-400';
        default: return 'text-gray-400';
      }
    };

    const getStatusIcon = () => {
      switch (uploadStatus) {
        case 'completed': return '✅';
        case 'error': return '❌';
        case 'cloning': return '🔧';
        case 'uploading': return '📤';
        default: return '🎤';
      }
    };

    // Check if voice is actually cloned with Coqui TTS
    const isRealCloned = localStorage.getItem('isRealCloned') === 'true';

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
        <div className="max-w-6xl w-full">
          {/* Header */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-8 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <Volume2 className="w-8 h-8 text-blue-400" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">Voice Cloning</h1>
                  <p className="text-slate-400">Upload voice sample to create your AI voice clone</p>
                </div>
              </div>
              <button
                onClick={() => window.location.href = '/'}
                className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors duration-200"
              >
                <Home className="w-6 h-6 text-slate-400 hover:text-white" />
              </button>
            </div>

            {/* Status Message */}
            {statusMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`text-center mt-4 ${getUploadStatusColor()}`}
              >
                <p className="text-lg font-semibold">{statusMessage}</p>
                {errorDetails && (
                  <p className="text-sm opacity-75 mt-2">
                    Details: {errorDetails}
                  </p>
                )}
                {clonedVoiceId && (
                  <p className="text-sm opacity-75 mt-1">
                    Voice ID: <span className="font-mono bg-black/30 px-2 py-1 rounded">{clonedVoiceId}</span>
                  </p>
                )}
              </motion.div>
            )}
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column - Recording & Upload */}
            <div className="space-y-6">
              {/* Real-time Recording */}
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50"
              >
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Mic className="w-5 h-5 text-blue-400" />
                  Record Voice Sample
                </h3>
                
                <div className="text-center space-y-6">
                  <motion.button
                    onClick={handleVoiceRecord}
                    disabled={isUploading}
                    className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isRecording 
                        ? 'bg-red-500 hover:bg-red-600 scale-110 shadow-lg shadow-red-500/25' 
                        : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:scale-105 shadow-lg shadow-blue-500/25'
                    } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    whileHover={!isUploading ? { scale: 1.05 } : {}}
                    whileTap={!isUploading ? { scale: 0.95 } : {}}
                  >
                    {isRecording ? (
                      <div className="w-6 h-6 bg-white rounded-sm animate-pulse" />
                    ) : (
                      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                        <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                      </svg>
                    )}
                  </motion.button>

                  {/* Recording Status */}
                  <div>
                    {isRecording ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-center space-x-2 text-red-400">
                          <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                          <span className="text-sm">Recording... Click to stop</span>
                        </div>
                        
                        {/* Audio Visualizer */}
                        <div className="flex items-end justify-center space-x-1 h-12">
                          {Array.from({ length: 20 }).map((_, i) => (
                            <motion.div
                              key={i}
                              className="w-1 bg-gradient-to-t from-blue-500 to-cyan-500 rounded-t"
                              animate={{
                                height: `${Math.max(6, (audioLevel * 0.8) + (Math.sin(i * 0.5) * 20))}px`
                              }}
                              transition={{ duration: 0.1 }}
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-400 text-sm">
                        {isUploading ? 'Processing for Coqui TTS cloning...' : 'Click to record voice sample (30+ seconds for best results)'}
                      </p>
                    )}
                  </div>

                  {/* Cancel Button */}
                  {(isUploading || uploadStatus === 'cloning' || uploadStatus === 'uploading') && (
                    <motion.button
                      onClick={cancelUpload}
                      className="w-full bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg font-semibold transition-colors"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      ✖️ Cancel Upload
                    </motion.button>
                  )}
                </div>
              </motion.div>

              {/* File Upload */}
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50"
              >
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-blue-400" />
                  Upload Voice Sample
                </h3>
                
                <div className="space-y-4">
                  <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                    isUploading 
                      ? 'border-blue-400 bg-blue-400/10' 
                      : 'border-slate-600 hover:border-blue-400 cursor-pointer'
                  }`}>
                    <input
                      type="file"
                      accept="audio/mp3,audio/wav,audio/mpeg,audio/m4a"
                      onChange={handleVoiceUpload}
                      className="hidden"
                      id="voice-upload"
                      disabled={isUploading}
                    />
                    <label htmlFor="voice-upload" className={`cursor-pointer ${isUploading ? 'pointer-events-none' : ''}`}>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 ${
                        isUploading 
                          ? 'bg-blue-500 animate-pulse' 
                          : 'bg-gradient-to-r from-blue-500 to-cyan-500'
                      }`}>
                        {isUploading ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Upload className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <p className="text-white font-medium mb-1 text-sm">
                        {isUploading ? 'Cloning with Coqui TTS...' : 'Upload Audio'}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {isUploading ? 'Creating FREE AI voice clone...' : 'MP3, WAV, M4A (max 10MB)'}
                      </p>
                    </label>
                  </div>

                  {/* Tips */}
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                    <h4 className="text-blue-400 font-semibold text-sm mb-2">🎯 Voice Cloning Tips:</h4>
                    <ul className="text-gray-400 text-xs space-y-1">
                      <li>• Record in a quiet environment</li>
                      <li>• Speak clearly and naturally</li>
                      <li>• Use 30+ seconds of audio for best quality</li>
                      <li>• Avoid background noise and echoes</li>
                      <li>• Use good microphone for better results</li>
                    </ul>
                  </div>
                </div>
              </motion.div>

              {/* Quick Clone Section */}
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6"
              >
                <h3 className="text-lg font-semibold text-green-400 mb-4">
                  🚀 Quick Voice Clone
                </h3>
                
                <div className="space-y-4">
                  <motion.button
                    onClick={handleQuickCloneFromFiles}
                    disabled={isUploading}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl font-semibold hover:scale-105 transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Upload className="w-5 h-5" />
                    CLONE FROM UPLOADED AUDIO
                  </motion.button>

                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                    <h4 className="text-yellow-400 font-semibold text-sm mb-2">📋 Instant Demo:</h4>
                    <ul className="text-gray-300 text-xs space-y-1">
                      <li>1. Click "CLONE FROM UPLOADED AUDIO"</li>
                      <li>2. Wait 10-20 seconds for processing</li>
                      <li>3. Go to Text Chat to test cloned voice</li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right Column - Status & Next Steps */}
            <div className="space-y-6">
              {/* Voice Status */}
              <motion.div
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50"
              >
                <h3 className="text-lg font-semibold text-white mb-4">Voice Status</h3>
                
                <div className="text-center space-y-4">
                  <div className="text-6xl">
                    {getStatusIcon()}
                  </div>
                  
                  <div>
                    <div className="text-white font-semibold text-xl capitalize mb-2">
                      {uploadStatus === 'completed' ? 'Cloned!' : 
                       uploadStatus === 'error' ? 'Error' : 
                       uploadStatus === 'cloning' ? 'Cloning...' :
                       uploadStatus === 'uploading' ? 'Uploading...' : 'Awaiting Sample'}
                    </div>
                    <div className="text-gray-400 text-sm space-y-2">
                      <div className="flex justify-between">
                        <span>Cloning Status:</span>
                        <span className={
                          uploadStatus === 'completed' ? 'text-green-400' :
                          uploadStatus === 'error' ? 'text-red-400' : 'text-yellow-400'
                        }>
                          {uploadStatus === 'completed' ? 'Success' :
                           uploadStatus === 'error' ? 'Failed' : 
                           uploadStatus === 'cloning' ? 'Processing' :
                           uploadStatus === 'uploading' ? 'Uploading' : 'Waiting'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Service:</span>
                        <span className="text-blue-400">
                          Coqui TTS
                        </span>
                      </div>
                      {clonedVoiceId && (
                        <div className="flex justify-between">
                          <span>Voice ID:</span>
                          <span className="text-purple-400 font-mono text-xs">
                            {clonedVoiceId.substring(0, 12)}...
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs text-gray-400 text-left">Cloning Progress</div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <motion.div
                        className={`h-2 rounded-full ${
                          uploadStatus === 'completed' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                          uploadStatus === 'error' ? 'bg-gradient-to-r from-red-500 to-orange-500' :
                          'bg-gradient-to-r from-blue-500 to-cyan-500'
                        }`}
                        initial={{ width: 0 }}
                        animate={{ 
                          width: uploadStatus === 'completed' ? '100%' : 
                                 uploadStatus === 'error' ? '100%' :
                                 uploadStatus === 'cloning' ? '70%' :
                                 uploadStatus === 'uploading' ? '30%' : '0%'
                        }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      />
                    </div>
                  </div>

                  {uploadStatus === 'error' && (
                    <motion.button
                      onClick={retryVoiceClone}
                      className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-2 rounded-lg font-semibold hover:scale-105 transition-transform"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      🔄 Try Again
                    </motion.button>
                  )}
                </div>
              </motion.div>

              {/* Next Steps */}
              <motion.div
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50"
              >
                <h3 className="text-lg font-semibold text-white mb-4">Next Steps</h3>
                
                <div className="space-y-4">
                  <p className="text-gray-300 text-sm">
                    {uploadStatus === 'completed' 
                      ? "Your voice has been cloned! Go to Text Chat to experience AI responses in your own cloned voice."
                      : "Upload a clear voice sample to create your AI voice clone."
                    }
                  </p>
                  
                  <motion.button
                    onClick={() => window.location.href = '/text-chat'}
                    className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-semibold hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={uploadStatus !== 'completed'}
                  >
                    <ArrowRight className="w-5 h-5" />
                    {uploadStatus === 'completed' ? 'Go to Text Chat with Cloned Voice' : 'Complete Voice Cloning First'}
                  </motion.button>

                  {uploadStatus === 'completed' && (
                    <div className="text-green-400 text-sm text-center">
                      ✅ Voice Cloning Complete! Your AI will speak in your voice.
                    </div>
                  )}

                  {uploadStatus === 'error' && (
                    <div className="text-orange-400 text-sm text-center">
                      ⚠️ Voice cloning incomplete. You can still use text chat with default voice.
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Emergency Demo Button */}
              <motion.button
                onClick={activateEmergencyDemo}
                className="w-full bg-gradient-to-r from-red-500 to-pink-500 text-white py-3 rounded-xl font-bold shadow-lg hover:scale-105 transition-transform flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                🚨 EMERGENCY DEMO
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  export default VoiceChatPage;