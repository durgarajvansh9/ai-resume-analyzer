'use client';

import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { matchJob } from '../../services/api';

type MatchResult = {
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string;
};

export default function JobMatchPage() {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File | null) => {
    if (f?.type === 'application/pdf') { setResumeFile(f); setError(null); }
    else if (f) setError('Only PDF files are supported.');
  };
//  sdsdsd dsdsd
  const handleMatch = async () => {
    if (!resumeFile || !jobDescription.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await matchJob(resumeFile, jobDescription);
      setResult(res);
    } catch {
      setError('Match failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = !result ? ''
    : result.matchScore >= 70 ? 'text-green-400'
    : result.matchScore >= 40 ? 'text-yellow-400'
    : 'text-red-400';

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold">Job Match</h1>
        <p className="text-slate-400 text-sm mt-1">Upload your resume PDF and paste the job description</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-950/50 border border-red-700 text-red-300 text-sm px-4 py-3">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-4">
        {/* Resume PDF drop zone */}
        <div className="flex flex-col gap-2">
          <label className="text-sm text-slate-400">Resume (PDF)</label>
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0] ?? null); }}
            className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all p-8 flex flex-col items-center gap-2 text-center
              ${dragging ? 'border-indigo-400 bg-indigo-950/30' : 'border-slate-600 hover:border-slate-400 bg-slate-800/40'}`}
          >
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
            {resumeFile ? (
              <>
                <p className="text-white text-sm font-medium">{resumeFile.name}</p>
                <p className="text-slate-400 text-xs">{(resumeFile.size / 1024).toFixed(1)} KB · PDF</p>
              </>
            ) : (
              <>
                <p className="text-slate-300 text-sm">Drop your resume PDF here</p>
                <p className="text-slate-500 text-xs">or click to browse</p>
              </>
            )}
            <input ref={inputRef} type="file" accept="application/pdf" className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
          </div>
        </div>

        {/* Job description textarea */}
        <div className="flex flex-col gap-2">
          <label className="text-sm text-slate-400">Job Description</label>
          <textarea
            rows={8}
            placeholder="Paste the job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="bg-slate-800/40 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white resize-none focus:outline-none focus:border-indigo-500"
          />
        </div>

        <button
          onClick={handleMatch}
          disabled={loading || !resumeFile || !jobDescription.trim()}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 font-semibold text-sm transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Analyzing match...
            </>
          ) : 'Analyze Match'}
        </button>
      </div>

      {result && (
        <div className="flex flex-col gap-5">
          <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-6 text-center">
            <p className="text-slate-400 text-sm mb-1">Match Score</p>
            <p className={`text-5xl font-bold ${scoreColor}`}>
              {result.matchScore}<span className="text-2xl text-slate-500">%</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-5">
              <p className="text-green-400 text-sm font-semibold mb-3">Matched Skills</p>
              {result.matchedSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.matchedSkills.map((s) => (
                    <span key={s} className="bg-green-900/40 border border-green-700 text-green-300 text-xs px-2 py-1 rounded-lg">{s}</span>
                  ))}
                </div>
              ) : <p className="text-slate-500 text-xs">None found</p>}
            </div>
            <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-5">
              <p className="text-red-400 text-sm font-semibold mb-3">Missing Skills</p>
              {result.missingSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.missingSkills.map((s) => (
                    <span key={s} className="bg-red-900/40 border border-red-700 text-red-300 text-xs px-2 py-1 rounded-lg">{s}</span>
                  ))}
                </div>
              ) : <p className="text-slate-500 text-xs">None — great match!</p>}
            </div>
          </div>

          <div className="bg-slate-800/40 border border-slate-700 rounded-2xl p-5">
            <p className="text-indigo-400 text-sm font-semibold mb-2">Suggestions</p>
            <div className="prose prose-invert prose-sm max-w-none prose-p:text-slate-300 prose-strong:text-white prose-li:text-slate-300">
              <ReactMarkdown>{result.suggestions}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
