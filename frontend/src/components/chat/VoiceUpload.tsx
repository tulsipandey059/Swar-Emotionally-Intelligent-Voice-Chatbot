import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload as UploadIcon, Mic, Check, X, Play, Square, Volume2, FileAudio } from 'lucide-react';
import { useSocket } from '../../contexts/SocketContext';

const VoiceUpload: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [clonedVoiceId, setClonedVoiceId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { socket } = useSocket();

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        } 
      });
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setRecordedAudio(audioBlob);
        setAudioUrl(url);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);

    } catch (error) {
      console.error('Recording error:', error);
      alert('Microphone access denied. Please allow microphone permissions and try again.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const uploadVoiceSample = async () => {
    if (!recordedAudio || !socket) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Convert blob to base64 for socket transmission
      const arrayBuffer = await recordedAudio.arrayBuffer();
      const base64Audio = btoa(
        new Uint8Array(arrayBuffer).reduce(
          (data, byte) => data + String.fromCharCode(byte),
          ''
        )
      );

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 300);

      // Send to backend for voice cloning
      socket.emit('voice:clone', {
        audioData: base64Audio,
        label: `My Voice ${new Date().toLocaleDateString()}`
      });

      // Listen for cloning completion
      socket.once('voice:cloned', (data) => {
        clearInterval(progressInterval);
        setUploadProgress(100);
        
        setTimeout(() => {
          setIsUploading(false);
          setUploadProgress(0);
          setClonedVoiceId(data.voiceId);
          
          alert(`🎉 Voice cloned successfully!\nYour voice ID: ${data.voiceId}\nSwar can now speak in your voice!`);
        }, 500);
      });

      // Handle errors
      socket.once('voice:error', (error) => {
        clearInterval(progressInterval);
        setIsUploading(false);
        setUploadProgress(0);
        alert(`Voice cloning failed: ${error.error}`);
      });

    } catch (error) {
      console.error('Upload error:', error);
      setIsUploading(false);
      setUploadProgress(0);
      alert('Failed to upload voice sample. Please try again.');
    }
  };

  const handlePlaySample = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play().catch(console.error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    console.log(`📊 Uploading audio file: ${file.name}, Size: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
    
    if (file.size < 50000) { // 50KB minimum
      setStatusMessage('Error: Audio file too small. Record at least 10 seconds of clear speech.');
      return;
    }

    // Check if file is an audio file
    if (!file.type.startsWith('audio/')) {
      setStatusMessage('Error: Please upload an audio file');
      return;
    }

    setStatusMessage('Processing audio file...');
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setRecordedAudio(file as any);
    setStatusMessage('');
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-morph rounded-2xl p-6 border border-white/20"
    >
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
        <UploadIcon className="w-5 h-5 mr-2" />
        Voice Cloning
      </h3>
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="audio/*"
        className="hidden"
      />

      <div className="space-y-4">
        {/* Status Message */}
        {statusMessage && (
          <div className={`p-3 rounded-lg text-sm ${
            statusMessage.startsWith('Error:') 
              ? 'bg-red-500/20 text-red-300 border border-red-500/30' 
              : 'bg-blue-500/20 text-blue-300'
          }`}>
            {statusMessage}
          </div>
        )}

        {/* File Upload Section */}
        <div className="text-center">
          <motion.button
            onClick={handleUploadClick}
            className="w-full py-3 px-4 mb-4 bg-white/5 border border-dashed border-white/20 rounded-xl hover:bg-white/10 transition-colors"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <div className="flex flex-col items-center">
              <FileAudio className="w-6 h-6 mb-2 text-purple-400" />
              <span className="text-white">Upload Audio File</span>
              <span className="text-xs text-gray-400 mt-1">or drag and drop</span>
              <span className="text-xs text-gray-500">(Minimum 50KB, 10+ seconds of speech)</span>
            </div>
          </motion.button>
          
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-900 text-gray-400">OR</span>
            </div>
          </div>
        </div>

        {/* Recording Section */}
        <div className="text-center">
          <motion.button
            onClick={isRecording ? stopRecording : startRecording}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
              isRecording 
                ? 'bg-red-500 hover:bg-red-600 scale-110 shadow-lg shadow-red-500/25' 
                : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 shadow-lg shadow-purple-500/25'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isRecording ? (
              <Square className="w-8 h-8 text-white" />
            ) : (
              <Mic className="w-8 h-8 text-white" />
            )}
          </motion.button>
          
          <p className="text-sm text-gray-300 mt-3">
            {isRecording ? '🔴 Recording... Click to stop' : '🎤 Click to record your voice'}
          </p>
          
          {isRecording && (
            <p className="text-xs text-red-400 mt-1">
              Speak clearly for 30+ seconds for best results
            </p>
          )}
        </div>

        <AnimatePresence>
          {recordedAudio && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              {/* Audio Preview */}
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={handlePlaySample}
                    className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors shadow-lg shadow-green-500/25"
                  >
                    <Play className="w-5 h-5 text-white" />
                  </button>
                  <div>
                    <p className="text-white font-medium">Your Voice Sample</p>
                    <p className="text-gray-400 text-sm">
                      Duration: {formatTime(Math.ceil(recordedAudio.size / 16000))}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    setRecordedAudio(null);
                    setAudioUrl('');
                    setClonedVoiceId(null);
                  }}
                  className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center hover:bg-red-500/30 transition-colors"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>

              {/* Upload Progress */}
              {isUploading && (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">Cloning Voice...</span>
                    <span className="text-white font-medium">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <motion.div
                      className="h-3 rounded-full bg-gradient-to-r from-green-400 to-blue-500 shadow-lg shadow-green-500/25"
                      initial={{ width: 0 }}
                      animate={{ width: `${uploadProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 text-center">
                    {uploadProgress < 50 && '🎤 Analyzing voice patterns...'}
                    {uploadProgress >= 50 && uploadProgress < 90 && '🤖 Training AI model...'}
                    {uploadProgress >= 90 && '✨ Finalizing voice clone...'}
                  </p>
                </div>
              )}

              {/* Upload Button */}
              {!isUploading && !clonedVoiceId && (
                <motion.button
                  onClick={uploadVoiceSample}
                  className="w-full bg-gradient-to-r from-green-500 to-blue-500 text-white py-4 rounded-xl font-semibold transition-all duration-300 hover:scale-105 shadow-lg shadow-green-500/25 flex items-center justify-center"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Check className="w-5 h-5 mr-2" />
                  Clone My Voice
                </motion.button>
              )}

              {/* Success State */}
              {clonedVoiceId && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                      <Volume2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-green-400 font-semibold">Voice Cloned Successfully!</p>
                      <p className="text-green-300 text-sm">Swar can now speak in your voice</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Instructions */}
        <div className="text-xs text-gray-400 space-y-2 p-4 bg-white/5 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
            <span>🎙️ Record 30+ seconds of clear speech</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
            <span>🗣️ Speak naturally in a quiet environment</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>⚡ Swar will clone your voice tone and style</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default VoiceUpload;