import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, CalendarDays, CheckCircle2, Clock3, Sparkles } from 'lucide-react';
import { useApi } from '../../hooks';
import { DashboardLayout, PageHead } from '../../components/Layout';
import { Badge, Button, Card, EmptyState, Spinner } from '../../components/ui';
import { formatDateTime } from '../../utils';
import type { Quiz } from '../../types';

export function StudentQuizzes() {
  const navigate = useNavigate();
  const { data, loading, error } = useApi<{ quizzes: Quiz[] }>('/student/quizzes');

  return (
    <DashboardLayout title="Available quizzes" subtitle="Published assessments you can take right now.">
      <PageHead title="Open assessments" description="Read the instructions, then start when you are ready." />
      {loading && <Spinner label="Loading available quizzes…" />}
      {error && <div className="auth-alert error">{error}</div>}
      {data && data.quizzes.length === 0 && (
        <Card><EmptyState icon={<BookOpenCheck size={26} />} title="No open quizzes" description="There are no published quizzes available before their deadline at the moment." /></Card>
      )}
      {data && data.quizzes.length > 0 && (
        <div className="quiz-grid">
          {data.quizzes.map((quiz) => (
            <Card className="quiz-card" key={quiz.id}>
              <div className="quiz-card-top"><h3>{quiz.title}</h3><Badge tone="success" dot>Open</Badge></div>
              <p>{quiz.description || 'No description provided.'}</p>
              {quiz.instructions && <div className="inline-note" style={{ fontSize: 11.5 }}>{quiz.instructions}</div>}
              <div className="quiz-meta">
                <span><BookOpenCheck size={13} />{quiz.questionCount} questions</span>
                <span><Sparkles size={13} />{quiz.totalPoints} pts</span>
                <span><CalendarDays size={13} />{formatDateTime(quiz.deadline)}</span>
                {quiz.timeLimitMinutes && <span><Clock3 size={13} />{quiz.timeLimitMinutes} min limit</span>}
              </div>
              <div className="quiz-card-foot">
                {quiz.submitted && <Badge tone="brand"><CheckCircle2 size={13} /> Submitted</Badge>}
                <Button size="sm" variant="primary" icon={<ArrowRight size={14} />} style={{ marginLeft: 'auto' }} onClick={() => navigate(`/student/quiz/${quiz.id}`)}>
                  {quiz.submitted ? 'Review' : quiz.attemptId ? 'Continue' : 'Start quiz'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
