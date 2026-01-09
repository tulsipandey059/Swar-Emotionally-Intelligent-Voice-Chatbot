import { Router } from 'express';
import { VoiceService } from '../services/VoiceService';
const router = Router();
const voice = new VoiceService();
router.post('/clone', async (req, res, next) => {
    try {
        const { audioData, label } = req.body || {};
        if (!audioData)
            return res.status(400).json({ error: 'audioData is required' });
        const voiceId = await voice.cloneVoice(audioData, req.userId);
        res.json({ voiceId, label });
    }
    catch (err) {
        next(err);
    }
});
export default router;
//# sourceMappingURL=voice.js.map