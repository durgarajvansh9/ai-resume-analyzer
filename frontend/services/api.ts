const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// ── Resume ────────────────────────────────────────────────
export const analyzeResume = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`${BASE}/resume/upload`, { method: 'POST', body: formData });
  if (!res.ok) throw new Error('Resume analysis failed');
  return res.json();
};

// ── Interview ─────────────────────────────────────────────
export const startInterview = async (role: string, difficulty: string) => {
  const res = await fetch(`${BASE}/interview/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role, difficulty }),
  });
  if (!res.ok) throw new Error('Failed to start interview');
  return res.json();
};

export const submitAnswer = async (questionId: string, answer: string) => {
  const res = await fetch(`${BASE}/interview/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionId, answer }),
  });
  if (!res.ok) throw new Error('Failed to submit answer');
  return res.json();
};

export const getInterviewResult = async (sessionId: string) => {
  const res = await fetch(`${BASE}/interview/result/${sessionId}`);
  if (!res.ok) throw new Error('Failed to fetch result');
  return res.json();
};

// ── Job Match ─────────────────────────────────────────────
export const matchJob = async (resumeFile: File, jobDescription: string) => {
  const formData = new FormData();
  formData.append('resume', resumeFile);
  formData.append('jobDescription', jobDescription);
  const res = await fetch(`${BASE}/job/match`, { method: 'POST', body: formData });
  if (!res.ok) throw new Error('Job match failed');
  return res.json();
};
