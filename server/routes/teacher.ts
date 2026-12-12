import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { getPool, type Row } from '../../src/storage/mysql';
import { Quiz } from '../../src/domain/Quiz';
import { MCQQuestion } from '../../src/domain/MCQQuestion';
import { writtenQuestion } from '../../src/domain/writtenQuestion';
import { answerOption } from '../../src/domain/answerOption';
import { attemptDto, quizDto } from '../dto';
import { requireRole } from '../auth';
import { gradeSchema, questionSchema, quizSchema, errors } from '../validation';
import type { Store } from '../store';

async function studentNames(): Promise<Map<string, string>> {
  const [rows] = await getPool().query("SELECT id, name FROM users WHERE role = 'Student'");
  return new Map((rows as Row[]).map((row) => [row.id as string, row.name as string]));
}

export function teacherRouter(store: Store): Router {
  const router = Router();
  router.use(requireRole('Teacher'));

  const ownQuizzes = (teacherId: string) => store.quizzes.findAll().filter((quiz) => quiz.getTeacherId() === teacherId);
  const ownAttempts = (quizzes: Quiz[]) => {
    const ids = new Set(quizzes.map((quiz) => quiz.getId()));
    return store.attempts.findAll().filter((attempt) => ids.has(attempt.getQuizId()));
  };
  const ownedAttempt = (attemptId: string, teacherId: string) => {
    const attempt = store.attempts.findById(attemptId);
    const quiz = attempt ? store.quizzes.findById(attempt.getQuizId()) : undefined;
    if (!attempt || !quiz || quiz.getTeacherId() !== teacherId) return undefined;
    return { attempt, quiz };
  };

  router.get('/overview', async (_req, res, next) => {
    try {
      const teacherId = _req.session.user!.id;
      const quizzes = ownQuizzes(teacherId);
      const attempts = ownAttempts(quizzes);
      const submitted = attempts.filter((attempt) => attempt.isSubmitted());
      const pending = submitted.filter((attempt) => attempt.getResponses().some((response) => !response.isGraded()));
      const names = await studentNames();
      const activity = [...attempts]
        .sort((a, b) => new Date(b.getSubmittedAt() ?? store.startedAt(b.getId()) ?? 0).getTime() - new Date(a.getSubmittedAt() ?? store.startedAt(a.getId()) ?? 0).getTime())
        .slice(0, 6)
        .map((attempt) => ({
          attemptId: attempt.getId(),
          student: names.get(attempt.getStudentId()) ?? 'Student',
          quiz: store.quizzes.findById(attempt.getQuizId())?.getTitle() ?? 'Quiz',
          submitted: attempt.isSubmitted(),
          at: (attempt.getSubmittedAt() ?? store.startedAt(attempt.getId()) ?? new Date()).toISOString(),
        }));
      const performance = quizzes.map((quiz) => {
        const quizAttempts = submitted.filter((attempt) => attempt.getQuizId() === quiz.getId());
        const scores = quizAttempts.map((attempt) => store.gradingService.getFinalScore(attempt.getId())).filter((score): score is number => score !== undefined);
        const average = scores.length ? Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 10) / 10 : null;
        return {
          id: quiz.getId(),
          title: quiz.getTitle(),
          published: quiz.isPublished(),
          submissions: quizAttempts.length,
          average,
          totalPoints: quiz.getTotalPoints(),
        };
      });
      res.json({
        quizCount: quizzes.length,
        publishedCount: quizzes.filter((quiz) => quiz.isPublished()).length,
        draftCount: quizzes.filter((quiz) => !quiz.isPublished()).length,
        submissionCount: submitted.length,
        pendingCount: pending.length,
        activity,
        performance,
      });
    } catch (error) { next(error); }
  });

  router.get('/quizzes', (req, res) => {
    const quizzes = ownQuizzes(req.session.user!.id)
      .sort((a, b) => b.getDeadline().getTime() - a.getDeadline().getTime())
      .map((quiz) => quizDto(quiz, true));
    res.json({ quizzes });
  });

  router.post('/quizzes', async (req, res, next) => {
    try {
      const parsed = quizSchema.safeParse(req.body);
      if (!parsed.success) { res.status(400).json({ message: 'Please check the form.', fields: errors(parsed.error) }); return; }
      const input = parsed.data;
      const id = `q_${randomUUID()}`;
      const quiz = store.quizService.createQuiz(
        id, req.session.user!.id, input.title, input.passingScore, new Date(input.deadline),
        input.timeLimitMinutes ?? undefined, input.description, input.instructions,
      );
      if (!quiz) { res.status(400).json({ message: 'Quiz refused by the domain rules.' }); return; }
      await store.flush();
      res.status(201).json({ quiz: quizDto(quiz, true) });
    } catch (error) { next(error); }
  });

  router.get('/quizzes/:id', (req, res) => {
    const quiz = store.quizzes.findById(req.params.id);
    if (!quiz || quiz.getTeacherId() !== req.session.user!.id) { res.status(404).json({ message: 'Quiz not found.' }); return; }
    res.json({ quiz: quizDto(quiz, true) });
  });

  router.patch('/quizzes/:id', async (req, res, next) => {
    try {
      const parsed = quizSchema.safeParse(req.body);
      if (!parsed.success) { res.status(400).json({ message: 'Please check the form.', fields: errors(parsed.error) }); return; }
      const input = parsed.data;
      const ok = store.quizService.editQuiz(
        req.params.id, input.title, input.passingScore, new Date(input.deadline),
        input.description, input.instructions, req.session.user!.id,
      );
      if (!ok) { res.status(409).json({ message: 'This quiz cannot be edited (published, not yours, or invalid values).' }); return; }
      await store.flush();
      res.json({ quiz: quizDto(store.quizzes.findById(req.params.id)!, true) });
    } catch (error) { next(error); }
  });

  router.post('/quizzes/:id/questions', async (req, res, next) => {
    try {
      const parsed = questionSchema.safeParse(req.body);
      if (!parsed.success) { res.status(400).json({ message: 'Please check the question.', fields: errors(parsed.error) }); return; }
      const input = parsed.data;
      let question: MCQQuestion | writtenQuestion;
      if (input.format === 'MCQ') {
        question = new MCQQuestion(
          `qn_${randomUUID()}`, input.prompt, input.points,
          input.options.map((option) => new answerOption(`op_${randomUUID()}`, option.label, option.isCorrect)),
        );
      } else {
        question = new writtenQuestion(`qn_${randomUUID()}`, input.prompt, input.points, input.rubric);
      }
      const ok = store.quizService.addQuestionToQuiz(req.params.id, question, req.session.user!.id);
      if (!ok) { res.status(409).json({ message: 'Question refused: invalid prompt, points, options, duplicate or published quiz.' }); return; }
      await store.flush();
      res.status(201).json({ quiz: quizDto(store.quizzes.findById(req.params.id)!, true) });
    } catch (error) { next(error); }
  });

  router.delete('/quizzes/:id/questions/:questionId', async (req, res, next) => {
    try {
      const ok = store.quizService.removeQuestionFromQuiz(req.params.id, req.params.questionId, req.session.user!.id);
      if (!ok) { res.status(409).json({ message: 'This question cannot be removed from a published quiz.' }); return; }
      await store.flush();
      res.json({ quiz: quizDto(store.quizzes.findById(req.params.id)!, true) });
    } catch (error) { next(error); }
  });

  router.post('/quizzes/:id/publish', async (req, res, next) => {
    try {
      const ok = store.quizService.publishQuiz(req.params.id, req.session.user!.id);
      if (!ok) { res.status(409).json({ message: 'Publication refused: a quiz needs a title, at least one question and a passing score within the total points.' }); return; }
      await store.flush();
      res.json({ quiz: quizDto(store.quizzes.findById(req.params.id)!, true) });
    } catch (error) { next(error); }
  });

  router.get('/attempts', async (req, res, next) => {
    try {
      const quizzes = ownQuizzes(req.session.user!.id);
      const names = await studentNames();
      const attempts = ownAttempts(quizzes).map((attempt) => ({
        ...attemptDto(attempt, store.quizzes.findById(attempt.getQuizId())!, store, true),
        studentName: names.get(attempt.getStudentId()) ?? 'Student',
      }));
      res.json({ attempts: attempts.sort((a, b) => new Date(b.startedAt ?? b.submittedAt ?? 0).getTime() - new Date(a.startedAt ?? a.submittedAt ?? 0).getTime()) });
    } catch (error) { next(error); }
  });

  router.get('/attempts/:id', (req, res) => {
    const found = ownedAttempt(req.params.id, req.session.user!.id);
    if (!found) { res.status(404).json({ message: 'Attempt not found.' }); return; }
    res.json({ attempt: attemptDto(found.attempt, found.quiz, store, true) });
  });

  router.post('/attempts/:id/grade', async (req, res, next) => {
    try {
      const parsed = gradeSchema.safeParse(req.body);
      if (!parsed.success) { res.status(400).json({ message: 'Invalid mark.', fields: errors(parsed.error) }); return; }
      const ok = store.gradingService.gradeWrittenResponse(
        req.params.id, parsed.data.questionId, req.session.user!.id, parsed.data.points,
      );
      if (!ok) { res.status(409).json({ message: 'Grading refused: not your quiz, already graded, or mark outside 0…maximum.' }); return; }
      await store.flush();
      const found = ownedAttempt(req.params.id, req.session.user!.id)!;
      res.json({ attempt: attemptDto(found.attempt, found.quiz, store, true) });
    } catch (error) { next(error); }
  });

  router.post('/attempts/:id/release', async (req, res, next) => {
    try {
      const found = ownedAttempt(req.params.id, req.session.user!.id);
      if (!found) { res.status(404).json({ message: 'Attempt not found.' }); return; }
      if (!found.attempt.isSubmitted() || store.gradingService.getFinalScore(req.params.id) === undefined) {
        res.status(409).json({ message: 'Results can only be released when every answer has been graded.' });
        return;
      }
      store.release(req.params.id);
      await store.flush();
      res.json({ attempt: attemptDto(found.attempt, found.quiz, store, true) });
    } catch (error) { next(error); }
  });

  router.get('/results/:quizId', (req, res) => {
    const quiz = store.quizzes.findById(req.params.quizId);
    if (!quiz || quiz.getTeacherId() !== req.session.user!.id) { res.status(404).json({ message: 'Quiz not found.' }); return; }
    const attempts = ownAttempts([quiz]).filter((attempt) => attempt.isSubmitted());
    const scores = attempts.map((attempt) => store.gradingService.getFinalScore(attempt.getId())).filter((score): score is number => score !== undefined);
    const average = scores.length ? Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 10) / 10 : 0;
    const passRate = scores.length ? Math.round((scores.filter((score) => score >= quiz.getPassingScore()).length / scores.length) * 100) : 0;
    const perQuestion = quiz.getQuestions().map((question) => {
      let earned = 0;
      let graded = 0;
      for (const attempt of attempts) {
        const response = attempt.getResponses().find((item) => item.getQuestionId() === question.getId());
        if (response?.isGraded()) { earned += response.getAwardedPoints() ?? 0; graded++; }
      }
      return {
        id: question.getId(),
        prompt: question.getPrompt(),
        points: question.getPoints(),
        format: question.getFormat(),
        average: graded ? Math.round((earned / graded) * 10) / 10 : null,
        gradedCount: graded,
      };
    });
    res.json({ result: { quiz: quizDto(quiz, true), submissions: attempts.length, average, passRate, passMark: quiz.getPassingScore(), totalPoints: quiz.getTotalPoints(), perQuestion } });
  });

  return router;
}
