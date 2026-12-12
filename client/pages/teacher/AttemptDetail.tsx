import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ClipboardCheck, Send } from 'lucide-react';
import { api } from '../../api';
import { useApi } from '../../hooks';
import { DashboardLayout } from '../../components/Layout';
import { Badge, Button, Card, EmptyState, Input, Spinner, useToast } from '../../components/ui';
import { formatDateTime } from '../../utils';
import type { Attempt, Question, ResponseItem } from '../../types';

function ReviewRow({ question, response, onGraded }: {
  question: Question; response: ResponseItem | undefined; onGraded: () => void;
}) {
  const { notify } = useToast();
  const [points, setPoints] = useState('');
  const [saving, setSaving] = useState(false);
  const attemptId = useParams().id!;

  const grade = async () => {
    setSaving(true);
    try {
      await api.post(`/teacher/attempts/${attemptId}/grade`, { questionId: question.id, points: Number(points) });
      notify('Mark saved.');
      onGraded();
    } catch (caught) { notify(caught instanceof Error ? caught.message : 'Grading refused.', 'danger'); }
    finally { setSaving(false); }
  };

  const selected = question.options.find((option) => option.id === response?.selectedOptionId);
  return (
    <div className="answer-review">
      <div className="review-head">
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="question-number">{question.number}</span>
          <div><strong style={{ fontSize: 13 }}>{question.prompt}</strong><div className="quiz-meta" style={{ marginTop: 4 }}><Badge tone={question.format === 'MCQ' ? 'brand' : 'warning'}>{question.format}</Badge><span>{question.points} pts</span></div></div>
        </div>
        <Badge tone={response?.graded ? 'success' : 'warning'}>{response?.graded ? `${response.awardedPoints} pts` : 'Awaiting grade'}</Badge>
      </div>
      <div className="review-answer">
        {question.format === 'MCQ' ? (
          <span>Selected: <strong>{selected?.label ?? 'No answer'}</strong> {selected?.isCorrect && <Badge tone="success">Correct option</Badge>}</span>
        ) : (
          <span>{response?.answerText || <em>No written answer provided.</em>}</span>
        )}
      </div>
      {question.format === 'Written' && !response?.graded && (
        <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <Input type="number" min="0" max={question.points} value={points} onChange={(event) => setPoints(event.target.value)} placeholder={`0 – ${question.points}`} style={{ width: 130 }} />
          <Button size="sm" loading={saving} icon={<CheckCircle2 size={15} />} onClick={grade}>Save mark</Button>
          <small style={{ color: 'var(--muted)' }}>Rubric: {question.rubric}</small>
        </div>
      )}
    </div>
  );
}

export function AttemptDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();
  const { data, loading, error, reload } = useApi<{ attempt: Attempt }>(`/teacher/attempts/${id}`);
  const [releasing, setReleasing] = useState(false);

  const release = async () => {
    setReleasing(true);
    try {
      await api.post(`/teacher/attempts/${id}/release`);
      notify('Results released to the student.');
      reload();
    } catch (caught) { notify(caught instanceof Error ? caught.message : 'Release refused.', 'danger'); }
    finally { setReleasing(false); }
  };

  if (loading) return <DashboardLayout title="Review attempt"><Spinner label="Loading submission…" /></DashboardLayout>;
  if (error || !data) return <DashboardLayout title="Review attempt"><div className="auth-alert error">{error || 'Attempt not found.'}</div></DashboardLayout>;
  const attempt = data.attempt;

  return (
    <DashboardLayout title="Review submission" subtitle={attempt.quizTitle}
      actions={<Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => navigate('/teacher/attempts')}>Back</Button>}>
      <div className="stat-grid">
        <Card className="stat-card"><div className="stat-label">Student</div><div className="stat-value" style={{ fontSize: 18 }}>{attempt.studentName ?? attempt.studentId}</div></Card>
        <Card className="stat-card"><div className="stat-label">Submitted</div><div className="stat-value" style={{ fontSize: 16 }}>{formatDateTime(attempt.submittedAt)}</div></Card>
        <Card className="stat-card"><div className="stat-label">Score</div><div className="stat-value">{attempt.score ?? '—'}<span style={{ fontSize: 14, color: 'var(--muted)' }}> / {attempt.totalPoints}</span></div></Card>
        <Card className="stat-card"><div className="stat-label">Status</div><div className="stat-value" style={{ fontSize: 16 }}>
          {attempt.pending > 0 ? `${attempt.pending} answer(s) to grade` : attempt.released ? 'Results released' : 'Ready to release'}
        </div></Card>
      </div>

      <Card>
        <div className="card-head"><h2>Answers</h2><div style={{ display: 'flex', gap: 8 }}>
          {attempt.submitted && attempt.pending === 0 && !attempt.released && <Button size="sm" variant="success" icon={<Send size={15} />} loading={releasing} onClick={release}>Release results</Button>}
          {attempt.released && <Badge tone="success" dot>Released</Badge>}
        </div></div>
        {attempt.questions.length === 0 ? <EmptyState icon={<ClipboardCheck size={24} />} title="No questions to review" description="This attempt has no saved questions." /> :
          attempt.questions.map((question) => (
            <ReviewRow key={question.id} question={question}
              response={attempt.responses.find((response) => response.questionId === question.id)} onGraded={reload} />
          ))}
      </Card>
    </DashboardLayout>
  );
}
