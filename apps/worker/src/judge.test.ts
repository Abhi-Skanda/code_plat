import { describe, expect, it } from 'vitest';
import { judge } from './judge';

const tests = [{ input: '2\n', expected: '4' }];
const limits = { timeLimitMs: 2000, memoryLimitMb: 256 };

describe('judge', () => {
  it.each([
    ['print(int(input())*2)', 'ACCEPTED'],
    ['print(0)', 'WRONG_ANSWER'],
    ['pass', 'WRONG_ANSWER'],
    ['while True: pass', 'TIME_LIMIT'],
    ['1/0', 'RUNTIME_ERROR'],
  ])(
    '%s gives %s',
    async (code, status) => {
      expect((await judge(code, tests, limits)).status).toBe(status);
    },
    20_000
  );
});
