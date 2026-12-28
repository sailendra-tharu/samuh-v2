
import { z } from 'zod';

export const MemberSchema = z.object({
  name: z.string().min(3, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone is required'),
  dob: z.string().min(1, 'Date of birth is required'),
  join_date: z.string().min(1, 'Join date is required'),
  group: z.string().min(1, "Please select a group"),
});

export const MemberRecordSchema = MemberSchema.extend({
  id: z.number(),
  created_at: z.string().optional(),
  updated_at: z.string().nullable().optional(),
  photo_url: z.string().nullable().optional(),
  citizenship_front_url: z.string().nullable().optional(),
  citizenship_back_url: z.string().nullable().optional(),
  dob_url: z.string().nullable().optional(),
});

export const MemberDisplaySchema = MemberRecordSchema.extend({
  id: z.string(),
  joined: z.string(),
  status: z.string().optional(),
  photoUrl: z.string().nullable().optional(),
  citizenshipNumber: z.string().optional(),
});

export const MemberListResponseSchema = z.object({
  message: z.string(),
  data: z.array(MemberRecordSchema),
});

export const MemberResponseSchema = z.object({
  message: z.string(),
  member: MemberRecordSchema,
});

export const MemberUpdateSchema = MemberSchema.partial();

export const MemberDeleteResponseSchema = z.object({
  message: z.string(),
});

export type Members = z.infer<typeof MemberSchema>;
export type MemberUpdate = z.infer<typeof MemberUpdateSchema>;
export type MemberResponse = z.infer<typeof MemberResponseSchema>;
export type MemberDeleteResponse = z.infer<typeof MemberDeleteResponseSchema>;
export type MemberRecord = z.infer<typeof MemberRecordSchema>;
export type MemberDisplay = z.infer<typeof MemberDisplaySchema>;
export type MemberListResponse = z.infer<typeof MemberListResponseSchema>;
