const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { pool } = require('../config/db');
const { validate, signupSchema, loginSchema } = require('../middleware/validate');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

const SALT_ROUNDS = 12;

function signToken(payload) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not set');
  return jwt.sign(payload, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// POST /api/auth/signup
router.post('/signup', validate(signupSchema), async (req, res, next) => {
  try {
    const { email, password, caretaker_email, reminder_time } = req.body;

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const reminderFull = reminder_time?.length === 5 ? reminder_time + ':00' : reminder_time;

    const [result] = await pool.execute('CALL sp_user_signup(?, ?, ?, ?)', [
      email,
      hashed,
      caretaker_email ?? null,
      reminderFull ?? '20:00:00',
    ]);

    const user = result[0]?.[0];
    if (!user) throw new Error('Failed to create user');

    const token = signToken({ id: user.id, email: user.email });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        caretaker_email: user.caretaker_email,
        reminder_time: user.reminder_time,
        created_at: user.created_at,
      },
    });
  } catch (err) {
    if (err.message?.includes('Email already exists')) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const [result] = await pool.execute('CALL sp_user_login(?)', [email]);
    const users = result[0];

    if (!users?.length) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = users[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken({ id: user.id, email: user.email });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        caretaker_email: user.caretaker_email,
        reminder_time: user.reminder_time,
        created_at: user.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, email, caretaker_email, reminder_time, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    const user = rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/auth/settings — update caretaker email & reminder time
const settingsSchema = z.object({
  caretaker_email: z.string().email().nullable().optional(),
  reminder_time: z
    .string()
    .regex(/^\d{2}:\d{2}(:\d{2})?$/)
    .optional(),
});

router.patch('/settings', authMiddleware, async (req, res, next) => {
  try {
    const result = settingsSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({ error: 'Validation failed', details: result.error.errors });
    }
    const { caretaker_email, reminder_time } = result.data;
    const reminderFull = reminder_time?.length === 5 ? reminder_time + ':00' : reminder_time;

    // Handle caretaker_email: if explicitly null/empty, clear it; if provided, update it
    const caretakerValue = caretaker_email === '' ? null : (caretaker_email ?? undefined);

    let query;
    let params;

    if (caretakerValue !== undefined && reminderFull) {
      query = 'UPDATE users SET caretaker_email = ?, reminder_time = ? WHERE id = ?';
      params = [caretakerValue, reminderFull, req.user.id];
    } else if (caretakerValue !== undefined) {
      query = 'UPDATE users SET caretaker_email = ? WHERE id = ?';
      params = [caretakerValue, req.user.id];
    } else if (reminderFull) {
      query = 'UPDATE users SET reminder_time = ? WHERE id = ?';
      params = [reminderFull, req.user.id];
    } else {
      return res.status(400).json({ error: 'No fields to update' });
    }

    await pool.execute(query, params);

    const [rows] = await pool.execute(
      'SELECT id, email, caretaker_email, reminder_time, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
