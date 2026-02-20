const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Send missed medication alert to caretaker
 * @param {Object} params
 * @param {string} params.caretakerEmail
 * @param {string} params.patientEmail
 * @param {Array<{name: string, dosage: string}>} params.missedMeds
 */
async function sendMissedMedicationAlert({ caretakerEmail, patientEmail, missedMeds }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('⚠️  Email not configured — skipping alert');
    return;
  }

  const medList = missedMeds
    .map((m) => `<li><strong>${m.name}</strong> — ${m.dosage}</li>`)
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: 'Helvetica Neue', Arial, sans-serif; background: #fdf9f0; margin: 0; padding: 0; }
        .container { max-width: 520px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; border: 1px solid #f5e8c7; }
        .header { background: #08111e; padding: 32px; text-align: center; }
        .header h1 { color: #fdf9f0; margin: 0; font-size: 22px; font-weight: 600; }
        .header p { color: #64748b; margin: 8px 0 0; font-size: 14px; }
        .body { padding: 32px; }
        .alert-box { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 12px; padding: 16px; margin-bottom: 20px; }
        .alert-box p { margin: 0; color: #9a3412; font-size: 14px; }
        ul { padding-left: 20px; margin: 16px 0; }
        li { color: #0f1f34; font-size: 15px; margin: 6px 0; }
        .footer { text-align: center; padding: 20px; color: #94a3b8; font-size: 12px; background: #f8fafc; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>MedBuddy Alert</h1>
          <p>Medication Reminder</p>
        </div>
        <div class="body">
          <div class="alert-box">
            <p>⚠️ <strong>${patientEmail}</strong> has not marked the following medications as taken today:</p>
          </div>
          <ul>${medList}</ul>
          <p style="color: #64748b; font-size: 14px;">Please check in with the patient to ensure they have taken their medications.</p>
        </div>
        <div class="footer">
          Sent by MedBuddy — automated medication reminder system
        </div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"MedBuddy" <${process.env.SMTP_USER}>`,
    to: caretakerEmail,
    subject: `⚠️ Medication Alert for ${patientEmail}`,
    html,
  });

  console.log(`📧 Alert sent to ${caretakerEmail} for patient ${patientEmail}`);
}

module.exports = { sendMissedMedicationAlert };
