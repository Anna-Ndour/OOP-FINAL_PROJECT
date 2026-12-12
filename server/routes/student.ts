import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { MCQQuestion } from '../../src/domain/MCQQuestion';
import { quizAttempt } from '../../src/domain/quizAttempt';
import { MCQResponse } from '../../src/domain/MCQResponse';
import { writtenResponse } from '../../src/domain/writtenResponse';
import { attemptDto, quizDto } from '../dto';
import { requireRole } from '../auth';
import { answerSchema, errors } from '../validation';
import type { Store } from '../store';

function timeExpired(store: Store, attempt: quizAttempt, timeLimitMinutes: number | undefined, now: Date): boolean {
  const start = store.startedAt(attempt.getId());
  return timeLimitMinutes != null && !!start && now.getTime() > start.getTime() + timeLimitMinutes * 60_000;
}

export function studentRouter(store: Store): Router {
  const router = Router();
  router.use(requireRole('Student'));

  const ownAttempt = (attemptId: string, studentId: string) => {
    const attempt = store.attempts.findById(attemptId);
    if (!attempt || attempt.getStudentId() !== studentId) return undefined;
    const quiz = store.quizzes.findById(attempt.getQuizId());
    return quiz ? { attempt, quiz } : undefined;
  };

  // Students never see marks or correct options until the teacher releases them.
  const studentView = (attempt: any, quiz: any) => {
    const released = store.isReleased(attempt.getId());
    const dto = attemptDto(attempt, quiz, store, released);
    if (!released) {
      dto.score = null;
      dto.responses = dto.responses.map((response: any) => ({ ...response, awardedPoints: null, graded: false }));
    }
    return dto;
  };

  router.get('/quizzes', (req, res) => {
    const now = new Date();
    const attempts = store.studentQuizService.getAttemptsByStudent(req.session.user!.id);
    const quizzes = store.studentQuizService.getAvailableQuizzes(now).map((quiz) => {
      const attempt = attempts.find((item) => item.getQuizId() === quiz.getId());
      return {
        ...quizDto(quiz, now >= quiz.getDeadline()),
        attemptId: attempt?.getId() ?? null,
        submitted: attempt?.isSubmitted() ?? false,
      };
    });
    res.json({ quizzes });
  });

  router.get('/attempts', (req, res) => {
    const attempts = store.studentQuizService.getAttemptsByStudent(req.session.user!.id).map((attempt) => {
      const quiz = store.quizzes.findById(attempt.getQuizId())!;
      return studentView(attempt, quiz);
    });
    res.json({ attempts: attempts.sort((a, b) => new Date(b.startedAt ?? b.submittedAt ?? 0).getTime() - new Date(a.startedAt ?? a.submittedAt ?? 0).getTime()) });
  });

  router.post('/attempts', async (req, res, next) => {
    try {
      const quizId = String(req.body?.quizId ?? '');
      const studentId = req.session.user!.id;
      const now = new Date();
      const quiz = store.quizzes.findById(quizId);
      if (!quiz || !quiz.isPublished()) { res.status(404).json({ message: 'This quiz is not available.' }); return; }

      const existing = store.attempts.findAll().find((item) => item.getQuizId() === quizId && item.getStudentId() === studentId);
      if (existing) { res.status(200).json({ attempt: studentView(existing, quiz), existing: true }); return; }

      // Rule M2-R5: a student who never submitted before the deadline gets zero.
      if (!quiz.isAvailable(now)) {
        const id = `a_${randomUUID()}`;
        const attempt = new quizAttempt(id, quizId, studentId);
        for (const question of quiz.getQuestions()) {
          const response = question.getFormat() === 'MCQ'
            ? new MCQResponse(question.getId(), '')
            : new writtenResponse(question.getId(), '');
          attempt.recordResponse(response);
          const points = question.grade(response as any);
          if (points !== undefined) response.setAwardedPoints(points, question.getPoints());
        }
        attempt.submit(quiz.getDeadline(), quiz.getDeadline());
        store.attempts.save(id, attempt);
        store.rememberStart(id, quiz.getDeadline());
        await store.flush();
        res.status(201).json({ attempt: studentView(attempt, quiz), zero: true });
        return;
      }

      const id = `a_${randomUUID()}`;
      const attempt = store.studentQuizService.startAttempt(id, quizId, studentId, now);
      if (!attempt) { res.status(409).json({ message: 'Attempt refused: quiz unavailable or already attempted.' }); return; }
      store.rememberStart(id, now);
      await store.flush();
      res.status(201).json({ attempt: studentView(attempt, quiz) });
    } catch (error) { next(error); }
  });

  router.get('/attempts/:id', (req, res) => {
    const found = ownAttempt(req.params.id, req.session.user!.id);
    if (!found) { res.status(404).json({ message: 'Attempt not found.' }); return; }
    const now = new Date();
    // Rule M2-R4: correct answers only after the deadline.
    res.json({ attempt: studentView(found.attempt, found.quiz) });
  });

  router.patch('/attempts/:id/answers', async (req, res, next) => {
    try {
      const found = ownAttempt(req.params.id, req.session.user!.id);
      if (!found) { res.status(404).json({ message: 'Attempt not found.' }); return; }
      const parsed = answerSchema.safeParse(req.body);
      if (!parsed.success) { res.status(400).json({ message: 'Invalid answer.', fields: errors(parsed.error) }); return; }
      const now = new Date();
      if (found.attempt.isSubmitted()) { res.status(409).json({ message: 'This attempt is already submitted and cannot be changed.' }); return; }
      if (timeExpired(store, found.attempt, found.quiz.getTimeLimitMinutes(), now)) {
        res.status(409).json({ message: 'The time limit has been reached. Submit your answers.' }); return;
      }
      const input = parsed.data;
      const response = input.selectedOptionId !== undefined
        ? new MCQResponse(input.questionId, input.selectedOptionId)
        : new writtenResponse(input.questionId, input.answerText ?? '');
      const ok = store.studentQuizService.recordAnswer(req.params.id, response);
      if (!ok) { res.status(409).json({ message: 'Answer refused: unknown question or submitted attempt.' }); return; }
      await store.flush();
      res.json({ attempt: studentView(found.attempt, found.quiz) });
    } catch (error) { next(error); }
  });

  router.post('/attempts/:id/submit', async (req, res, next) => {
    try {
      const found = ownAttempt(req.params.id, req.session.user!.id);
      if (!found) { res.status(404).json({ message: 'Attempt not found.' }); return; }
      const now = new Date();
      if (found.attempt.isSubmitted()) { res.json({ attempt: studentView(found.attempt, found.quiz), existing: true }); return; }
      const effectiveTime = timeExpired(store, found.attempt, found.quiz.getTimeLimitMinutes(), now)
        ? new Date((store.startedAt(found.attempt.getId()) ?? now).getTime() + (found.quiz.getTimeLimitMinutes() ?? 0) * 60_000)
        : now;
      const ok = store.studentQuizService.submitAttempt(req.params.id, effectiveTime);
      if (!ok) { res.status(409).json({ message: 'Submission refused: deadline passed or already submitted.' }); return; }
      await store.flush();
      res.json({ attempt: studentView(found.attempt, found.quiz) });
    } catch (error) { next(error); }
  });

  router.get('/results/:attemptId', (req, res) => {
    const found = ownAttempt(req.params.attemptId, req.session.user!.id);
    if (!found) { res.status(404).json({ message: 'Result not found.' }); return; }
    if (!found.attempt.isSubmitted()) { res.status(409).json({ message: 'Submit the assessment before viewing results.' }); return; }
    if (!store.isReleased(found.attempt.getId())) {
      res.json({ released: false, message: 'Your teacher has not released these results yet.' });
      return;
    }
    res.json({
      released: true,
      result: attemptDto(found.attempt, found.quiz, store, new Date() >= found.quiz.getDeadline()),
    });
  });

  return router;
}
