'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileUp, LoaderCircle } from 'lucide-react';
import { useApi } from './useApi';

const STEPS = ['Reading your PDF', 'Finding your experience and projects', 'Writing your portfolio', 'Almost done'];

export default function UploadResume({ compact = false }: { compact?: boolean }) {
  const api = useApi();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Parsing takes ~10–30 s; advance the status line so the wait reads as progress.
  useEffect(() => {
    if (!busy) return;
    setStep(0);
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 6000);
    return () => clearInterval(timer);
  }, [busy]);

  const handle = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      setError('Upload your resume as a PDF file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('That PDF is larger than 5 MB. Export a smaller version and try again.');
      return;
    }
    setBusy(true);
    try {
      const { portfolio } = await api.upload(file);
      router.push(`/dashboard/${portfolio.id}?new=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed. Try again.');
      setBusy(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handle(e.dataTransfer.files[0]); }}
        className={`flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed text-center transition-colors ${
          compact ? 'px-6 py-8' : 'px-6 py-16'
        } ${dragging ? 'border-cobalt bg-cobalt/5' : 'border-line bg-white hover:border-cobalt'} disabled:cursor-wait`}
      >
        {busy ? (
          <>
            <LoaderCircle className="animate-spin text-cobalt" size={30} />
            <p className="mt-4 text-[1.05rem] font-bold">{STEPS[step]}…</p>
            <p className="mt-1 text-[0.9rem] text-muted">This usually takes under 30 seconds.</p>
          </>
        ) : (
          <>
            <FileUp className="text-cobalt" size={30} />
            <p className="mt-4 text-[1.05rem] font-bold">Drop your resume PDF here, or click to choose it</p>
            <p className="mt-1 text-[0.9rem] text-muted">PDF up to 5 MB. Text-based PDFs work best; scanned images can’t be read.</p>
          </>
        )}
      </button>
      <input ref={input} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ''; }} />
      {error && (
        <p role="alert" className="mt-3 rounded-md bg-red-50 px-4 py-3 text-[0.9rem] text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}
