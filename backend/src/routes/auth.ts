import { Router } from 'express';

const router = Router();

router.post('/login', async (_req, res) => {
  // Demo login
  res.json({ token: 'demo-token', user: { id: 'demo-user' } });
});

export default router;