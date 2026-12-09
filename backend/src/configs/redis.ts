import { Redis } from 'ioredis';
import { env } from '@/configs/env.js';

export const redisClient = new Redis(env.REDIS_URL);
