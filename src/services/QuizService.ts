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
    this.nextQuizNumber = 1;
    this.nextQuestionNumber = 1;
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

  public getAllQuizzes(): Quiz[] {
    return this.quizzes.findAll();
  }
}
