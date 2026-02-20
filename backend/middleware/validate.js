const { z } = require('zod');

/**
 * Create a validation middleware from a Zod schema
 * @param {z.ZodSchema} schema
 * @param {'body' | 'query' | 'params'} source
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      return res.status(422).json({
        error: 'Validation failed',
        details: errors,
      });
    }
    req[source] = result.data;
    next();
  };
}

// ─── Schemas ──────────────────────────────────────────────────────────────

const signupSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(72),
  caretaker_email: z.string().email().nullable().optional(),
  reminder_time: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/)
    .optional()
    .default('20:00:00'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});

const addMedicationSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  dosage: z.string().min(1).max(50).trim(),
  frequency: z.enum(['daily', 'twice_daily', 'weekly']).default('daily'),
  time_of_day: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/)
    .default('09:00:00'),
});

const markTakenSchema = z.object({
  medication_id: z.number().int().positive(),
});

module.exports = {
  validate,
  signupSchema,
  loginSchema,
  addMedicationSchema,
  markTakenSchema,
};
