// types/express.d.ts
import { auth } from '@/features/auth/auth.js';

declare global {
  namespace Express {
    interface Request {
      user?: typeof auth.$Infer.Session.user;
      session?: typeof auth.$Infer.Session.session;
    }
  }
}
