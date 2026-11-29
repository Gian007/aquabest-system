import { openDatabase } from './db/connection.js';
import { seedDemoData } from './db/seed.js';
import { createApp } from './app.js';

const HOST = process.env.API_HOST || '0.0.0.0';
const PORT = Number(process.env.PORT || process.env.API_PORT || 8787);

const db = openDatabase();
seedDemoData(db);

const app = createApp(db);
app.listen(PORT, HOST, () => {
  console.log(`AquaBest local SQLite backend listening on http://${HOST}:${PORT}`);
  console.log(`Local health check: http://127.0.0.1:${PORT}/api/health`);
});
