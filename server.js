require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY || null; // ustaw w zmiennych środowiskowych!
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data.sqlite');

// upewnij się, że katalog na bazę istnieje (ważne przy wolumenach np. /data)
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.exec(`
  CREATE TABLE IF NOT EXISTS entries (
    date TEXT PRIMARY KEY,      -- format YYYY-MM-DD
    type TEXT NOT NULL,
    venue TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL
  );
`);

const app = express();
app.use(cors());
app.use(express.json());

// --- prosta autoryzacja kluczem API (bez logowania, jeden użytkownik) ---
app.use((req, res, next) => {
  if (req.path === '/health') return next();
  if (!API_KEY) return next(); // brak ustawionego klucza = tryb otwarty (tylko do lokalnych testów!)
  const provided = req.header('x-api-key');
  if (provided !== API_KEY) {
    return res.status(401).json({ error: 'Brak lub nieprawidłowy klucz API (x-api-key).' });
  }
  next();
});

app.get('/health', (req, res) => res.json({ ok: true }));

// GET /api/entries -> { "2026-09-01": {type, venue, note}, ... }
app.get('/api/entries', (req, res) => {
  const rows = db.prepare('SELECT date, type, venue, note FROM entries').all();
  const result = {};
  for (const r of rows) result[r.date] = { type: r.type, venue: r.venue, note: r.note };
  res.json(result);
});

// GET /api/entries/:date -> pojedynczy wpis
app.get('/api/entries/:date', (req, res) => {
  const row = db.prepare('SELECT date, type, venue, note FROM entries WHERE date = ?').get(req.params.date);
  if (!row) return res.status(404).json({ error: 'Brak wpisu na ten dzień.' });
  res.json({ type: row.type, venue: row.venue, note: row.note });
});

// PUT /api/entries/:date  body: {type, venue, note} -> dodaje lub nadpisuje wpis
app.put('/api/entries/:date', (req, res) => {
  const date = req.params.date;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Data musi być w formacie YYYY-MM-DD.' });
  }
  const { type, venue = '', note = '' } = req.body || {};
  if (!type || typeof type !== 'string') {
    return res.status(400).json({ error: 'Pole "type" jest wymagane.' });
  }
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO entries (date, type, venue, note, updated_at)
    VALUES (@date, @type, @venue, @note, @now)
    ON CONFLICT(date) DO UPDATE SET type=@type, venue=@venue, note=@note, updated_at=@now
  `).run({ date, type, venue, note, now });
  res.json({ date, type, venue, note });
});

// DELETE /api/entries/:date
app.delete('/api/entries/:date', (req, res) => {
  const info = db.prepare('DELETE FROM entries WHERE date = ?').run(req.params.date);
  if (info.changes === 0) return res.status(404).json({ error: 'Brak wpisu na ten dzień.' });
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Dziennik Aktywności API działa na porcie ${PORT}`);
  console.log(`Baza danych: ${DB_PATH}`);
  console.log(API_KEY ? 'Autoryzacja kluczem API: włączona' : 'UWAGA: brak API_KEY - serwer działa bez autoryzacji!');
});
