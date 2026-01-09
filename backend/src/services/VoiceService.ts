export class VoiceService {
  async cloneVoice(_base64Audio: string, _userId?: string): Promise<string> {
    // TODO: integrate ElevenLabs/Coqui
    return `voice_${Date.now()}`;
  }
}
