import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

export const signupSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(72, 'Password too long'),
  caretaker_email: z
    .string()
    .email('Enter a valid caretaker email')
    .optional()
    .or(z.literal('')),
  reminder_time: z
    .string()
    .regex(/^\d{2}:\d{2}$/, 'Invalid time format')
    .optional(),
});

export const addMedicationSchema = z.object({
  name: z
    .string()
    .min(1, 'Medication name is required')
    .max(100, 'Name too long')
    .trim(),
  dosage: z
    .string()
    .min(1, 'Dosage is required')
    .max(50, 'Dosage description too long')
    .trim(),
  frequency: z.enum(['daily', 'twice_daily', 'weekly'], {
    errorMap: () => ({ message: 'Select a valid frequency' }),
  }),
  time_of_day: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Invalid time format'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignupFormValues = z.infer<typeof signupSchema>;
export type AddMedicationFormValues = z.infer<typeof addMedicationSchema>;
