import { z } from 'zod';

export const passwordSchema = z
  .string()
  .min(8, 'Password needs at least 8 characters')
  .regex(/[A-Za-z]/, 'Password needs a letter')
  .regex(/[0-9]/, 'Password needs a number');
