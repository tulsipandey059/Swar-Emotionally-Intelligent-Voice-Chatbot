declare module '*/services/CoquiService.js' {
  interface VoiceProfile {
    voiceId: string;
    voiceName: string;
    isCloned: boolean;
    isAnalyzed: boolean;
    detected_gender: string;
    voice_note: string;
    cloning_level: string;
    speech_params: {
      rate: number;
      volume: number;
      pitch_shift: number;
      base_pitch: number;
      voice_signature: number;
    };
    uniqueness_hash: number;
  }

  interface TTSResult {
    audioData?: Buffer;
    audioUrl?: string;
    useBrowserTTS: boolean;
  }

  interface CloneResult {
    success: boolean;
    voiceId: string;
    voiceName: string;
    isCloned: boolean;
    message: string;
    voiceProfile?: VoiceProfile;
  }

  const CoquiService: {
    generateSpeech(text: string, voiceId: string, emotion?: string): Promise<TTSResult>;
    generateSpeechWithForcedMale(text: string, voiceId: string, emotion?: string): Promise<TTSResult>;
    cloneVoice(audioData: Buffer, voiceId: string): Promise<CloneResult>;
    quickCloneFromUploadedFiles(voiceName: string): Promise<CloneResult>;
    quickCloneVoice(audioData: Buffer, label: string): Promise<CloneResult>;
    createEmergencyVoice(voiceName: string): Promise<{ voiceId: string; voiceName: string }>;
  };

  export default CoquiService;
}
