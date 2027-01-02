import { Queue } from 'bullmq';
import { headers } from 'next/headers';
import { auth } from '../../../../lib/auth';

const queue = new Queue('submissions', {
  connection: { host: 'localhost', port: 6379 },
});

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const job = await queue.getJob(id);
  const state = await job?.getState();
  const results =
    state === 'completed' ? (await queue.getJob(id))?.returnvalue : null;
  if (!job || job.name !== 'run' || job.data.userId !== session.user.id) {
    return Response.json({ error: 'Not found' }, { status: 404 });
  }
  return Response.json({ state, results });
}
//add rate limiter before deployment
