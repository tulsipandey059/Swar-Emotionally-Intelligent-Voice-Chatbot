import { logger } from '../utils/logger';
export function errorHandler(err, _req, res, _next) {
    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';
    if (status >= 500) {
        logger.error(err?.stack || err);
    }
    else {
        logger.warn(message);
    }
    res.status(status).json({ error: message });
}
//# sourceMappingURL=errorHandler.js.map