import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Plus, Rocket, Save, Trash2 } from 'lucide-react';
import { api, ApiError } from '../../api';
import { useApi } from '../../hooks';
import { DashboardLayout } from '../../components/Layout';
import { Badge, Button, Card, Field, Input, Spinner, Textarea, useToast } from '../../components/ui';
import type { Quiz } from '../../types';

interface OptionDraft { label: string; isCorrect: boolean }

const toInputDate = (iso?: string | null): string => {
  if (!iso) return '';
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export function QuizEditor() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const { notify } = useToast();
  const { data, loading } = useApi<{ quiz: Quiz }>(isNew ? null : `/teacher/quizzes/${id}`);

  const [quiz, setQuiz] = useState<Quiz | null>(isNew ? null : null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [passingScore, setPassingScore] = useState('0');
  const [deadline, setDeadline] = useState(toInputDate(new Date(Date.now() + 7 * 86_400_000).toISOString()));
  const [timeLimit, setTimeLimit] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});

  const [format, setFormat] = useState<'MCQ' | 'Written'>('MCQ');
  const [prompt, setPrompt] = useState('');
  const [points, setPoints] = useState('4');
  const [rubric, setRubric] = useState('');
  const [options, setOptions] = useState<OptionDraft[]>([{ label: '', isCorrect: false }, { label: '', isCorrect: false }]);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (data?.quiz) {
      const loaded = data.quiz;
      setQuiz(loaded);
      setTitle(loaded.title);
      setDescription(loaded.description);
      setInstructions(loaded.instructions);
      setPassingScore(String(loaded.passingScore));
      setDeadline(toInputDate(loaded.deadline));
      setTimeLimit(loaded.timeLimitMinutes ? String(loaded.timeLimitMinutes) : '');
    }
  }, [data]);

  const payload = () => ({
    title, description, instructions,
    passingScore: Number(passingScore),
    deadline: new Date(deadline).toISOString(),
    timeLimitMinutes: timeLimit ? Number(timeLimit) : null,
  });

  const save = async (event?: FormEvent) => {
    event?.preventDefault();
    setSaving(true); setError(''); setFields({});
    try {
      if (isNew || !quiz) {
        const reply = await api.post<{ quiz: Quiz }>('/teacher/quizzes', payload());
        notify('Draft created. Add your questions now.');
        navigate(`/teacher/quizzes/${reply.quiz.id}`, { replace: true });
      } else {
        const reply = await api.patch<{ quiz: Quiz }>(`/teacher/quizzes/${quiz.id}`, payload());
        setQuiz(reply.quiz);
        notify('Quiz settings saved.');
      }
    } catch (caught) {
      if (caught instanceof ApiError) { setError(caught.message); setFields(caught.fields); }
      else setError('Unable to save the quiz.');
    } finally { setSaving(false); }
  };

  const addQuestion = async (event: FormEvent) => {
    event.preventDefault();
    if (!quiz) return;
    setAdding(true); setError('');
    try {
      const body = format === 'MCQ'
        ? { format: 'MCQ', prompt, points: Number(points), options }
        : { format: 'Written', prompt, points: Number(points), rubric };
      const reply = await api.post<{ quiz: Quiz }>(`/teacher/quizzes/${quiz.id}/questions`, body);
      setQuiz(reply.quiz);
      setPrompt(''); setPoints('4'); setRubric('');
      setOptions([{ label: '', isCorrect: false }, { label: '', isCorrect: false }]);
      notify('Question added.');
    } catch (caught) { notify(caught instanceof Error ? caught.message : 'Question refused.', 'danger'); }
    finally { setAdding(false); }
  };

  const removeQuestion = async (questionId: string) => {
    if (!quiz) return;
    try {
      const reply = await api.delete<{ quiz: Quiz }>(`/teacher/quizzes/${quiz.id}/questions/${questionId}`);
      setQuiz(reply.quiz);
      notify('Question removed.');
    } catch (caught) { notify(caught instanceof Error ? caught.message : 'Question cannot be removed.', 'danger'); }
  };

  const publish = async () => {
    if (!quiz) return;
    try {
      const reply = await api.post<{ quiz: Quiz }>(`/teacher/quizzes/${quiz.id}/publish`);
      setQuiz(reply.quiz);
      notify('Quiz published — students can now access it.');
    } catch (caught) { notify(caught instanceof Error ? caught.message : 'Publication refused.', 'danger'); }
  };

  if (!isNew && loading) return <DashboardLayout title="Quiz editor"><Spinner label="Loading quiz…" /></DashboardLayout>;
  if (!isNew && !quiz) return <DashboardLayout title="Quiz editor"><div className="auth-alert error">This quiz could not be found.</div></DashboardLayout>;

  return (
    <DashboardLayout title={isNew ? 'Create a quiz' : 'Edit quiz'} subtitle="Set the rules, shape the questions, then publish."
      actions={<Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => navigate('/teacher/quizzes')}>Back to quizzes</Button>}>
      <div className="page-head">
        <div><h1>{quiz?.title || 'New assessment'}</h1><p>{quiz ? `${quiz.questions.length} questions · ${quiz.totalPoints} points` : 'Start with the settings below.'}</p></div>
        {quiz && <Badge tone={quiz.published ? 'success' : 'warning'} dot>{quiz.published ? 'Published' : 'Draft'}</Badge>}
      </div>

      <form onSubmit={save}>
        <Card className="card-pad" style={{ marginBottom: 18 }}>
          <h2 style={{ marginBottom: 16 }}>Quiz settings</h2>
          {error && <div className="auth-alert error" style={{ marginBottom: 16 }}>{error}</div>}
          <div className="form-grid">
            <div className="full"><Field label="Title" error={fields.title} required><Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Web Foundations — Midterm" /></Field></div>
            <div className="full"><Field label="Description"><Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is this quiz about?" /></Field></div>
            <div className="full"><Field label="Instructions" hint="Shown to students before they begin"><Textarea value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Answer all questions..." /></Field></div>
            <Field label="Passing score" error={fields.passingScore} required><Input type="number" min="0" value={passingScore} onChange={(event) => setPassingScore(event.target.value)} /></Field>
            <Field label="Time limit (minutes)" hint="Optional"><Input type="number" min="1" value={timeLimit} onChange={(event) => setTimeLimit(event.target.value)} placeholder="No limit" /></Field>
            <div className="full"><Field label="Deadline" error={fields.deadline} required><Input type="datetime-local" value={deadline} onChange={(event) => setDeadline(event.target.value)} /></Field></div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Button type="submit" loading={saving} icon={<Save size={16} />}>{isNew ? 'Create draft' : 'Save changes'}</Button>
            {quiz && !quiz.published && <Button type="button" variant="success" icon={<Rocket size={16} />} onClick={publish}>Publish quiz</Button>}
            {quiz?.published && <span className="inline-note"><CheckCircle2 size={15} style={{ verticalAlign: '-3px', marginRight: 6 }} />Published quizzes are locked to protect student work.</span>}
          </div>
        </Card>
      </form>

      {quiz && (
        <>
          <div className="page-head"><div><h1>Questions</h1><p>Auto-graded MCQ and teacher-graded written answers.</p></div></div>
          {quiz.questions.map((question) => (
            <Card className="question-card" key={question.id}>
              <div className="question-head">
                <div style={{ display: 'flex', gap: 12 }}>
                  <span className="question-number">{question.number}</span>
                  <div><h3>{question.prompt}</h3><div className="quiz-meta" style={{ marginTop: 6 }}>
                    <Badge tone={question.format === 'MCQ' ? 'brand' : 'warning'}>{question.format === 'MCQ' ? 'Multiple choice' : 'Written'}</Badge>
                    <span>{question.points} points</span>
                  </div></div>
                </div>
                {!quiz.published && <button className="icon-button" onClick={() => removeQuestion(question.id)} aria-label="Remove question"><Trash2 size={16} /></button>}
              </div>
              {question.format === 'MCQ' ? (
                <div style={{ paddingLeft: 40 }}>
                  {question.options.map((option) => (
                    <div className="option-row" key={option.id}>
                      <span>{option.isCorrect ? <CheckCircle2 size={16} color="var(--success)" /> : <span style={{ width: 16 }} />}</span>
                      <span>{option.label}</span>
                      {option.isCorrect && <Badge tone="success">Correct</Badge>}
                    </div>
                  ))}
                </div>
              ) : <p style={{ paddingLeft: 40, color: 'var(--muted)', fontSize: 12.5 }}>Rubric: {question.rubric}</p>}
            </Card>
          ))}

          {!quiz.published && (
            <Card className="card-pad" style={{ marginTop: 18 }}>
              <h2 style={{ marginBottom: 16 }}>Add a question</h2>
              <form onSubmit={addQuestion}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                  <Button type="button" variant={format === 'MCQ' ? 'primary' : 'secondary'} size="sm" onClick={() => setFormat('MCQ')}>Multiple choice</Button>
                  <Button type="button" variant={format === 'Written' ? 'primary' : 'secondary'} size="sm" onClick={() => setFormat('Written')}>Written answer</Button>
                </div>
                <Field label="Question prompt" required><Input value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Write the question..." /></Field>
                <Field label="Points" required><Input type="number" min="1" value={points} onChange={(event) => setPoints(event.target.value)} /></Field>
                {format === 'MCQ' ? (
                  <>
                    <div className="field-label" style={{ marginBottom: 8 }}>Options <span className="field-required">*</span> — select exactly one correct answer</div>
                    {options.map((option, index) => (
                      <div className="option-row" key={index}>
                        <Input value={option.label} onChange={(event) => setOptions((current) => current.map((item, i) => i === index ? { ...item, label: event.target.value } : item))} placeholder={`Option ${index + 1}`} />
                        <label className="correct-toggle"><input type="radio" name="correct" checked={option.isCorrect} onChange={() => setOptions((current) => current.map((item, i) => ({ ...item, isCorrect: i === index })))} />Correct</label>
                        {options.length > 2 && <button type="button" className="icon-button" onClick={() => setOptions((current) => current.filter((_, i) => i !== index))}><Trash2 size={15} /></button>}
                      </div>
                    ))}
                    <Button type="button" variant="ghost" size="sm" icon={<Plus size={15} />} onClick={() => setOptions((current) => [...current, { label: '', isCorrect: false }])}>Add option</Button>
                  </>
                ) : (
                  <Field label="Grading rubric" required hint="Tell the teacher how to award points"><Textarea value={rubric} onChange={(event) => setRubric(event.target.value)} /></Field>
                )}
                <div style={{ marginTop: 16 }}><Button type="submit" loading={adding} icon={<Plus size={16} />}>Add question</Button></div>
              </form>
            </Card>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
