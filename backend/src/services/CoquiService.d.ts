declare module './CoquiService.js' {
  // Add this to ensure the module is recognized as an ES module
  export {};
  
  // Rest of the declarations
  const CoquiService: {
    generateSpeech: (text: string, voiceId: string, emotion?: string) => Promise<{
      audioData?: Buffer;
      audioUrl?: string;
      useBrowserTTS: boolean;
    }>;
    generateSpeechWithForcedMale: (text: string, voiceId: string, emotion?: string) => Promise<{
      audioData?: Buffer;
      audioUrl?: string;
      useBrowserTTS: boolean;
    }>;
    cloneVoice: (audioData: Buffer, voiceId: string) => Promise<{
      success: boolean;
      voiceId: string;
      voiceName: string;
      isCloned: boolean;
      message: string;
      voiceProfile?: any;
    }>;
    quickCloneFromUploadedFiles: (voiceName: string) => Promise<{
      success: boolean;
      voiceId: string;
      voiceName: string;
      isCloned: boolean;
      message: string;
      voiceProfile?: any;
    }>;
    createEmergencyVoice: (voiceName: string) => Promise<{
      voiceId: string;
      voiceName: string;
    }>;
  };

  export default CoquiService;
}
