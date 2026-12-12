import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { loginSchema, registerSchema, errors } from '../validation';
import { requireAuth } from '../auth';
import { userDto } from '../dto';
import type { Store } from '../store';

export function authRouter(store: Store): Router {
  const router = Router();

  router.post('/register', async (req, res, next) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ message: 'Please check the form.', fields: errors(parsed.error) });
        return;
      }
      const input = parsed.data;
      if (store.auth.authenticate(input.email)) {
        res.status(409).json({ message: 'This email is already registered.', fields: { email: 'This email is already registered.' } });
        return;
      }
      const passwordHash = await bcrypt.hash(input.password, 12);
      try {
        await store.createUser({
          id: `u_${randomUUID()}`,
          name: input.name,
          email: input.email,
          passwordHash,
          role: input.role,
          department: input.department ?? null,
          matricule: input.matricule ?? null,
        });
      } catch (error: any) {
        if (error?.code === 'ER_DUP_ENTRY') {
          res.status(409).json({ message: 'This email is already registered.', fields: { email: 'This email is already registered.' } });
          return;
        }
        throw error;
      }
      const user = store.auth.authenticate(input.email)!;
      req.session.user = { id: user.getId(), name: user.getName(), email: user.getEmail(), role: input.role };
      res.status(201).json({ user: userDto(user) });
    } catch (error) {
      next(error);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ message: 'Enter a valid email and password.', fields: errors(parsed.error) });
        return;
      }
      const row = await store.findUserByEmail(parsed.data.email);
      const valid = row ? await bcrypt.compare(parsed.data.password, row.password_hash) : false;
      if (!row || !valid) {
        res.status(401).json({ message: 'Invalid email or password.' });
        return;
      }
      const user = store.auth.authenticate(parsed.data.email);
      if (!user) {
        res.status(401).json({ message: 'This account could not be loaded.' });
        return;
      }
      req.session.user = { id: user.getId(), name: user.getName(), email: user.getEmail(), role: user.getRole() as 'Teacher' | 'Student' };
      res.json({ user: userDto(user) });
    } catch (error) {
      next(error);
    }
  });

  router.post('/logout', (req, res, next) => {
    req.session.destroy((error) => {
      if (error) { next(error); return; }
      res.clearCookie('quizly.sid');
      res.json({ message: 'Signed out.' });
    });
  });

  router.get('/me', requireAuth, (req, res) => {
    res.json({ user: req.session.user });
  });

  return router;
}
