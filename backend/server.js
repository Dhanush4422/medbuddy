require('dotenv').config();
const app = require('./app');
const { testConnection } = require('./config/db');
const { startMissedMedicationCron } = require('./services/cronService');

const PORT = process.env.PORT || 5000;

async function main() {
  await testConnection();

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 API: http://localhost:${PORT}/api`);
    console.log(`🔍 Health: http://localhost:${PORT}/health`);
  });

  startMissedMedicationCron();
}

main().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
