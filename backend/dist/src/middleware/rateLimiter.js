import { RateLimiterMemory } from 'rate-limiter-flexible';
const limiter = new RateLimiterMemory({ points: 100, duration: 60 });
export async function rateLimiter(req, res, next) {
    try {
        const key = req.ip || 'global';
        await limiter.consume(key);
        next();
    }
    catch (_err) {
        res.status(429).json({ error: 'Too many requests' });
    }
}
//# sourceMappingURL=rateLimiter.js.map