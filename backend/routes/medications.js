const express = require('express');
const { pool } = require('../config/db');
const authMiddleware = require('../middleware/auth');
const { validate, addMedicationSchema } = require('../middleware/validate');
const { z } = require('zod');

const router = express.Router();
router.use(authMiddleware);

// GET /api/medications/today?date=YYYY-MM-DD
router.get('/today', async (req, res, next) => {
  try {
    const today = req.query.date || new Date().toISOString().split('T')[0];
    const [result] = await pool.execute('CALL sp_get_today_medications(?, ?)', [
      req.user.id,
      today,
    ]);
    res.json(result[0] ?? []);
  } catch (err) {
    next(err);
  }
});

// GET /api/medications
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, user_id, name, dosage, frequency, time_of_day, created_at FROM medications WHERE user_id = ? ORDER BY time_of_day',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/medications
router.post('/', validate(addMedicationSchema), async (req, res, next) => {
  try {
    const { name, dosage, frequency, time_of_day } = req.body;
    const time = time_of_day.length === 5 ? time_of_day + ':00' : time_of_day;

    const [result] = await pool.execute('CALL sp_add_medication(?, ?, ?, ?, ?)', [
      req.user.id,
      name,
      dosage,
      frequency,
      time,
    ]);

    const { id } = result[0][0];

    res.status(201).json({
      id,
      user_id: req.user.id,
      name,
      dosage,
      frequency,
      time_of_day: time,
      created_at: new Date().toISOString(),
    });
  } catch (err) {
    if (err.message?.includes('Medication already exists')) {
      return res.status(409).json({ error: 'This medication is already in your list' });
    }
    next(err);
  }
});

// DELETE /api/medications/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ error: 'Invalid medication ID' });
    }

    const [result] = await pool.execute(
      'DELETE FROM medications WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Medication not found' });
    }

    res.json({ message: 'Medication deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
