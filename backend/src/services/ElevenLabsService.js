import axios from 'axios';
import FormData from 'form-data';

class ElevenLabsService {
  constructor() {
    this.apiKey = 'sk_d3240b3c7c4e4e17a43bbe57a02f0f7dd9dfe20564d07d23'; // ← USE YOUR NEW KEY
    this.baseURL = 'https://api.elevenlabs.io/v1';
    console.log('🔑 ElevenLabs Service Ready with NEW API Key');
  }

  async cloneVoice(audioData, voiceName = 'My Voice') {
    try {
      console.log('🎯 Starting ElevenLabs voice cloning...');
      
      // Convert base64 to buffer
      const base64Data = audioData.includes('base64,') 
        ? audioData.split('base64,')[1] 
        : audioData;
      const audioBuffer = Buffer.from(base64Data, 'base64');

      const formData = new FormData();
      formData.append('files', audioBuffer, {
        filename: 'voice_sample.wav',
        contentType: 'audio/wav'
      });
      formData.append('name', voiceName);
      formData.append('description', 'Cloned voice for Swar AI');

      const response = await axios.post(`${this.baseURL}/voices/add`, formData, {
        headers: {
          ...formData.getHeaders(),
          'Xi-Api-Key': this.apiKey
        },
        timeout: 60000
      });

      const voiceId = response.data.voice_id;
      console.log('✅ Voice cloned successfully:', voiceId);
      
      return {
        success: true,
        voiceId: voiceId,
        voiceName: response.data.name
      };

    } catch (error) {
      console.error('❌ ElevenLabs cloning failed:', error.response?.data || error.message);
      throw new Error(error.response?.data?.detail?.message || 'Voice cloning failed');
    }
  }

  async generateSpeech(text, voiceId, emotion = 'neutral') {
    try {
      console.log('🔊 Generating speech with voice:', voiceId);
      
      const voiceSettings = {
        stability: 0.5,
        similarity_boost: 0.8
      };

      const response = await axios.post(
        `${this.baseURL}/text-to-speech/${voiceId}`,
        {
          text: text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: voiceSettings
        },
        {
          headers: {
            'Xi-Api-Key': this.apiKey,
            'Content-Type': 'application/json',
            'Accept': 'audio/mpeg'
          },
          responseType: 'arraybuffer',
          timeout: 30000
        }
      );

      return {
        success: true,
        audioData: Buffer.from(response.data),
        contentType: 'audio/mpeg'
      };

    } catch (error) {
      console.error('❌ ElevenLabs TTS failed:', error.response?.data || error.message);
      throw new Error('Speech generation failed');
    }
  }
}

export default new ElevenLabsService();