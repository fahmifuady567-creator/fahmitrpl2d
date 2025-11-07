// authMiddleware.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'secret-key';

// Middleware untuk verifikasi JWT
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    // Format header: "Bearer <token>"
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Token tidak ditemukan, akses ditolak' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Token tidak valid atau sudah kedaluwarsa' });
        }

        req.user = user; // Simpan data user dari token
        next(); // Lanjut ke route berikutnya
    });
}

module.exports = authenticateToken;
