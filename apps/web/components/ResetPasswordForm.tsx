'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authClient } from '../lib/client-auth';

const inputClass =
  'mt-1 text-white w-full rounded-md border border-white/50 px-3 m-2 py-2 outline-none focus:border-white/80 focus:border-b-2';

export default function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);

    const formData = new FormData(e.currentTarget);
    const newPassword = formData.get('password') as string;
    if (newPassword !== formData.get('confirm')) {
      return setErr("Passwords don't match");
    }

    setLoading(true);
    const { error } = await authClient.resetPassword({ newPassword, token });
    if (error) {
      setLoading(false);
      return setErr(error.message ?? 'Reset failed');
    }
    router.push('/signin');
  }

  return (
    <div className="relative flex min-h-screen w-screen items-center justify-center bg-neutral-950">
      <div className="absolute h-64 w-64 rounded-full bg-indigo-500/17 blur-3xl"></div>

      <div className="relative w-110 rounded-2xl border-white/15 bg-white/5 p-8 shadow-2xl backdrop-blur-md">
        <h2 className="m-4 font-sans text-xl font-bold text-white">𝓨𝓮𝓮𝓽𝓒𝓸𝓭𝓮</h2>
        <p className="m-4 text-white/60">Choose a new password.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {err && (
            <p className="rounded bg-red-50 p-3 text-sm text-red-600">{err}</p>
          )}

          <input
            name="password"
            type="password"
            placeholder="New password"
            autoComplete="new-password"
            minLength={8}
            required
            className={inputClass}
          />
          <input
            name="confirm"
            type="password"
            placeholder="Confirm password"
            autoComplete="new-password"
            minLength={8}
            required
            className={inputClass}
          />

          <button
            type="submit"
            disabled={loading}
            className="m-2 w-full rounded-md bg-white/90 px-3 py-2 text-black hover:cursor-pointer hover:bg-white/80 disabled:opacity-50"
          >
            {loading ? 'Resetting...' : 'Reset password'}
          </button>
        </form>

        <div className="text-md m-4 text-center text-white">
          <Link href="/forgot-password" className="hover:text-white/80">
            Request a new link
          </Link>
        </div>
      </div>
    </div>
  );
}
