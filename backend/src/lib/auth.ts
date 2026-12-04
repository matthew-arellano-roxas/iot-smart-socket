import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { prisma } from './prisma.js';
import { env } from '../configs/env.js';

import { Redis } from 'ioredis';
import { redisStorage } from '@better-auth/redis-storage';
const redis = new Redis(env.REDIS_URL);

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  secondaryStorage: redisStorage({
    client: redis,
    keyPrefix: 'better-auth:',
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      prompt: 'select_account',
    },
  },
  advanced: {
    database: {
      joins: true,
    },
  },
  trustedOrigins: ['http://localhost:5173'], // frontend urls
});
