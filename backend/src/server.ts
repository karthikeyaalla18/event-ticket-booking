import { createApp } from './app.js';
import { createDatabase } from './db/database.js';

const port = Number(process.env.PORT ?? 4000);
const db = createDatabase(process.env.DB_PATH ?? 'data.db');

createApp(db).listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
