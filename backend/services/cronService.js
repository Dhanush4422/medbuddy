const cron = require('node-cron');
const { pool } = require('../config/db');
const { sendMissedMedicationAlert } = require('./emailService');

/**
 * Run every minute, check for users whose reminder_time has passed
 * and who have un-taken medications with no caretaker email alert yet sent today
 */
function startMissedMedicationCron() {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const nowTime = new Date().toTimeString().slice(0, 8); // HH:MM:SS

      const [rows] = await pool.execute(
        'CALL sp_get_missed_medications(?, ?)',
        [today, nowTime]
      );

      const missed = rows[0];
      if (!missed || missed.length === 0) return;

      // Group by user (patient)
      const byUser = {};
      for (const row of missed) {
        if (!byUser[row.user_id]) {
          byUser[row.user_id] = {
            patientEmail: row.email,
            caretakerEmail: row.caretaker_email,
            meds: [],
          };
        }
        byUser[row.user_id].meds.push({ name: row.name, dosage: row.dosage });
      }

      for (const [userId, data] of Object.entries(byUser)) {
        if (!data.caretakerEmail) continue;
        await sendMissedMedicationAlert({
          caretakerEmail: data.caretakerEmail,
          patientEmail: data.patientEmail,
          missedMeds: data.meds,
        });

        // Log alert sent to prevent duplicate emails
        await pool.execute(
          `INSERT IGNORE INTO alert_logs (user_id, alert_date) VALUES (?, ?)`,
          [userId, today]
        );
      }
    } catch (err) {
      console.error('Cron job error:', err.message);
    }
  });

  console.log('⏰ Missed medication cron job started');
}

module.exports = { startMissedMedicationCron };
