import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, Clock3, FileQuestion, Send } from 'lucide-react';
import { api } from '../../api';
import { DashboardLayout } from '../../components/Layout';
import { Badge, Button, Card, Modal, ProgressBar, Spinner, Textarea, useToast } from '../../components/ui';
import type { Attempt } from '../../types';

function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function TakeQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [review, setReview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const autoSubmitted = useRef(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.post<{ attempt: Attempt }>('/student/attempts', { quizId })
      .then((reply) => {
        if (!active) return;
        if (reply.attempt.submitted) { navigate(`/student/result/${reply.attempt.id}`, { replace: true }); return; }
        setAttempt(reply.attempt);
      })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : 'This quiz could not be opened.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [quizId, navigate]);

  const submit = useCallback(async () => {
    if (!attempt || submitting) return;
    setSubmitting(true);
    try {
      await api.post(`/student/attempts/${attempt.id}/submit`);
      notify('Your answers were submitted successfully.');
      navigate(`/student/result/${attempt.id}`, { replace: true });
    } catch (caught) { notify(caught instanceof Error ? caught.message : 'Submission refused.', 'danger'); }
    finally { setSubmitting(false); }
  }, [attempt, navigate, notify, submitting]);

  useEffect(() => {
    if (!attempt?.startedAt || !attempt.timeLimitMinutes) return;
    const limit = attempt.timeLimitMinutes;
    const end = new Date(attempt.startedAt).getTime() + limit * 60_000;
    const tick = () => {
      const left = end - Date.now();
      setRemaining(left);
      if (left <= 0 && !autoSubmitted.current && !attempt.submitted) {
        autoSubmitted.current = true;
        notify('Time is up — submitting your answers.', 'warning');
        void submit();
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [attempt, notify, submit]);

  const questions = attempt?.questions ?? [];
  const current = questions[index];
  const answered = useMemo(() => {
    if (!attempt) return new Set<string>();
    return new Set(attempt.responses.filter((response) =>
      (response.selectedOptionId && response.selectedOptionId !== '') || (response.answerText ?? '').trim().length > 0,
    ).map((response) => response.questionId));
  }, [attempt]);

  const responseFor = (questionId: string) => attempt?.responses.find((response) => response.questionId === questionId);

  const saveAnswer = async (questionId: string, body: Record<string, string>) => {
    setAttempt((currentAttempt) => {
      if (!currentAttempt) return currentAttempt;
      const others = currentAttempt.responses.filter((response) => response.questionId !== questionId);
      return { ...currentAttempt, responses: [...others, { questionId, selectedOptionId: null, answerText: null, awardedPoints: null, graded: false, ...body }] };
    });
    try {
      await api.patch(`/student/attempts/${attempt!.id}/answers`, { questionId, ...body });
    } catch (caught) { notify(caught instanceof Error ? caught.message : 'Answer could not be saved.', 'danger'); }
  };

  if (loading) return <DashboardLayout title="Assessment"><Spinner label="Opening your assessment…" /></DashboardLayout>;
  if (error || !attempt) return <DashboardLayout title="Assessment"><div className="auth-alert error">{error || 'Quiz unavailable.'}</div><Button style={{ marginTop: 16 }} onClick={() => navigate('/student/quizzes')}>Back to quizzes</Button></DashboardLayout>;

  const unansweredCount = questions.length - answered.size;

  return (
    <DashboardLayout title={attempt.quizTitle} subtitle="Your answers are saved as you go."
      actions={<Button variant="secondary" size="sm" icon={<ArrowLeft size={15} />} onClick={() => navigate('/student/quizzes')}>Exit</Button>}>
      <div className="take-shell">
        <div className="take-header">
          <div><h1 style={{ fontSize: 23 }}>{attempt.quizTitle}</h1><p style={{ color: 'var(--muted)', marginTop: 4 }}>Question {index + 1} of {questions.length} · {attempt.totalPoints} points</p></div>
          {remaining !== null && <div className={`timer${remaining < 120_000 ? ' urgent' : ''}`}><Clock3 size={17} />{formatRemaining(remaining)} remaining</div>}
        </div>
        <div className="take-instructions"><ClipboardCheck size={15} style={{ verticalAlign: '-3px', marginRight: 7 }} />Answer every question you can. You can move between questions freely and review everything before submitting.</div>
        <ProgressBar value={questions.length ? (answered.size / questions.length) * 100 : 0} tone={answered.size === questions.length ? 'success' : 'brand'} />
        <div style={{ fontSize: 11.5, color: 'var(--muted)', margin: '7px 0 20px' }}>{answered.size} of {questions.length} answered</div>

        <div className="take-layout">
          <div>
            {current && (
              <Card className="take-question" key={current.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <span className="question-number">{current.number}</span>
                  <Badge tone={current.format === 'MCQ' ? 'brand' : 'warning'}>{current.format === 'MCQ' ? 'Multiple choice' : `Written · ${current.points} pts`}</Badge>
                </div>
                <h2>{current.prompt}</h2>
                {current.format === 'MCQ' ? (
                  <div>
                    {current.options.map((option) => {
                      const selected = responseFor(current.id)?.selectedOptionId === option.id;
                      return (
                        <label key={option.id} className={`answer-option${selected ? ' selected' : ''}`}>
                          <input type="radio" name={`question-${current.id}`} checked={selected} onChange={() => saveAnswer(current.id, { selectedOptionId: option.id })} />
                          <span>{option.label}</span>
                          {selected && <Check size={16} color="var(--brand)" style={{ marginLeft: 'auto' }} />}
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <>
                    <Textarea rows={8} value={responseFor(current.id)?.answerText ?? ''}
                      onChange={(event) => saveAnswer(current.id, { answerText: event.target.value })}
                      placeholder="Write your answer here…" />
                    {current.rubric && <small style={{ color: 'var(--muted)', display: 'block', marginTop: 8 }}>Your teacher will grade this answer.</small>}
                  </>
                )}
                <div className="take-actions">
                  <Button variant="secondary" icon={<ArrowLeft size={16} />} disabled={index === 0} onClick={() => setIndex((value) => value - 1)}>Previous</Button>
                  {index < questions.length - 1
                    ? <Button icon={<ArrowRight size={16} />} onClick={() => setIndex((value) => value + 1)}>Next question</Button>
                    : <Button icon={<ClipboardCheck size={16} />} onClick={() => setReview(true)}>Review & submit</Button>}
                </div>
              </Card>
            )}
          </div>
          <Card className="take-nav-panel">
            <div className="card-body">
              <div className="field-label">Question navigation</div>
              <div className="question-dots">
                {questions.map((question, questionIndex) => (
                  <button key={question.id}
                    className={`q-dot${answered.has(question.id) ? ' answered' : ''}${questionIndex === index ? ' current' : ''}`}
                    onClick={() => setIndex(questionIndex)}>{question.number}</button>
                ))}
              </div>
              <div className="inline-note"><FileQuestion size={14} style={{ verticalAlign: '-3px', marginRight: 6 }} />{unansweredCount === 0 ? 'All questions answered.' : `${unansweredCount} unanswered question${unansweredCount === 1 ? '' : 's'}.`}</div>
              <Button style={{ width: '100%', marginTop: 14 }} variant="success" icon={<Send size={15} />} onClick={() => setReview(true)}>Submit assessment</Button>
              <div style={{ fontSize: 11, color: 'var(--faint)', marginTop: 10 }}>Submitted work cannot be changed.</div>
            </div>
          </Card>
        </div>
      </div>

      {review && (
        <Modal title="Ready to submit?" description="Take a moment to review your work."
          confirmLabel={submitting ? 'Submitting…' : 'Yes, submit'} onConfirm={submit} loading={submitting} onClose={() => setReview(false)}>
          <div className="card-body">
            <div className="inline-note">{unansweredCount === 0
              ? 'You have answered every question.'
              : `${unansweredCount} question${unansweredCount === 1 ? '' : 's'} will be submitted without an answer (0 points).`}</div>
            <p style={{ marginTop: 14, fontSize: 13, color: 'var(--muted)' }}>After submission your answers are locked. Multiple-choice questions are graded instantly; written answers are graded by your teacher.</p>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
