import bcrypt from 'bcryptjs';
import { createDatabase } from './db/database.js';

// Creates an admin from ADMIN_EMAIL / ADMIN_PASSWORD and adds some sample events.
const db = createDatabase(process.env.DB_PATH ?? 'data.db');
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!email || !password) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (see .env.example)');
  process.exit(1);
}

const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
if (existing) {
  db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email.toLowerCase());
} else {
  db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')")
    .run('Admin', email.toLowerCase(), bcrypt.hashSync(password, 10));
}

const day = 86_400_000;
const at = (days: number, hour: number) => {
  const d = new Date(Date.now() + days * day);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

const samples = [
  ['SUNBURN-HYD', 'Sunburn Arena Hyderabad', 'Gachibowli Stadium', 'concert', at(9, 18), 1499, 400],
  ['DEVFEST-26', 'DevFest Hyderabad', 'HICC Novotel', 'conference', at(16, 9), 799, 250],
  ['HYD-FC-01', 'Hyderabad FC vs Kerala Blasters', 'GMC Balayogi Stadium', 'sports', at(5, 19), 350, 1200],
  ['RAVINDRA-01', 'Evening of Telugu Theatre', 'Ravindra Bharathi', 'theatre', at(12, 18), 250, 120],
  ['STANDUP-02', 'Stand-up Comedy Night', 'Shilpakala Vedika', 'theatre', at(3, 20), 599, 2],
  ['AI-SUMMIT', 'Applied AI Summit', 'T-Hub', 'conference', at(25, 10), 0, 300],
] as const;

const insert = db.prepare(
  'INSERT OR IGNORE INTO events (code, name, venue, category, starts_at, price, seats_available) VALUES (?, ?, ?, ?, ?, ?, ?)',
);
for (const s of samples) insert.run(...s);

console.log(`Admin ready (${email}) and ${samples.length} sample events added.`);
