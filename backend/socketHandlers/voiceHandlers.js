// Import Coqui instead of ElevenLabs
import CoquiService from '../services/CoquiService.js';

export const handleVoiceClone = async (socket, data) => {
  try {
    const { audioData, label, fileName, fileType, fileSize, userId } = data;
    
    console.log('🎯 Starting FREE Coqui voice cloning...');
    
    if (!audioData) {
      throw new Error('No audio data provided');
    }

    // Use Coqui Service for FREE voice cloning
    const result = await CoquiService.cloneVoice(
      audioData, 
      label || `User Voice ${Date.now()}`
    );
    
    console.log('✅ FREE Voice cloning successful:', result.voiceId);
    
    socket.emit('voice:cloned', {
      voiceId: result.voiceId,
      label: result.voiceName,
      success: true,
      message: 'Voice cloned successfully with FREE Coqui TTS!',
      isCloned: true,
      userId: userId
    });

  } catch (error) {
    console.error('❌ Coqui voice cloning failed:', error);
    
    // Fallback to mock voice
    const fallbackVoiceId = `coqui_fallback_${Date.now()}`;
    
    socket.emit('voice:cloned', {
      voiceId: fallbackVoiceId,
      label: 'Demo Voice',
      success: true,
      message: 'Using demo voice (Coqui setup in progress)',
      isCloned: false,
      userId: userId
    });
  }
};