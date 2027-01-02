import 'dotenv/config';
import { db } from '../src';
import { auth } from '../../../apps/web/lib/auth';

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n: number) => new Date(Date.now() + n * DAY);

async function seedUser(name: string, email: string) {
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return existing;

  await auth.api.signUpEmail({
    body: { name, email, password: 'password1234' },
  });
  return db.user.update({ where: { email }, data: { emailVerified: true } });
}

async function seedSubscriptions(monthlyId: string, yearlyId: string) {
  const subs = [
    {
      userId: monthlyId,
      plan: 'MONTHLY' as const,
      paymentId: 'seed_pay_monthly',
      endsAt: daysFromNow(30),
    },
    {
      userId: yearlyId,
      plan: 'YEARLY' as const,
      paymentId: 'seed_pay_yearly',
      endsAt: daysFromNow(365),
    },
  ];

  for (const sub of subs) {
    await db.subscription.upsert({
      where: { paymentId: sub.paymentId },
      create: sub,
      update: { endsAt: sub.endsAt }, // re-seeding keeps them active
    });
  }
}

const problems = [
  {
    slug: 'two-sum',
    title: 'Two Sum',
    difficulty: 'EASY' as const,
    description:
      'Given n, then n integers, then a target, print the 0-based indices of the two numbers that add up to the target.',
    tags: ['array', 'hash-table'],
    testCases: [
      { input: '4\n2 7 11 15\n9', expected: '0 1', isSample: true },
      { input: '3\n3 2 4\n6', expected: '1 2' },
    ],
  },
  {
    slug: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'EASY' as const,
    description:
      'Given a string of brackets, print true if it is balanced, otherwise false.',
    tags: ['string', 'stack'],
    testCases: [
      { input: '()[]{}', expected: 'true', isSample: true },
      { input: '(]', expected: 'false' },
    ],
  },
  {
    slug: 'maximum-subarray',
    title: 'Maximum Subarray',
    difficulty: 'MEDIUM' as const,
    description:
      'Given n, then n integers, print the largest sum of a non-empty contiguous subarray.',
    tags: ['array', 'dynamic-programming'],
    testCases: [
      { input: '9\n-2 1 -3 4 -1 2 1 -5 4', expected: '6', isSample: true },
      { input: '1\n-1', expected: '-1' },
    ],
  },
];

async function seedProblems() {
  const created = [];
  for (const { tags, testCases, ...data } of problems) {
    created.push(
      await db.problem.upsert({
        where: { slug: data.slug },
        create: {
          ...data,
          tags: {
            connectOrCreate: tags.map((name) => ({
              where: { name },
              create: { name },
            })),
          },
          testCases: { create: testCases },
        },
        update: {},
      })
    );
  }
  return created;
}

async function seedActivity(aliceId: string, bobId: string, problemId: number) {
  const submissions = [
    {
      id: 'seed-sub-1',
      status: 'ACCEPTED' as const,
      code: '# sample accepted code',
      runtime: 40,
      memory: 14,
    },
    { id: 'seed-sub-2', status: 'WRONG_ANSWER' as const, code: "print('0 0')" },
  ];
  for (const s of submissions) {
    await db.submission.upsert({
      where: { id: s.id },
      create: { ...s, userId: aliceId, problemId, language: 'PYTHON' },
      update: {},
    });
  }

  await db.bookmark.upsert({
    where: { userId_problemId: { userId: aliceId, problemId } },
    create: { userId: aliceId, problemId },
    update: {},
  });

  for (const userId of [aliceId, bobId]) {
    await db.vote.upsert({
      where: { userId_problemId: { userId, problemId } },
      create: { userId, problemId, value: 1 },
      update: { value: 1 },
    });
  }
  // counters are stored separately, so recount them
  await db.problem.update({
    where: { id: problemId },
    data: {
      upVotes: await db.vote.count({ where: { problemId, value: 1 } }),
      downVotes: await db.vote.count({ where: { problemId, value: -1 } }),
    },
  });

  // Discussion has no natural unique field, so find before creating
  const content = 'Can this be done in one pass?';
  const parent =
    (await db.discussion.findFirst({
      where: { userId: aliceId, problemId, content },
    })) ??
    (await db.discussion.create({
      data: { userId: aliceId, problemId, content },
    }));

  const reply = "Yes, use a hash map of values you've already seen.";
  const existingReply = await db.discussion.findFirst({
    where: { parentId: parent.id, userId: bobId, content: reply },
  });
  if (!existingReply) {
    await db.discussion.create({
      data: { userId: bobId, problemId, parentId: parent.id, content: reply },
    });
  }

  await db.discussionVote.upsert({
    where: { userId_discussionId: { userId: bobId, discussionId: parent.id } },
    create: { userId: bobId, discussionId: parent.id, value: 1 },
    update: { value: 1 },
  });
  await db.discussion.update({
    where: { id: parent.id },
    data: {
      upVotes: await db.discussionVote.count({
        where: { discussionId: parent.id, value: 1 },
      }),
      downVotes: await db.discussionVote.count({
        where: { discussionId: parent.id, value: -1 },
      }),
    },
  });
}

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed a production database');
  }

  const alice = await seedUser('Alice', 'alice@example.com');
  const bob = await seedUser('Bob', 'bob@example.com');
  await seedSubscriptions(alice.id, bob.id);
  const [twoSum] = await seedProblems();
  await seedActivity(alice.id, bob.id, twoSum.id);
}

main()
  .catch((error) => {
    console.error('Error seeding:', error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
