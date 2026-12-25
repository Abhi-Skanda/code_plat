'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '../lib/client-auth';
export const SignUp = () => {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    await authClient.signUp.email(
      {
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        password: formData.get('password') as string,
      },
      {
        onError: (ctx) => {
          setErr(ctx.error.message);
          setLoading(false);
        },
        onSuccess: () => {
          setLoading(false);
          setSent(true);
        },
      }
    );
  }

  const redirect = () => {
    router.push('/signin');
  };

  const signinGithub = async () => {
    const { error } = await authClient.signIn.social({
      provider: 'github',
      callbackURL: '/dashboard',
    });
    if (error) setErr(error.message ?? 'Sign in failed');
  };

  const signinGoogle = async () => {
    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: '/dashboard',
    });
    if (error) setErr(error.message ?? 'Sign in failed');
  };

  return (
    <div className="relative h-137 w-110 rounded-2xl border-white/15 bg-white/5 p-8 shadow-2xl backdrop-blur-md">
      {sent && (
        <p className="rounded bg-green-50 p-3 text-sm text-green-700">
          Check your email to verify your account.
        </p>
      )}
      <h2 className="m-4 font-sans text-xl font-bold text-white">𝓨𝓮𝓮𝓽𝓒𝓸𝓭𝓮</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {err && (
          <p className="rounded bg-red-50 p-3 text-sm text-red-600">{err}</p>
        )}

        <div>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Username"
            autoComplete="name"
            required
            className="m-2 mt-1 w-full rounded-md border border-white/50 px-3 py-2 text-white outline-none focus:border-b-2 focus:border-white/80"
          />
        </div>

        <div>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="E-mail address"
            autoComplete="email"
            required
            className="m-2 mt-1 w-full rounded-md border border-white/50 px-3 py-2 text-white outline-none focus:border-b-2 focus:border-white/80"
          />
        </div>

        <div>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Password"
            minLength={8}
            autoComplete="new-password"
            required
            className="m-2 mt-1 w-full rounded-md border border-white/50 px-3 py-2 text-white outline-none focus:border-b-2 focus:border-white/80"
          />
          <label className="m-2 text-sm text-white/75">
            At least 8 characters, with letters and numbers.
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="m-2 w-full rounded-md bg-white/90 px-3 py-2 text-black hover:cursor-pointer hover:bg-white/80 disabled:opacity-50"
        >
          {loading ? 'Creating account...' : 'SignUp'}
        </button>
      </form>
      <div className="text-md m-4 flex justify-between text-white">
        <p>Have an account?</p>
        <button
          className="hover:cursor-pointer hover:text-white/80"
          onClick={redirect}
        >
          Sign In
        </button>
      </div>
      <p className="text-md text-center text-white/60">
        or you can sign in with
      </p>
      <div className="flex items-center justify-center">
        <button
          onClick={signinGoogle}
          className="m-2 rounded-full bg-gray-700 p-1 hover:cursor-pointer hover:bg-gray-600"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 32 32"
          >
            <path
              d="M16 3
            C8.8 3 3 8.8 3 16 C3 23.2 8.8 29 16 29 C23.2 29 29 23.2 29 16  L29 14  L16 14  L16 19  L23.5 19 C22.3 22.1 19.4 24 16 24
            C11.6 24 8 20.4 8 16 C8 11.6 11.6 8 16 8 C18.8 8 21 9.2 22.5 11.2 L26.5 8.5 C24 5 20.2 3 16 3Z"
              fill="black"
            />
          </svg>
        </button>
        <button
          onClick={signinGithub}
          className="m-2 rounded-full bg-gray-700 p-1 hover:cursor-pointer hover:bg-gray-600"
        >
          <svg
            xmlns="http://w3.org"
            width="16"
            height="16"
            fill="currentColor"
            viewBox="0 0 16 16"
          >
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
          </svg>
        </button>
      </div>
    </div>
  );
};
