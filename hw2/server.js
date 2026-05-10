const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const Database = require('better-sqlite3');

const PORT = process.env.PORT || 3000;
const dbPath = path.join(__dirname, 'data', 'gallery.db');
const publicDir = path.join(__dirname, 'public');

if (!fs.existsSync(dbPath)) {
  console.error('Database missing. Run: npm run seed');
  process.exit(1);
}

const db = new Database(dbPath, { readonly: true });

const app = express();
app.use(cors({ origin: true }));
app.use(morgan('tiny'));
app.use(express.json());
app.use(express.static(publicDir));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'vibe-hw2-art-archive' });
});

app.get('/api/exhibitions', (req, res) => {
  const rows = db
    .prepare(
      `SELECT id, name, city, venue, start_date, end_date, curator
       FROM exhibitions
       ORDER BY start_date DESC`
    )
    .all();
  res.json(rows);
});

app.get('/api/exhibitions/:id/artworks', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'bad id' });
  const rows = db
    .prepare(
      `SELECT id, exhibition_id, title, year, medium, dimensions_cm, accession
       FROM artworks
       WHERE exhibition_id = ?
       ORDER BY year DESC, id DESC`
    )
    .all(id);
  res.json(rows);
});

app.get('/api/stats', (req, res) => {
  const exhibitionCount = db.prepare(`SELECT COUNT(*) AS c FROM exhibitions`).get().c;
  const artworkCount = db.prepare(`SELECT COUNT(*) AS c FROM artworks`).get().c;
  res.json({ exhibitionCount, artworkCount });
});

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'not found' });
  }
  return res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}`);
});
