'use client';
import { useState } from 'react';
import Link from 'next/link';
import { authClient } from '../../lib/client-auth';

export default function ForgotPassword() {
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setSent(false);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const { error } = await authClient.requestPasswordReset({
      email: formData.get('email') as string,
      redirectTo: '/reset-password',
    });

    setLoading(false);
    if (error) return setErr(error.message ?? 'Something went wrong');
    setSent(true);
  }

  return (
    <div className="relative flex min-h-screen w-screen items-center justify-center bg-neutral-950">
      <div className="absolute h-64 w-64 rounded-full bg-indigo-500/17 blur-3xl"></div>

      <div className="relative w-110 rounded-2xl border-white/15 bg-white/5 p-8 shadow-2xl backdrop-blur-md">
        <h2 className="m-4 font-sans text-xl font-bold text-white">𝓨𝓮𝓮𝓽𝓒𝓸𝓭𝓮</h2>
        <p className="m-4 text-white/60">
          Enter your email to get a reset link.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {err && (
            <p className="rounded bg-red-50 p-3 text-sm text-red-600">{err}</p>
          )}
          {sent && (
            <p className="rounded bg-green-50 p-3 text-sm text-green-700">
              If that account exists, we&apos;ve sent a link.
            </p>
          )}

          <input
            name="email"
            type="email"
            placeholder="E-mail address"
            autoComplete="email"
            required
            className="m-2 mt-1 w-full rounded-md border border-white/50 px-3 py-2 text-white outline-none focus:border-b-2 focus:border-white/80"
          />

          <button
            type="submit"
            disabled={loading}
            className="m-2 w-full rounded-md bg-white/90 px-3 py-2 text-black hover:cursor-pointer hover:bg-white/80 disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send link'}
          </button>
        </form>

        <div className="text-md m-4 text-center text-white">
          <Link href="/signin" className="hover:text-white/80">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
