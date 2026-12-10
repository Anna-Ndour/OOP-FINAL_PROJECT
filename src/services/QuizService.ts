import type { Repository } from "../storage/Repository";
import { Quiz } from "../domain/Quiz";
import type { Question } from "../domain/Question";
import { MCQQuestion } from "../domain/MCQQuestion";
import { TrueFalseQuestion } from "../domain/TrueFalseQuestion";
import { ShortAnswerQuestion } from "../domain/ShortAnswerQuestion";
import { WrittenQuestion } from "../domain/WrittenQuestion";

export type QuestionInput =
  | { type: "mcq"; prompt: string; points: number; choices: string[]; correctChoiceIndex: number }
  | { type: "true_false"; prompt: string; points: number; correctAnswer: boolean | null }
  | { type: "short_answer"; prompt: string; points: number; expectedAnswer: string }
  | { type: "written"; prompt: string; points: number };

export type CreateQuizResult = { ok: true; quiz: Quiz } | { ok: false; reason: string };

export class QuizService {
  private readonly quizzes: Repository<Quiz>;
  private nextQuizNumber: number;
  private nextQuestionNumber: number;

  public constructor(quizzes: Repository<Quiz>) {
    this.quizzes = quizzes;
    this.nextQuizNumber = maxNumericSuffix(quizzes.findAll().map((quiz) => quiz.getId())) + 1;
    this.nextQuestionNumber = maxNumericSuffix(
      quizzes.findAll().flatMap((quiz) => quiz.getQuestions().map((question) => question.getId()))
    ) + 1;
  }

  public createQuestion(input: QuestionInput): Question {
    const id = `Q${this.nextQuestionNumber++}`;
    switch (input.type) {
      case "mcq":
        return new MCQQuestion(id, input.prompt, input.points, input.choices, input.correctChoiceIndex);
      case "true_false":
        return new TrueFalseQuestion(id, input.prompt, input.points, input.correctAnswer);
      case "short_answer":
        return new ShortAnswerQuestion(id, input.prompt, input.points, input.expectedAnswer);
      case "written":
        return new WrittenQuestion(id, input.prompt, input.points);
    }
  }

  public createQuiz(
    teacherId: string,
    title: string,
    timeLimit: number,
    passingScore: number,
    questionInputs: QuestionInput[]
  ): CreateQuizResult {
    const quiz = new Quiz(`QUIZ-${this.nextQuizNumber++}`, teacherId, title, timeLimit, passingScore);
    for (const input of questionInputs) {
      const question = this.createQuestion(input);
      const error = question.validate();
      if (error !== null) return { ok: false, reason: error };
      quiz.addQuestion(question);
    }
    const readyError = quiz.validateReady();
    if (readyError !== null) return { ok: false, reason: readyError };
    quiz.publish();
    this.quizzes.save(quiz);
    return { ok: true, quiz };
  }

  public addQuestionToQuiz(quizId: string, input: QuestionInput): CreateQuizResult {
    const quiz = this.quizzes.findById(quizId);
    if (quiz === undefined) return { ok: false, reason: "Quiz not found" };
    const question = this.createQuestion(input);
    const error = question.validate();
    if (error !== null) return { ok: false, reason: error };
    quiz.addQuestion(question);
    this.quizzes.save(quiz);
    return { ok: true, quiz };
  }

  public editQuiz(quizId: string, title: string, timeLimit: number, passingScore: number): CreateQuizResult {
    const quiz = this.quizzes.findById(quizId);
    if (quiz === undefined) return { ok: false, reason: "Quiz not found" };
    const error = quiz.updateDetails(title, timeLimit, passingScore);
    if (error !== null) return { ok: false, reason: error };
    this.quizzes.save(quiz);
    return { ok: true, quiz };
  }

  public removeQuestionFromQuiz(quizId: string, questionId: string): CreateQuizResult {
    const quiz = this.quizzes.findById(quizId);
    if (quiz === undefined) return { ok: false, reason: "Quiz not found" };
    const error = quiz.removeQuestion(questionId);
    if (error !== null) return { ok: false, reason: error };
    this.quizzes.save(quiz);
    return { ok: true, quiz };
  }

  public publishQuiz(quizId: string): CreateQuizResult {
    const quiz = this.quizzes.findById(quizId);
    if (quiz === undefined) return { ok: false, reason: "Quiz not found" };
    const readyError = quiz.validateReady();
    if (readyError !== null) return { ok: false, reason: readyError };
    quiz.publish();
    this.quizzes.save(quiz);
    return { ok: true, quiz };
  }

  public getAllQuizzes(): Quiz[] {
    return this.quizzes.findAll();
  }
}

function maxNumericSuffix(ids: string[]): number {
  let max = 0;
  for (const id of ids) {
    const match = /(\d+)$/.exec(id);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return max;
}
