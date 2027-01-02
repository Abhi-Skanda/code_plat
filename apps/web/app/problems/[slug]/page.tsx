import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { db } from '@repo/db';
import { auth } from '../../../lib/auth';
import { CodeEditor } from '../../../components/CodeEditor';

export default async function ProblemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect('/signin');

  const { slug } = await params;
  const problem = await db.problem.findUnique({
    where: { slug },
    include: { tags: true, testCases: { where: { isSample: true } } },
  });
  if (!problem) notFound();

  return (
    <main className="flex min-h-screen flex-col bg-neutral-950 text-white md:h-screen">
      <nav className="flex justify-between px-4 py-3">
        <Link href="/" className="font-bold">
          𝓨𝓮𝓮𝓽𝓒𝓸𝓭𝓮
        </Link>
        <Link href="/problems" className="text-white/70 hover:text-white">
          Problems
        </Link>
      </nav>

      <div className="flex min-h-0 flex-1 flex-col gap-2 px-2 pb-2 md:flex-row">
        <section className="overflow-y-auto rounded-xl border border-white/15 bg-white/5 p-6 md:w-1/2">
          <h1 className="text-2xl font-bold">
            {problem.id}. {problem.title}
          </h1>
          <p className="mt-1 text-sm text-white/60">
            {problem.difficulty.toLowerCase()},{' '}
            {problem.tags.map((t) => t.name).join(', ')}
          </p>
          <p className="mt-5 leading-relaxed whitespace-pre-wrap">
            {problem.description}
          </p>

          {problem.testCases.map((t, i) => (
            <div key={t.id} className="mt-6">
              <h2 className="mb-2 font-semibold">Example {i + 1}</h2>
              <pre className="overflow-x-auto rounded-md bg-white/5 p-3 text-sm">
                {`Input:\n${t.input}\n\nOutput:\n${t.expected}`}
              </pre>
            </div>
          ))}

          <p className="mt-6 text-sm text-white/60">
            Time limit: {problem.timeLimitMs} ms, memory limit:{' '}
            {problem.memoryLimitMb} MB
          </p>
        </section>

        <section className="h-[70vh] md:h-auto md:w-1/2">
          <CodeEditor problemId={problem.id} />
        </section>
      </div>
    </main>
  );
}
