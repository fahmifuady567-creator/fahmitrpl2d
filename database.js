require('dotenv').config();
const sqlite3 = require('sqlite3').verbose();

const DBSOURCE = process.env.DB_SOURCE || './database.sqlite';

const db = new sqlite3.Database(DBSOURCE, (err) => {
  if (err) {
    console.error(err.message);
    throw err;
  } else {
    console.log('Connected to the SQLite database.');

    // === TABLE directors ===
    db.run(
      `CREATE TABLE IF NOT EXISTS directors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        birthYear INTEGER
      );`,
      (err) => {
        if (err) {
          console.error("Error creating table 'directors':", err.message);
        } else {
          console.log("Table 'directors' already exists or created successfully.");

          // Masukkan data contoh hanya jika belum ada
          db.get('SELECT COUNT(*) AS count FROM directors', (err, row) => {
            if (row.count === 0) {
              const insert = 'INSERT INTO directors (name, birthYear) VALUES (?, ?)';
              db.run(insert, ['fahmi', 2036]);
              db.run(insert, ['Tukang Bubur', 2014]);
              console.log("Sample directors inserted.");
            }
          });
        }
      }
    );

    // === TABLE movies ===
    db.run(
      `CREATE TABLE IF NOT EXISTS movies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        year INTEGER,
        genre TEXT,
        director_id INTEGER,
        FOREIGN KEY(director_id) REFERENCES directors(id)
      );`,
      (err) => {
        if (err) {
          console.error("Error creating table 'movies':", err.message);
        } else {
          console.log("Table 'movies' already exists or created successfully.");

          // Masukkan data contoh hanya jika belum ada
          db.get('SELECT COUNT(*) AS count FROM movies', (err, row) => {
            if (row.count === 0) {
              const insert = 'INSERT INTO movies (title, year, genre, director_id) VALUES (?, ?, ?, ?)';
              db.run(insert, ['Suami Takut Istri', 2036, 'Drama', 1]);
              db.run(insert, ['Tukang Bubur Naik Haji', 2014, 'Komedi', 2]);
              console.log("Sample movies inserted.");
            }
          });
        }
      }
    );

    // === TABLE users ===
    db.run(
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL
      );`,
      (err) => {
        if (err) {
          console.error("Error creating table 'users':", err.message);
        } else {
          console.log("Table 'users' already exists or created successfully.");
        }
      }
    );
  }
});

module.exports = db;
