import { Router } from 'express';
const router = Router();
router.post('/login', async (_req, res) => {
    res.json({ token: 'demo-token', user: { id: 'demo-user' } });
});
export default router;
//# sourceMappingURL=auth.js.map