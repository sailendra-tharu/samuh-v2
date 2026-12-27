import { z } from 'zod';

export const SavingSchema = z.object({
  id: z.number().optional(),
  member_id: z.number().int().positive(),
  date: z.string().optional(),
  new_member: z.number().default(0),
  description: z.string().nullable().optional(),
  fine: z.number().default(0),
  fine_paid: z.number().default(0),
  payment: z.number().default(0),
  interest: z.number().default(0),
  created_at: z.string().optional(),
});

// Type for form/API input
export type SavingInput = z.input<typeof SavingSchema>;

// Type after validation
export type Saving = z.output<typeof SavingSchema>;