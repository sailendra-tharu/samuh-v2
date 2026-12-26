
import { z } from 'zod';

// POST schema (form validation)
export const MemberSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone is required'),
  dob: z.string().min(1, 'Date of birth is required'),
  join_date: z.string().min(1, 'Join date is required'),
  group: z.string().min(1, 'Group is required'),
});

// GET schema (single member record)
export const MemberRecordSchema = MemberSchema.extend({
  id: z.number(),
  created_at: z.string().optional(),
});

// GET schema (list response)
export const MemberListResponseSchema = z.object({
  message: z.string(),
  data: z.array(MemberRecordSchema),
});

// POST / UPDATE response
export const MemberResponseSchema = z.object({
  message: z.string(),
  member: MemberRecordSchema,
});

// UPDATE schema
export const MemberUpdateSchema = MemberSchema.partial();

// DELETE response
export const MemberDeleteResponseSchema = z.object({
  message: z.string(),
});

// Types
export type Members = z.infer<typeof MemberSchema>;
export type MemberUpdate = z.infer<typeof MemberUpdateSchema>;
export type MemberResponse = z.infer<typeof MemberResponseSchema>;
export type MemberDeleteResponse = z.infer<typeof MemberDeleteResponseSchema>;
export type MemberRecord = z.infer<typeof MemberRecordSchema>;
export type MemberListResponse = z.infer<typeof MemberListResponseSchema>;
