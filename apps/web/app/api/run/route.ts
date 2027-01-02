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

  const job = await queue.add(
    'run',
    { ...parsed.data, userId: session.user.id },
    {
      removeOnComplete: { age: 300 },
      removeOnFail: { age: 300 },
    }
  );
  return Response.json({ id: job.id }, { status: 202 });
}
//add rate limiter before deployment`
