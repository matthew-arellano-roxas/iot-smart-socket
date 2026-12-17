import { RequestHandler } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '@/lib/auth.js';
import { ApiError } from '@/helpers/ApiError.js';

export const requireAuth: RequestHandler = async (req, res, next) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    throw ApiError.unauthorized();
  }

  // Attach user and session to the request
  req.user = session.user;
  req.session = session.session;

  next();
};
