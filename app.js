const express = require('express');
const { DatabaseSync } = require('node:sqlite');
const cors = require('cors');
const path = require('path');

const app = express();
const db = new DatabaseSync('waitlist.db');
const PORT = process.env.PORT || 3000;

db.exec(`
  CREATE TABLE IF NOT EXISTS waitlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/waitlist', (req, res) => {
  const { email } = req.body;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  try {
    db.prepare('INSERT INTO waitlist (email) VALUES (?)').run(email.toLowerCase().trim());
    const { count } = db.prepare('SELECT COUNT(*) as count FROM waitlist').get();
    res.json({ success: true, count });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'You are already on the list!' });
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

app.get('/api/waitlist/count', (req, res) => {
  const { count } = db.prepare('SELECT COUNT(*) as count FROM waitlist').get();
  res.json({ count });
});

app.listen(PORT, () => {
  console.log(`Foodstream pre-launch running on http://localhost:${PORT}`);
});
