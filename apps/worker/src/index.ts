import { Worker, Queue } from 'bullmq';
import { db } from '@repo/db';
import { judge, runSamples } from './judge';

const worker = new Worker<any>(
  'submissions',
  async (job) => {
    if (job.name === 'run') {
      const problem = await db.problem.findUniqueOrThrow({
        where: { id: job.data.problemId },
        include: { testCases: { where: { isSample: true } } },
      });
      return runSamples(job.data.code, problem.testCases, problem);
    }
    const { submissionId } = job.data;
    const { code, problem } = await db.submission.update({
      where: { id: submissionId },
      data: { status: 'RUNNING' },
      include: { problem: { include: { testCases: true } } },
    });
    const { status, error } = await judge(code, problem.testCases, problem);
    await db.submission.update({
      where: { id: submissionId },
      data: { status, error },
    });
    console.log(`${submissionId}:${status}`);
  },
  { connection: { host: 'localhost', port: 6379 }, concurrency: 2 }
);

worker.on('failed', async (job, error) => {
  console.error('Job failed', error.message);
  if (job?.name === 'run') return;
  if (job && job.attemptsMade >= (job.opts.attempts ?? 1)) {
    await db.submission.updateMany({
      where: { id: job.data.submissionId },
      data: { status: 'INTERNAL_ERROR' },
    });
  }
});

const queue = new Queue('submissions', {
  connection: { host: 'localhost', port: 6379 },
});

setInterval(async () => {
  try {
    const stuck = await db.submission.findMany({
      where: {
        status: 'QUEUED',
        createdAt: { lt: new Date(Date.now() - 60_000) },
      },
      select: { id: true },
      take: 50,
    });
    for (const { id } of stuck) {
      await queue.add(
        'judge',
        { submissionId: id },
        {
          jobId: id,
          attempts: 3,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: 100,
          removeOnFail: 500,
        }
      );
    }
  } catch (error) {
    console.error('Re-enqueue failed : ', error);
  }
}, 60_000);

process.on('SIGTERM', async () => {
  await worker.close();
  process.exit(0);
});

console.log('Worker listening for submissions');
