import { z } from 'zod';

export const LoanSchema = z.object({
  id: z.number().optional(),
  member_id: z.number().int().positive(),
  date: z.string().optional(),
  term: z.number().int().positive(),
  status: z.enum(['active', 'completed', 'defaulted']).default('active'),
  renewal: z.number().default(0),
  renewal_paid: z.number().default(0),
  description: z.string().nullable().optional(),
  principal_amount: z.number().positive(),
  fine: z.number().default(0),
  fine_paid: z.number().default(0),
  interest: z.number().default(0),
  emi: z.number().nonnegative().default(0),
  paid_principal: z.number().default(0),
  remaining_principal: z.number().nonnegative(),
  created_at: z.string().optional(),
});

export type LoanInput = z.input<typeof LoanSchema>;

export type Loan = z.output<typeof LoanSchema>;