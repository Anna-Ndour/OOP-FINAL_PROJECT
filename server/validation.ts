import { z } from 'zod';

export const registerSchema = z.object({
  role: z.enum(['Teacher', 'Student']),
  name: z.string().trim().min(2, 'Name must have at least 2 characters').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must have at least 8 characters').max(128),
  department: z.string().trim().max(120).optional(),
  matricule: z.string().trim().max(120).optional(),
}).superRefine((value, context) => {
  if (value.role === 'Teacher' && !value.department) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['department'], message: 'Department is required for a teacher' });
  }
  if (value.role === 'Student' && !value.matricule) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['matricule'], message: 'Matricule is required for a student' });
  }
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const quizSchema = z.object({
  title: z.string().trim().min(3, 'Title must have at least 3 characters').max(200),
  description: z.string().trim().max(2000).default(''),
  instructions: z.string().trim().max(4000).default(''),
  passingScore: z.number().finite().min(0, 'Passing score cannot be negative'),
  deadline: z.string().datetime('Deadline must be a valid date'),
  timeLimitMinutes: z.number().int().positive().max(600).nullable().optional(),
});

export const mcqQuestionSchema = z.object({
  prompt: z.string().trim().min(3, 'Question prompt is required'),
  points: z.number().finite().positive('Points must be greater than 0'),
  format: z.literal('MCQ'),
  options: z.array(z.object({
    label: z.string().trim().min(1, 'Option label is required'),
    isCorrect: z.boolean(),
  })).min(2, 'An MCQ needs at least 2 options').refine(
    (options) => options.filter((option) => option.isCorrect).length === 1,
    'An MCQ must have exactly one correct answer',
  ),
  rubric: z.string().optional(),
});

export const writtenQuestionSchema = z.object({
  prompt: z.string().trim().min(3, 'Question prompt is required'),
  points: z.number().finite().positive('Points must be greater than 0'),
  format: z.literal('Written'),
  rubric: z.string().trim().min(1, 'A grading rubric is required'),
  options: z.array(z.any()).optional(),
});

export const questionSchema = z.discriminatedUnion('format', [mcqQuestionSchema, writtenQuestionSchema]);

export const answerSchema = z.object({
  questionId: z.string().min(1),
  selectedOptionId: z.string().optional(),
  answerText: z.string().max(20000).optional(),
});

export const gradeSchema = z.object({
  questionId: z.string().min(1),
  points: z.number().finite().min(0),
});

export function errors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}
