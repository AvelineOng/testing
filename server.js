const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json({limit: '2mb'}));

// Init SQLite DB
const db = new sqlite3.Database('sumi.db');
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS responses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        respondentId TEXT,
        answers TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

// Save response
app.post('/api/response', (req, res) => {
    const { respondentId, answers } = req.body;
    if (!respondentId || !answers || !Array.isArray(answers)) {
        return res.status(400).json({ error: 'Invalid data' });
    }
    db.run(
        'INSERT INTO responses (respondentId, answers) VALUES (?, ?)',
        [respondentId, JSON.stringify(answers)],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id: this.lastID });
        }
    );
});

// Get all responses
app.get('/api/responses', (req, res) => {
    db.all('SELECT * FROM responses', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows.map(row => ({
            id: row.id,
            respondentId: row.respondentId,
            answers: JSON.parse(row.answers),
            created_at: row.created_at
        })));
    });
});

app.listen(PORT, () => {
    console.log(`SUMI backend running on http://localhost:${PORT}`);
});