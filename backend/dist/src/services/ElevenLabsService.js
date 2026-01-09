import axios from 'axios';
import FormData from 'form-data';
class ElevenLabsService {
    constructor() {
        this.apiKey = process.env.ELEVENLABS_API_KEY;
        this.baseURL = 'https://api.elevenlabs.io/v1';
    }
    async cloneVoice(audioData, voiceName) {
        try {
            if (!this.apiKey)
                throw new Error('ElevenLabs API key not configured');
            const audioBuffer = Buffer.from(audioData, 'base64');
            const formData = new FormData();
            formData.append('files', audioBuffer, {
                filename: `${voiceName || 'voice_sample'}.wav`,
                contentType: 'audio/wav'
            });
            formData.append('name', voiceName || 'User Voice');
            formData.append('description', 'Cloned voice for Swar AI');
            const response = await axios.post(`${this.baseURL}/voices/add`, formData, {
                headers: {
                    ...formData.getHeaders(),
                    'Xi-Api-Key': this.apiKey
                },
                timeout: 60000
            });
            return {
                success: true,
                voiceId: response.data.voice_id,
                voiceName: response.data.name
            };
        }
        catch (error) {
            throw new Error(error?.response?.data?.detail?.message || 'Voice cloning failed');
        }
    }
    async generateSpeech(text, voiceId, emotion = 'neutral') {
        try {
            if (!this.apiKey)
                throw new Error('ElevenLabs API key not configured');
            const voiceSettings = this.getVoiceSettingsForEmotion(emotion);
            const response = await axios.post(`${this.baseURL}/text-to-speech/${voiceId}`, {
                text,
                model_id: 'eleven_monolingual_v1',
                voice_settings: voiceSettings
            }, {
                headers: {
                    'Xi-Api-Key': this.apiKey,
                    'Content-Type': 'application/json',
                    'Accept': 'audio/mpeg'
                },
                responseType: 'arraybuffer',
                timeout: 30000
            });
            return {
                success: true,
                audioData: Buffer.from(response.data),
                contentType: 'audio/mpeg'
            };
        }
        catch (error) {
            throw new Error(error?.response?.data?.detail?.message || 'Speech generation failed');
        }
    }
    getVoiceSettingsForEmotion(emotion) {
        const baseSettings = { stability: 0.5, similarity_boost: 0.8 };
        const emotionSettings = {
            happy: { stability: 0.3, similarity_boost: 0.9 },
            sad: { stability: 0.7, similarity_boost: 0.6 },
            angry: { stability: 0.2, similarity_boost: 0.7 },
            fearful: { stability: 0.6, similarity_boost: 0.8 },
            calm: { stability: 0.8, similarity_boost: 0.9 },
            neutral: { stability: 0.5, similarity_boost: 0.8 }
        };
        return { ...baseSettings, ...(emotionSettings[emotion] || {}) };
    }
}
const elevenLabsService = new ElevenLabsService();
export default elevenLabsService;
//# sourceMappingURL=ElevenLabsService.js.map