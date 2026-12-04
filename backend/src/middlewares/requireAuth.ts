import { RequestHandler } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '@/lib/auth.js';

export const requireAuth: RequestHandler = async (req, res, next) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Attach user and session to the request
  req.user = session.user;
  req.session = session.session;

  next();
};
