import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock3, PartyPopper } from 'lucide-react';
import { useApi } from '../../hooks';
import { DashboardLayout, PageHead } from '../../components/Layout';
import { Badge, Button, Card, EmptyState, Spinner } from '../../components/ui';
import type { Attempt } from '../../types';

type ResultReply = { released: boolean; message?: string; result?: Attempt };

export function StudentResult() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useApi<ResultReply>(`/student/results/${attemptId}`);

  return (
    <DashboardLayout title="Your result" subtitle="Released by your teacher when grading is complete."
      actions={<Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => navigate('/student/attempts')}>My attempts</Button>}>
      <PageHead title={data?.result?.quizTitle ?? 'Assessment result'} description="Submitted work is final and cannot be modified." />
      {loading && <Spinner label="Loading result…" />}
      {error && <div className="auth-alert error">{error}</div>}
      {data && !data.released && (
        <Card><EmptyState icon={<Clock3 size={26} />} title="Results are not released yet"
          description={data.message ?? 'Your teacher has not released these results yet.'}
          action={<Button variant="secondary" onClick={() => navigate('/student/attempts')}>Back to attempts</Button>} /></Card>
      )}
      {data?.released && data.result && (
        <>
          <Card className="score-hero" style={{ marginBottom: 18 }}>
            <div className="score-ring" style={{
              background: `conic-gradient(var(--brand) ${(data.result.score ?? 0) / (data.result.totalPoints || 1) * 360}deg, #eceef5 0)`,
            }}><span>{data.result.score ?? 0}</span></div>
            <div className="score-detail">
              <Badge tone={(data.result.score ?? 0) >= data.result.passingScore ? 'success' : 'warning'} dot>
                {(data.result.score ?? 0) >= data.result.passingScore ? 'Passed' : 'Below pass mark'}
              </Badge>
              <h2 style={{ margin: '8px 0 4px' }}>{data.result.score} out of {data.result.totalPoints}</h2>
              <p style={{ color: 'var(--muted)' }}>Passing score: {data.result.passingScore} · Submitted {data.result.submittedAt ? new Date(data.result.submittedAt).toLocaleString() : '—'}</p>
              <p style={{ color: 'var(--success)', marginTop: 8, display: 'flex', gap: 6, alignItems: 'center' }}><PartyPopper size={16} />Your teacher has released this result.</p>
            </div>
          </Card>
          <Card>
            <div className="card-head"><h2>Answer review</h2><Badge tone="brand"><CheckCircle2 size={13} /> Fully graded</Badge></div>
            {data.result.questions.map((question) => {
              const response = data.result!.responses.find((item) => item.questionId === question.id);
              const selected = question.options.find((option) => option.id === response?.selectedOptionId);
              return (
                <div className="answer-review" key={question.id}>
                  <div className="review-head">
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <span className="question-number">{question.number}</span><strong style={{ fontSize: 13 }}>{question.prompt}</strong>
                    </div>
                    <Badge tone={response?.graded && (response.awardedPoints ?? 0) > 0 ? 'success' : 'danger'}>
                      {response?.awardedPoints ?? 0} / {question.points}
                    </Badge>
                  </div>
                  <div className="review-answer">{question.format === 'MCQ'
                    ? <>Your answer: <strong>{selected?.label ?? 'No answer'}</strong> {selected?.isCorrect && <Badge tone="success">Correct</Badge>}</>
                    : <>Your answer: {response?.answerText || <em>No answer provided.</em>}</>}</div>
                </div>
              );
            })}
          </Card>
        </>
      )}
    </DashboardLayout>
  );
}
