'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { startInterview, submitAnswer, getInterviewResult } from '../../services/api';

type Question = { id: string; question: string; order: number };
type AnswerResult = { score: number; feedback: string; improvements: string };
type ResultQuestion = Question & { answer: AnswerResult | null };
type SessionResult = { averageScore: number | null; questions: ResultQuestion[] };

type Step = 'setup' | 'questions' | 'results';

const ROLES = ['Frontend', 'Backend', 'MERN', 'DevOps', 'Data Science'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

export default function InterviewPage() {
  const [step, setStep] = useState<Step>('setup');
  const [role, setRole] = useState('Frontend');
  const [difficulty, setDifficulty] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState<Record<string, AnswerResult>>({});

  const [result, setResult] = useState<SessionResult | null>(null);

  const handleStart = async () => {
    setLoading(true);
    setError(null);
    try {
      const session = await startInterview(role, difficulty);
      setSessionId(session.id);
      setQuestions(session.questions);
      setStep('questions');
    } catch {
      setError('Failed to start session. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async (questionId: string) => {
    const ans = answers[questionId]?.trim();
    if (!ans) return;
    setSubmitting((s) => ({ ...s, [questionId]: true }));
    try {
      const res = await submitAnswer(questionId, ans);
      setSubmitted((s) => ({ ...s, [questionId]: res }));
    } catch {
      setError('Failed to submit answer.');
    } finally {
      setSubmitting((s) => ({ ...s, [questionId]: false }));
    }
  };

  const handleViewResults = async () => {
    if (!sessionId) return;
    setLoading(true);
    try {
      const res = await getInterviewResult(sessionId);
      setResult(res);
      setStep('results');
    } catch {
      setError('Failed to load results.');
    } finally {
      setLoading(false);
    }
  };

  const allAnswered = questions.length > 0 && questions.every((q) => submitted[q.id]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold">Interview Prep</h1>
        <p className="text-slate-400 text-sm mt-1">AI-generated questions with instant evaluation</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-950/50 border border-red-700 text-red-300 text-sm px-4 py-3">
          {error}
        </div>
      )}

      {/* ── Setup ── */}
      {step === 'setup' && (
        <div className="flex flex-col gap-6 bg-slate-800/40 border border-slate-700 rounded-2xl p-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm text-slate-400">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-slate-400">Difficulty</label>
            <div className="flex gap-3">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all
                    ${difficulty === d
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={handleStart}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 font-semibold text-sm transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Generating questions...
              </>
            ) : 'Start Interview'}
          </button>
        </div>
      )}

      {/* ── Questions ── */}
      {step === 'questions' && (
        <div className="flex flex-col gap-6">
          {questions.map((q, i) => (
            <div key={q.id} className="bg-slate-800/40 border border-slate-700 rounded-2xl p-5 flex flex-col gap-3">
              <p className="text-sm text-slate-400">Question {i + 1}</p>
              <p className="text-white font-medium">{q.question}</p>
              <textarea
                rows={4}
                placeholder="Type your answer..."
                value={answers[q.id] ?? ''}
                onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                disabled={!!submitted[q.id]}
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white resize-none focus:outline-none focus:border-indigo-500 disabled:opacity-50"
              />
              {!submitted[q.id] ? (
                <button
                  onClick={() => handleSubmitAnswer(q.id)}
                  disabled={submitting[q.id] || !answers[q.id]?.trim()}
                  className="self-end px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-sm font-medium transition-all"
                >
                  {submitting[q.id] ? 'Evaluating...' : 'Submit Answer'}
                </button>
              ) : (
                <div className="rounded-xl bg-slate-900 border border-slate-600 p-4 flex flex-col gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Score:</span>
                    <span className={`font-bold ${submitted[q.id].score >= 70 ? 'text-green-400' : submitted[q.id].score >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {submitted[q.id].score}/100
                    </span>
                  </div>
                  <div className="text-slate-300 text-xs prose prose-invert prose-xs max-w-none prose-p:my-0 prose-strong:text-white">
                    <ReactMarkdown>{submitted[q.id].feedback}</ReactMarkdown>
                  </div>
                  <div className="text-slate-300 text-xs prose prose-invert prose-xs max-w-none prose-p:my-0 prose-strong:text-white">
                    <span className="text-slate-500 not-prose">Improve: </span>
                    <ReactMarkdown>{submitted[q.id].improvements}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          ))}

          {allAnswered && (
            <button
              onClick={handleViewResults}
              disabled={loading}
              className="w-full py-3 rounded-xl bg-green-700 hover:bg-green-600 disabled:opacity-40 font-semibold text-sm transition-all"
            >
              {loading ? 'Loading results...' : 'View Full Results'}
            </button>
          )}
        </div>
      )}

      {/* ── Results ── */}
      {step === 'results' && result && (
        <div className="flex flex-col gap-6">
          <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-6 text-center">
            <p className="text-slate-400 text-sm mb-1">Overall Score</p>
            <p className={`text-5xl font-bold ${(result.averageScore ?? 0) >= 70 ? 'text-green-400' : (result.averageScore ?? 0) >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
              {result.averageScore ?? '—'}<span className="text-2xl text-slate-500">/100</span>
            </p>
          </div>
          {result.questions.map((q, i) => (
            <div key={q.id} className="bg-slate-800/40 border border-slate-700 rounded-2xl p-5 flex flex-col gap-2 text-sm">
              <p className="text-slate-400">Q{i + 1}: {q.question}</p>
              {q.answer && (
                <>
                  <p className="text-slate-300"><span className="text-slate-500">Score: </span>
                    <span className={`font-bold ${q.answer.score >= 70 ? 'text-green-400' : q.answer.score >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>{q.answer.score}/100</span>
                  </p>
                  <p className="text-slate-300"><span className="text-slate-500">Feedback: </span>{q.answer.feedback}</p>
                  <p className="text-slate-300"><span className="text-slate-500">Improve: </span>{q.answer.improvements}</p>
                </>
              )}
            </div>
          ))}
          <button
            onClick={() => { setStep('setup'); setQuestions([]); setAnswers({}); setSubmitted({}); setResult(null); }}
            className="w-full py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-sm font-medium transition-all"
          >
            Start New Interview
          </button>
        </div>
      )}
    </div>
  );
}
