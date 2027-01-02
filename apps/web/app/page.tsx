import Link from 'next/link';
import { headers } from 'next/headers';
import { auth } from '../lib/auth';
import { VerifiedToast } from '../components/VerifiedToast';
import { SignOutButton } from '../components/SignOutButton';

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ verified?: string; error?: string }>;
}) {
  const { verified, error } = await searchParams;
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      {verified && !error && <VerifiedToast />}

      <nav className="flex items-center justify-between p-6">
        <Link href="/" className="text-xl font-bold">
          𝓨𝓮𝓮𝓽𝓒𝓸𝓭𝓮
        </Link>
        <div className="flex gap-6 text-white/80">
          <Link href="/problems">Problems</Link>
          {session ? (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <SignOutButton />
            </>
          ) : (
            <Link href="/signin">Sign In</Link>
          )}
        </div>
      </nav>

      <section className="flex flex-col items-center gap-6 px-6 pt-32 text-center">
        <h1 className="text-5xl font-bold">Practice. Submit. Improve.</h1>
        <p className="max-w-md text-white/60">
          Solve coding problems and get your verdict.
        </p>
        <Link
          href="/problems"
          className="rounded-md bg-white/90 px-6 py-3 text-black hover:bg-white/80"
        >
          Start solving
        </Link>
      </section>
    </main>
  );
}
