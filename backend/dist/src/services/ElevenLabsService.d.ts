declare class ElevenLabsService {
    private apiKey;
    private baseURL;
    constructor();
    cloneVoice(audioData: string, voiceName?: string): Promise<{
        success: boolean;
        voiceId: string;
        voiceName: string;
    }>;
    generateSpeech(text: string, voiceId: string, emotion?: string): Promise<{
        success: boolean;
        audioData: Buffer;
        contentType: string;
    }>;
    private getVoiceSettingsForEmotion;
}
declare const elevenLabsService: ElevenLabsService;
export default elevenLabsService;
//# sourceMappingURL=ElevenLabsService.d.ts.map