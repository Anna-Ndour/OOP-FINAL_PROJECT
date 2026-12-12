import express from 'express';
import session from 'express-session';
import path from 'node:path';
import { existsSync } from 'node:fs';
import dotenv from 'dotenv';
import { createStore } from './store';
import { authRouter } from './routes/auth';
import { teacherRouter } from './routes/teacher';
import { studentRouter } from './routes/student';

dotenv.config();

async function main(): Promise<void> {
  const store = await createStore();
  const app = express();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));
  app.use(session({
    name: 'quizly.sid',
    secret: process.env.SESSION_SECRET || 'development-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8, secure: false },
  }));

  app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'quizly' }));
  app.use('/api/auth', authRouter(store));
  app.use('/api/teacher', teacherRouter(store));
  app.use('/api/student', studentRouter(store));

  app.use('/api', (_req, res) => res.status(404).json({ message: 'Unknown API endpoint.' }));

  const clientDist = path.resolve(process.cwd(), 'dist/client');
  if (existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
  }

  app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[quizly] request failed:', error);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  });

  const port = Number(process.env.PORT || 4000);
  app.listen(port, '127.0.0.1', () => {
    console.log(`Quizly API listening on http://127.0.0.1:${port}`);
  });
}

main().catch((error) => {
  console.error('[quizly] could not start:', error);
  process.exit(1);
});
