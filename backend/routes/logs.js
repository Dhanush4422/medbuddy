const express = require('express');
const { pool } = require('../config/db');
const authMiddleware = require('../middleware/auth');
const { validate, markTakenSchema } = require('../middleware/validate');

const router = express.Router();
router.use(authMiddleware);

// POST /api/logs/mark-taken
router.post('/mark-taken', validate(markTakenSchema), async (req, res, next) => {
  try {
    const { medication_id } = req.body;

    // Verify the medication belongs to this user
    const [ownerCheck] = await pool.execute(
      'SELECT id FROM medications WHERE id = ? AND user_id = ?',
      [medication_id, req.user.id]
    );

    if (!ownerCheck.length) {
      return res.status(404).json({ error: 'Medication not found' });
    }

    const now = new Date();
    const taken_date = now.toISOString().split('T')[0];
    const taken_time = now.toTimeString().slice(0, 8);

    await pool.execute('CALL sp_mark_taken(?, ?, ?, ?)', [
      medication_id,
      req.user.id,
      taken_date,
      taken_time,
    ]);

    res.json({
      message: 'Marked as taken',
      taken_date,
      taken_time,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/logs/history
router.get('/history', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT
         ml.id, ml.medication_id, ml.user_id,
         DATE_FORMAT(ml.taken_date, '%Y-%m-%d') AS taken_date,
         ml.taken_time, ml.status,
         m.name, m.dosage
       FROM medication_logs ml
       JOIN medications m ON ml.medication_id = m.id
       WHERE ml.user_id = ?
       ORDER BY ml.taken_date DESC, ml.created_at DESC
       LIMIT 100`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
