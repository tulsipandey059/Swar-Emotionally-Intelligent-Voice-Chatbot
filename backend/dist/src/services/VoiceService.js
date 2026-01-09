export class VoiceService {
    async cloneVoice(_base64Audio, _userId) {
        return `voice_${Date.now()}`;
    }
}
//# sourceMappingURL=VoiceService.js.map