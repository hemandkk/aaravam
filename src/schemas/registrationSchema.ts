import { z } from 'zod';

const memberSchema = z.object({
  is_kgmoa_member: z.literal(true),

  name: z.string().min(2, 'Name is required'),

  pen_number: z.string().min(1, 'PEN number required'),

  institution: z.string().min(1, 'Institution required'),

  district: z.string().min(1, 'District required'),

  kmc_tcmc_number: z.string().min(1, 'Registration number required'),

  food_preference: z.enum(['VEG', 'NON_VEG']),
});

const nonMemberSchema = z.object({
  is_kgmoa_member: z.literal(false),

  name: z.string().min(2, 'Name is required'),

  age: z.coerce.number().int().min(0).max(120),

  relationship: z.enum([
    'SPOUSE',
    'CHILDREN',
    'PARENTS',
  ]),

  food_preference: z.enum(['VEG', 'NON_VEG']),
});

export const registrationSchema = z.object({

  member_name: z.string().min(2),

  pen_number: z.string().min(1),

  institution: z.string().min(1),

  district: z.string().min(1),

  kmc_tcmc_number: z.string().min(1),

  phone: z.string().regex(/^[0-9]{10}$/, 'Enter valid 10-digit phone number'),

  whatsapp: z.string().optional(),

  email: z.string().email(),

  arrival_date: z.string().min(1),

  arrival_mode: z.enum([
    'TRAIN',
    'FLIGHT',
    'BUS',
    'PRIVATE_VEHICLE',
    'OTHER',
  ]),

  food_preference: z.enum(['VEG', 'NON_VEG']),

  accompanying_persons: z.array(
    z.discriminatedUnion('is_kgmoa_member', [
      memberSchema,
      nonMemberSchema,
    ])
  ).max(20),

});


export type RegistrationFormInput =
  z.input<typeof registrationSchema>;

export type RegistrationFormData =
  z.output<typeof registrationSchema>;
