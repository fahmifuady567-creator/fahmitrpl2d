require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authenticateToken = require('./middleware/authmiddleware');

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'secret-key';
const port = process.env.PORT || 3300;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); 

// === ROUTE UTAMA ===
app.get('/', (req, res) => {
    res.json({
        ok: true,
        service: 'Praktikum 3 Rendra 2D',
        time: new Date().toISOString()
    });
});

app.get('/status', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// === MOVIES ===
app.get('/movies', (req, res) => {
    const sql = "SELECT * FROM movies ORDER BY id ASC;";
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/movies/:id', (req, res) => {
    const sql = "SELECT * FROM movies WHERE id = ?";
    db.get(sql, [req.params.id], (err, row) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json(row);
    });
});

// ✅ Proteksi middleware untuk operasi tulis
app.post('/movies', authenticateToken, (req, res) => {
    console.log('Request POST /movies oleh user:', req.user.username);

    const { title, director, year } = req.body;
    const sql = "INSERT INTO movies (title, director, year) VALUES (?,?,?)";
    db.run(sql, [title, director, year], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID, title, director, year });
    });
});

app.put('/movies/:id', authenticateToken, (req, res) => {
    console.log('Request PUT /movies/:id oleh user:', req.user.username);

    const { title, director, year } = req.body;
    const sql = "UPDATE movies SET title = ?, director = ?, year = ? WHERE id = ?";
    db.run(sql, [title, director, year, req.params.id], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ updatedID: req.params.id, title, director, year });
    });
});

app.delete('/movies/:id', authenticateToken, (req, res) => {
    console.log('Request DELETE /movies/:id oleh user:', req.user.username);

    const sql = "DELETE FROM movies WHERE id = ?";
    db.run(sql, [req.params.id], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ deletedID: req.params.id });
    });
});

// === AUTH REGISTER ===
app.post('/auth/register', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password || password.length < 6) {
        return res.status(400).json({
            error: 'Username dan password (min 6 karakter) harus diisi'
        });
    }

    bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
            console.error("Error hashing:", err);
            return res.status(500).json({ error: 'Gagal memproses pendaftaran' });
        }

        const sql = 'INSERT INTO users (username, password) VALUES (?, ?)';
        const params = [username.toLowerCase(), hashedPassword];

        db.run(sql, params, function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint')) {
                    return res.status(409).json({ error: 'Username sudah digunakan' });
                }
                console.error("Error inserting user:", err);
                return res.status(500).json({ error: 'Gagal menyimpan pengguna' });
            }
            res.status(201).json({
                message: 'Registrasi berhasil',
                userId: this.lastID
            });
        });
    });
});

// === AUTH LOGIN ===
app.post('/auth/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username dan password harus diisi' });
    }

    const sql = "SELECT * FROM users WHERE username = ?";
    db.get(sql, [username.toLowerCase()], (err, user) => {
        if (err || !user) {
            return res.status(401).json({ error: 'Kredensial tidak valid' });
        }

        bcrypt.compare(password, user.password, (err, isMatch) => {
            if (err || !isMatch) {
                return res.status(401).json({ error: 'Kredensial tidak valid' });
            }

            const token = jwt.sign(
                { id: user.id, username: user.username },
                JWT_SECRET,
                { expiresIn: '2h' }
            );

            res.json({
                message: 'Login berhasil',
                token
            });
        });
    });
});


app.get('/auth/register', (req, res) => {
    res.send(`
        <h2>Form Register</h2>
        <form method="POST" action="/auth/register">
            <input type="text" name="username" placeholder="Username" required /><br>
            <input type="password" name="password" placeholder="Password" required /><br>
            <button type="submit">Daftar</button>
        </form>
    `);
});

app.get('/auth/login', (req, res) => {
    res.send(`
        <h2>Form Login</h2>
        <form method="POST" action="/auth/login">
            <input type="text" name="username" placeholder="Username" required /><br>
            <input type="password" name="password" placeholder="Password" required /><br>
            <button type="submit">Masuk</button>
        </form>
    `);
});

// === 404 Handler ===
app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

// Jalankan server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
