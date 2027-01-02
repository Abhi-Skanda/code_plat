import { Queue } from 'bullmq';
import { headers } from 'next/headers';
import { z } from 'zod';
import { db } from '@repo/db';
import { auth } from '../../../lib/auth';

const queue = new Queue('submissions', {
  connection: { host: 'localhost', port: 6379 },
});

const body = z.object({
  problemId: z.number().int().positive(),
  code: z.string().min(1).max(50_000),
});

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: 'Invalid Input' }, { status: 400 });
  }

  const problem = await db.problem.findUnique({
    where: { id: parsed.data.problemId },
  });
  if (!problem) return Response.json({ error: 'Not Found' }, { status: 404 });

  const submission = await db.submission.create({
    data: { ...parsed.data, userId: session.user.id, language: 'PYTHON' },
  });

  await queue.add(
    'judge',
    { submissionId: submission.id },
    {
      jobId: submission.id,
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
      removeOnComplete: 100,
      removeOnFail: 500,
    }
  );
  return Response.json({ id: submission.id }, { status: 202 });
}
//add rate limiter before deployment
