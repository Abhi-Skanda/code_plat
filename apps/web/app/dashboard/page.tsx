import Link from 'next/link';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@repo/db';
import { auth } from '../../lib/auth';
import { SignOutButton } from '../../components/SignOutButton';

const LEVELS = [
  { key: 'EASY', label: 'Easy', bar: 'bg-emerald-400' },
  { key: 'MEDIUM', label: 'Medium', bar: 'bg-amber-400' },
  { key: 'HARD', label: 'Hard', bar: 'bg-rose-400' },
] as const;

const card =
  'rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-md';

export default async function Dashboard() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/signin');
  const userId = session.user.id;

  const [totals, solved, recent, bookmarks, attempts, accepted] =
    await Promise.all([
      db.problem.groupBy({ by: ['difficulty'], _count: { _all: true } }),
      db.problem.findMany({
        where: { submissions: { some: { userId, status: 'ACCEPTED' } } },
        select: { difficulty: true },
      }),
      db.submission.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          status: true,
          language: true,
          createdAt: true,
          problem: { select: { slug: true, title: true } },
        },
      }),
      db.bookmark.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { problem: { select: { slug: true, title: true } } },
      }),
      db.submission.count({ where: { userId } }),
      db.submission.count({ where: { userId, status: 'ACCEPTED' } }),
    ]);

  const levels = LEVELS.map((level) => {
    const total =
      totals.find((t) => t.difficulty === level.key)?._count._all ?? 0;
    const done = solved.filter((p) => p.difficulty === level.key).length;
    return { ...level, total, done };
  });
  const totalProblems = levels.reduce((sum, l) => sum + l.total, 0);
  const acceptance = attempts ? Math.round((accepted / attempts) * 100) : 0;

  return (
    <main className="relative min-h-screen overflow-hidden bg-neutral-950 text-white">
      <div className="absolute top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-indigo-500/17 blur-3xl" />

      <div className="relative mx-auto max-w-5xl space-y-6 p-6">
        <nav className="flex items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            𝓨𝓮𝓮𝓽𝓒𝓸𝓭𝓮
          </Link>
          <div className="flex items-center gap-6 text-white/80">
            <Link href="/problems" className="hover:text-white">
              Problems
            </Link>
            <SignOutButton />
          </div>
        </nav>

        <header className="pt-6">
          <h1 className="text-3xl font-bold">
            Welcome back, {session.user.name}
          </h1>
          <p className="mt-1 text-white/60">
            {attempts
              ? `${acceptance}% of your ${attempts} submissions were accepted.`
              : 'Submit your first solution to start tracking progress.'}
          </p>
        </header>

        <section className={card}>
          <h2 className="text-lg font-semibold">
            {solved.length} of {totalProblems} problems solved
          </h2>
          <div className="mt-5 space-y-4">
            {levels.map((l) => (
              <div key={l.key}>
                <div className="mb-1 flex justify-between text-sm text-white/70">
                  <span>{l.label}</span>
                  <span>
                    {l.done}/{l.total}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10">
                  <div
                    className={`h-2 rounded-full ${l.bar}`}
                    style={{
                      width: `${l.total ? (l.done / l.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-6 md:grid-cols-3">
          <section className={`${card} md:col-span-2`}>
            <h2 className="mb-3 text-lg font-semibold">Recent submissions</h2>
            {recent.length === 0 && (
              <Link href="/problems" className="text-white/60 underline">
                Pick a problem
              </Link>
            )}
            <ul className="divide-y divide-white/10">
              {recent.map((s) => (
                <li key={s.id} className="flex justify-between gap-4 py-3">
                  <div>
                    <Link
                      href={`/problems/${s.problem.slug}`}
                      className="hover:underline"
                    >
                      {s.problem.title}
                    </Link>
                    <p className="text-sm text-white/50">
                      {s.language.toLowerCase()},{' '}
                      {s.createdAt.toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <span
                    className={
                      s.status === 'ACCEPTED'
                        ? 'text-emerald-400'
                        : s.status === 'QUEUED' || s.status === 'RUNNING'
                          ? 'text-amber-400'
                          : 'text-rose-400'
                    }
                  >
                    {s.status.replaceAll('_', ' ').toLowerCase()}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className={card}>
            <h2 className="mb-3 text-lg font-semibold">Bookmarks</h2>
            {bookmarks.length === 0 && (
              <p className="text-white/60">Nothing saved yet.</p>
            )}
            <ul className="space-y-2">
              {bookmarks.map(({ problem }) => (
                <li key={problem.slug}>
                  <Link
                    href={`/problems/${problem.slug}`}
                    className="text-white/80 hover:text-white"
                  >
                    {problem.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
