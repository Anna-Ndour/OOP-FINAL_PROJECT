import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, Eye, Users } from 'lucide-react';
import { useApi } from '../../hooks';
import { DashboardLayout, PageHead } from '../../components/Layout';
import { Badge, Button, Card, EmptyState, Spinner } from '../../components/ui';
import { formatDateTime } from '../../utils';
import type { Attempt } from '../../types';

export function Attempts() {
  const navigate = useNavigate();
  const { data, loading, error } = useApi<{ attempts: Attempt[] }>('/teacher/attempts');

  return (
    <DashboardLayout title="Submissions" subtitle="Review student work, grade written answers and release results.">
      <PageHead title="Student attempts" description="Every row is a real submission stored in the database." />
      {loading && <Spinner label="Loading submissions…" />}
      {error && <div className="auth-alert error">{error}</div>}
      {data && data.attempts.length === 0 && (
        <Card><EmptyState icon={<Users size={26} />} title="No submissions yet" description="Once students submit a published quiz, their work will appear here for grading." /></Card>
      )}
      {data && data.attempts.length > 0 && (
        <Card>
          <table className="table">
            <thead><tr><th>Student</th><th>Quiz</th><th>Status</th><th>Submitted</th><th>Score</th><th style={{ textAlign: 'right' }}>Action</th></tr></thead>
            <tbody>
              {data.attempts.map((attempt) => (
                <tr key={attempt.id}>
                  <td><span className="strong">{attempt.studentName ?? 'Student'}</span></td>
                  <td><span className="strong">{attempt.quizTitle}</span><span className="sub">{attempt.totalPoints} points total</span></td>
                  <td>
                    {!attempt.submitted ? <Badge tone="neutral">In progress</Badge>
                      : attempt.pending > 0 ? <Badge tone="warning" dot>{attempt.pending} to grade</Badge>
                        : attempt.released ? <Badge tone="success" dot>Released</Badge> : <Badge tone="brand" dot>Graded</Badge>}
                  </td>
                  <td>{formatDateTime(attempt.submittedAt)}</td>
                  <td><span className="strong">{attempt.score === null ? '—' : `${attempt.score} / ${attempt.totalPoints}`}</span></td>
                  <td><div className="table-actions"><Button size="sm" variant="secondary" icon={<Eye size={14} />} onClick={() => navigate(`/teacher/attempts/${attempt.id}`)}>Review</Button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </DashboardLayout>
  );
}
