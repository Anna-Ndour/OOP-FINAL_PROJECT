import { useNavigate } from 'react-router-dom';
import { ArrowRight, ClipboardList, Eye } from 'lucide-react';
import { useApi } from '../../hooks';
import { DashboardLayout, PageHead } from '../../components/Layout';
import { Badge, Button, Card, EmptyState, Spinner } from '../../components/ui';
import { formatDateTime } from '../../utils';
import type { Attempt } from '../../types';

export function StudentAttempts() {
  const navigate = useNavigate();
  const { data, loading, error } = useApi<{ attempts: Attempt[] }>('/student/attempts');

  return (
    <DashboardLayout title="My attempts" subtitle="Your work and the status of every assessment.">
      <PageHead title="Attempt history" description="Results appear here once your teacher releases them." />
      {loading && <Spinner label="Loading attempts…" />}
      {error && <div className="auth-alert error">{error}</div>}
      {data && data.attempts.length === 0 && (
        <Card><EmptyState icon={<ClipboardList size={26} />} title="No attempts yet" description="Open an available quiz to get started." action={<Button icon={<ArrowRight size={15} />} onClick={() => navigate('/student/quizzes')}>Browse quizzes</Button>} /></Card>
      )}
      {data && data.attempts.length > 0 && (
        <Card>
          <table className="table">
            <thead><tr><th>Quiz</th><th>Status</th><th>Submitted</th><th>Score</th><th style={{ textAlign: 'right' }}>Action</th></tr></thead>
            <tbody>
              {data.attempts.map((attempt) => (
                <tr key={attempt.id}>
                  <td><span className="strong">{attempt.quizTitle}</span><span className="sub">{attempt.totalPoints} points</span></td>
                  <td>{!attempt.submitted ? <Badge tone="warning" dot>In progress</Badge>
                    : attempt.released ? <Badge tone="success" dot>Released</Badge> : <Badge tone="brand" dot>Grading in progress</Badge>}</td>
                  <td>{formatDateTime(attempt.submittedAt)}</td>
                  <td><span className="strong">{attempt.released && attempt.score !== null ? `${attempt.score} / ${attempt.totalPoints}` : 'Not released'}</span></td>
                  <td><div className="table-actions"><Button size="sm" variant="secondary" icon={<Eye size={14} />} onClick={() => navigate(attempt.submitted ? `/student/result/${attempt.id}` : `/student/quiz/${attempt.quizId}`)}>
                    {attempt.submitted ? 'View' : 'Continue'}</Button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </DashboardLayout>
  );
}
