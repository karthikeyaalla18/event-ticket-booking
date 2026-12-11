import { DatabaseSync } from 'node:sqlite';

export type Database = DatabaseSync;

// Opens (or creates) the SQLite database and makes sure the tables exist.
export function createDatabase(path: string): Database {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user'
    );
  `);
  return db;
}
