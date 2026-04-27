'use client';

import { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { analyzeResume } from '../services/api';

export default function Page() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File | null) => {
    if (f && f.type === 'application/pdf') {
      setFile(f);
      setResult(null);
      setError(null);
    } else if (f) {
      setError('Only PDF files are supported.');
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const res = await analyzeResume(file);
      if (res?.text) setResult(res.text);
      else setError('No response from server.');
    } catch {
      setError('Something went wrong. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0] ?? null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white flex flex-col items-center justify-start px-4 py-16">
      <div className="w-full max-w-2xl flex flex-col gap-8">

        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Resume Analyzer</h1>
          <p className="text-slate-400 text-sm">Upload your PDF resume and get AI-powered feedback instantly.</p>
        </div>

        {/* Drop zone */}
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`cursor-pointer rounded-2xl border-2 border-dashed transition-all p-10 flex flex-col items-center gap-3 text-center
            ${dragging ? 'border-indigo-400 bg-indigo-950/30' : 'border-slate-600 hover:border-slate-400 bg-slate-800/40'}`}
        >
          <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16v-8m0 0-3 3m3-3 3 3M4.5 19.5h15a1.5 1.5 0 0 0 1.5-1.5v-9a1.5 1.5 0 0 0-1.5-1.5h-4.379a1.5 1.5 0 0 1-1.06-.44L12 5.56a1.5 1.5 0 0 0-1.06-.44H4.5A1.5 1.5 0 0 0 3 6.75v11.25A1.5 1.5 0 0 0 4.5 19.5Z" />
          </svg>
          {file ? (
            <div>
              <p className="text-white font-medium">{file.name}</p>
              <p className="text-slate-400 text-xs mt-1">{(file.size / 1024).toFixed(1)} KB · PDF</p>
            </div>
          ) : (
            <div>
              <p className="text-slate-300 font-medium">Drop your PDF here</p>
              <p className="text-slate-500 text-xs mt-1">or click to browse</p>
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          />
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl bg-red-950/50 border border-red-700 text-red-300 text-sm px-4 py-3">
            {error}
          </div>
        )}

        {/* Analyze button */}
        <button
          onClick={handleAnalyze}
          disabled={!file || loading}
          className="w-full py-3 rounded-xl font-semibold text-sm transition-all
            bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed
            flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Analyzing...
            </>
          ) : 'Analyze Resume'}
        </button>

        {/* Result */}
        {result && (
          <div className="rounded-2xl bg-slate-800/60 border border-slate-700 p-6">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">
              AI Feedback
            </h2>
            <div className="prose prose-invert prose-sm max-w-none
              prose-headings:text-white prose-headings:font-semibold
              prose-strong:text-white
              prose-li:text-slate-300
              prose-p:text-slate-300 prose-p:leading-relaxed">
              <ReactMarkdown>{result}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
