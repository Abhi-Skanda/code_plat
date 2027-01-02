import Link from 'next/link';
import { headers } from 'next/headers';
import { auth } from '../../lib/auth';
import { db } from '@repo/db';
import { SignOutButton } from '../../components/SignOutButton';
import { redirect } from 'next/navigation';
//headers() will make page render on each requiest so no need to force dynamic
export default async function Problems() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/signin');
  const problems = await db.problem.findMany({
    orderBy: { id: 'asc' },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      difficulty: true,
      tags: { select: { name: true } },
    },
  });

  return (
    <main className="min-h-screen bg-neutral-950 p-8 text-white">
      <div className="flex justify-between">
        <Link href="/" className="text-xl font-bold">
          𝓨𝓮𝓮𝓽𝓒𝓸𝓭𝓮
        </Link>
        <SignOutButton />
      </div>
      <h1 className="mt-6 mb-6 text-2xl font-bold">Problems</h1>
      <ul className="space-y-2">
        {problems.map((p) => (
          <li key={p.id}>
            <Link
              href={`/problems/${p.slug}`}
              className="flex justify-between rounded-md border border-white/15 bg-white/5 p-4 hover:bg-white/10"
            >
              <span>
                {p.id}. {p.title}
              </span>
              <span className="text-sm text-white/60">
                {p.tags.map((t) => t.name).join(', ')} · {p.difficulty}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
