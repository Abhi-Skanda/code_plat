'use client';
import { useState } from 'react';
import Editor from '@monaco-editor/react';

export function CodeEditor({ problemId }: { problemId: number }) {
  const [code, setCode] = useState(
    '# Read input with input() and print the answer\n'
  );
  const [submit, setSubmit] = useState(false);
  const [status, setStatus] = useState('');
  const [results, setResults] = useState<
    {
      input: string;
      expected: string;
      got: string;
      error: string;
      status: string;
    }[]
  >([]);

  async function Submit() {
    setSubmit(true);
    setResults([]);
    setStatus('QUEUED');
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId, code }),
      });
      if (!res.ok) return setStatus('Submission failed');
      const { id } = await res.json();
      for (let i = 0; i < 30; i++) {
        await new Promise((r) => {
          setTimeout(r, 1000);
        });
        const check = await fetch(`/api/submissions/${id}`);
        if (!check.ok) return setStatus('Could not fetch the result');
        const data = await check.json();
        setStatus(data.status);
        if (data.status !== 'QUEUED' && data.status !== 'RUNNING') return;
      }
      setStatus('Still processing, Check back later');
    } catch {
      setStatus('something went wrong');
    } finally {
      setSubmit(false);
    }
  }

  async function run() {
    setSubmit(true);
    setResults([]);
    setStatus('Running...');
    try {
      const res = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId, code }),
      });
      if (!res.ok) return setStatus('Run failed');
      const { id } = await res.json();

      for (let i = 0; i < 30; i++) {
        await new Promise((r) => setTimeout(r, 1000));
        const check = await fetch(`/api/run/${id}`);
        if (!check.ok) return setStatus('Could not fetch the result');
        const data = await check.json();
        if (data.state === 'failed') return setStatus('Run failed');
        if (data.state === 'completed') {
          setResults(data.results);
          return setStatus('');
        }
      }
      setStatus('Still processing, check back later');
    } catch {
      setStatus('Something went wrong');
    } finally {
      setSubmit(false);
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-white/15 bg-white/5">
      <div className="flex items-center justify-between px-4 py-2">
        <span className="text-sm text-white/70">Python</span>
        <div className="flex gap-2">
          <button
            onClick={run}
            disabled={submit}
            className="rounded-md border border-white/30 px-4 py-1 text-sm disabled:opacity-50 hover:cursor-pointer hover:bg-black"
          >
            Run
          </button>
          <button
            onClick={Submit}
            disabled={submit}
            className="rounded-md bg-white/90 px-4 py-1 text-sm text-black hover:cursor-pointer hover:bg-white/80 disabled:opacity-50"
          >
            Submit
          </button>
          <span>{status}</span>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          language="python"
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value ?? '')}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            automaticLayout: true,
          }}
        />
      </div>
      {results.length > 0 && (
        <div className="max-h-48 overflow-y-auto p-3 text-sm">
          {results.map((r, i) => (
            <pre
              key={i}
              className="mb-2 rounded bg-white/5 p-2 whitespace-pre-wrap"
            >
              {`Case ${i + 1}: ${r.status}\nInput:\n${r.input}\nExpected: ${r.expected}\nGot: ${r.got}${r.error}`}
            </pre>
          ))}
        </div>
      )}
    </div>
  );
}
