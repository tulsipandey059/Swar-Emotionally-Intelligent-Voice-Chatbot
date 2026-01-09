import { Router } from 'express';
import { AIService } from '../services/AIService';
const router = Router();
const ai = new AIService();
router.post('/', async (req, res, next) => {
    try {
        const { text, emotionContext, voiceId } = req.body || {};
        if (!text || typeof text !== 'string') {
            return res.status(400).json({ error: 'text is required' });
        }
        const emotion = emotionContext || { type: 'neutral', confidence: 1, intensity: 0.5, triggers: [] };
        const response = await ai.processUserInput(text, emotion, req.userId, voiceId);
        res.json(response);
    }
    catch (err) {
        next(err);
    }
});
export default router;
//# sourceMappingURL=chat.js.map