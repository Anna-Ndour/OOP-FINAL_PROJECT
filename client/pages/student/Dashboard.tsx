import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, CheckCircle2, ClipboardList, Clock3, FileQuestion } from 'lucide-react';
import { useApi } from '../../hooks';
import { DashboardLayout } from '../../components/Layout';
import { Badge, Button, Card, EmptyState, Spinner, StatCard } from '../../components/ui';
import { formatDate, relativeTime } from '../../utils';
import type { Attempt, Quiz } from '../../types';

export function StudentDashboard() {
  const navigate = useNavigate();
  const { data: quizzesData, loading: quizzesLoading } = useApi<{ quizzes: Quiz[] }>('/student/quizzes');
  const { data: attemptsData, loading: attemptsLoading } = useApi<{ attempts: Attempt[] }>('/student/attempts');

  const quizzes = quizzesData?.quizzes ?? [];
  const attempts = attemptsData?.attempts ?? [];
  const submitted = attempts.filter((attempt) => attempt.submitted).length;

  return (
    <DashboardLayout title="Your learning space" subtitle="Available assessments and everything you have submitted."
      actions={<Button icon={<BookOpenCheck size={16} />} onClick={() => navigate('/student/quizzes')}>Browse quizzes</Button>}>
      {(quizzesLoading || attemptsLoading) && <Spinner label="Loading your workspace…" />}
      {!quizzesLoading && !attemptsLoading && (
        <>
          <div className="stat-grid">
            <StatCard icon={<FileQuestion size={19} />} label="Available quizzes" value={quizzes.length} sub="Open before the deadline" />
            <StatCard icon={<ClipboardList size={19} />} label="Your attempts" value={attempts.length} tone="brand" />
            <StatCard icon={<CheckCircle2 size={19} />} label="Submitted" value={submitted} tone="success" />
            <StatCard icon={<Clock3 size={19} />} label="Results released" value={attempts.filter((attempt) => attempt.released).length} tone="warning" />
          </div>
          <div className="two-col">
            <div className="stack">
              <Card>
                <div className="card-head"><h2>Ready when you are</h2><Badge tone="brand" dot>Published</Badge></div>
                {quizzes.length === 0 ? (
                  <EmptyState icon={<BookOpenCheck size={24} />} title="Nothing available right now" description="Your teacher hasn't published an open quiz yet. Check back soon." />
                ) : quizzes.slice(0, 4).map((quiz) => (
                  <div className="activity-row" key={quiz.id}>
                    <span className="activity-dot" />
                    <div><strong>{quiz.title}</strong><div style={{ color: 'var(--muted)', fontSize: 11.5 }}>{quiz.questionCount} questions · {quiz.totalPoints} points · due {formatDate(quiz.deadline)}</div></div>
                    <Button size="sm" variant="secondary" icon={<ArrowRight size={14} />} style={{ marginLeft: 'auto' }} onClick={() => navigate(`/student/quiz/${quiz.id}`)}>
                      {quiz.submitted ? 'Review' : quiz.attemptId ? 'Continue' : 'Start'}
                    </Button>
                  </div>
                ))}
              </Card>
              <Card>
                <div className="card-head"><h2>Recent attempts</h2></div>
                {attempts.length === 0 ? <EmptyState icon={<ClipboardList size={24} />} title="No attempts yet" description="Your submitted work will appear here." /> :
                  attempts.slice(0, 5).map((attempt) => (
                    <div className="activity-row" key={attempt.id}>
                      <span className="activity-dot" style={{ background: attempt.submitted ? 'var(--success)' : 'var(--warning)' }} />
                      <div><strong>{attempt.quizTitle}</strong> <span style={{ color: 'var(--muted)', fontSize: 12 }}>{attempt.submitted ? 'submitted' : 'in progress'}</span></div>
                      <small>{relativeTime(attempt.startedAt ?? attempt.submittedAt)}</small>
                    </div>
                  ))}
              </Card>
            </div>
            <Card>
              <div className="card-head"><h2>How it works</h2></div>
              <div className="card-body stack">
                <div className="inline-note">1 · Open a quiz and answer at your own pace. Your answers are saved as you go.</div>
                <div className="inline-note">2 · Review everything before you submit — submitted work is locked.</div>
                <div className="inline-note">3 · Multiple-choice answers are graded instantly. Written answers are graded by your teacher, who releases the final result.</div>
              </div>
            </Card>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
