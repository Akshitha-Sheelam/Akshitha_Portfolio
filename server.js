const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname)); // Serve all files in current directory

// Database setup
const db = new sqlite3.Database('database.db', (err) => {
  if (err) console.error('❌ Database connection failed:', err.message);
  else console.log('✅ Connected to SQLite database');
});

db.run(`
  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    subject TEXT,
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);

// API endpoint
app.post('/submit-form', (req, res) => {
  console.log('📩 Received form data:', req.body);
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ message: 'All fields are required!' });
  }

  const query = `
    INSERT INTO contact_messages (name, email, subject, message)
    VALUES (?, ?, ?, ?)
  `;
  db.run(query, [name, email, subject, message], function (err) {
    if (err) {
      console.error('❌ Error inserting data:', err.message);
      return res.status(500).json({ message: 'Failed to save data.' });
    }
    console.log('✅ New message saved:', { name, email, subject, message });
    res.json({ message: 'Your message has been sent successfully!' });
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
