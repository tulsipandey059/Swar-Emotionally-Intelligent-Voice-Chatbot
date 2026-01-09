import mongoose from 'mongoose';
import { logger } from '../utils/logger';
import { env } from './env';
export const connectDatabase = async () => {
    try {
        await mongoose.connect(env.MONGO_URI);
        logger.info('✅ MongoDB connected successfully');
        mongoose.connection.on('error', (error) => {
            logger.error('❌ MongoDB connection error:', error);
        });
        mongoose.connection.on('disconnected', () => {
            logger.warn('🔌 MongoDB disconnected');
        });
    }
    catch (error) {
        logger.error('❌ Failed to connect to MongoDB:', error);
        process.exit(1);
    }
};
export const disconnectDatabase = async () => {
    await mongoose.disconnect();
    logger.info('🔌 MongoDB disconnected');
};
//# sourceMappingURL=database.js.map