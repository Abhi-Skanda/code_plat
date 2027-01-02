import { headers } from 'next/headers';
import { db } from '@repo/db';
import { auth } from '../../../../lib/auth';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const submission = await db.submission.findFirst({
    where: { id, userId: session.user.id },
    select: { id: true, status: true, error: true },
  });

  if (!submission)
    return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json(submission);
}
