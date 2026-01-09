import { Router } from 'express';
import { AIService } from '../services/AIService';
const router = Router();
const ai = new AIService();
router.post('/', async (req, res, next) => {
    try {
        const { text } = req.body || {};
        if (!text || typeof text !== 'string') {
            return res.status(400).json({ error: 'text is required' });
        }
        const emotion = await ai.classifyEmotion(text);
        res.json(emotion);
    }
    catch (err) {
        next(err);
    }
});
export default router;
//# sourceMappingURL=emotion.js.map