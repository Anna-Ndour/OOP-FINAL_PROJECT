import type { Request, Response, NextFunction } from 'express';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: 'Teacher' | 'Student';
}

declare module 'express-session' {
  interface SessionData {
    user?: SessionUser;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.user) {
    res.status(401).json({ message: 'You must be signed in to continue.' });
    return;
  }
  next();
}

export function requireRole(role: 'Teacher' | 'Student') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.session.user) {
      res.status(401).json({ message: 'You must be signed in to continue.' });
      return;
    }
    if (req.session.user.role !== role) {
      res.status(403).json({ message: `This area is reserved for ${role}s.` });
      return;
    }
    next();
  };
}
