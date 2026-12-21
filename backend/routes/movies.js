const express = require('express');
const { pool } = require('../db');
const {
  HttpError,
  asyncHandler,
  parsePositiveInt,
  requireNonEmptyString,
  optionalString,
  parseOptionalDate
} = require('../helpers');

const router = express.Router();

// GET /api/movies - List all movies along with how many shows are scheduled for each (LEFT JOIN + COUNT + GROUP BY)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const sql = `
      SELECT
        m.movie_id,
        m.title,
        m.genre,
        m.duration_minutes,
        m.language,
        m.release_date,
        m.description,
        m.poster_url,
        COUNT(s.show_id) AS show_count
      FROM MOVIES m
      LEFT JOIN SHOWS s ON m.movie_id = s.movie_id
      GROUP BY
        m.movie_id, m.title, m.genre, m.duration_minutes,
        m.language, m.release_date, m.description, m.poster_url
      ORDER BY m.movie_id ASC
    `;
    const [rows] = await pool.query(sql);
    res.json(rows);
  })
);

// GET /api/movies/:id - Get a single movie by ID
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const movieId = parsePositiveInt(req.params.id, 'movie_id');
    const [rows] = await pool.query(
      `SELECT movie_id, title, genre, duration_minutes, language, release_date, description, poster_url
       FROM MOVIES
       WHERE movie_id = ?`,
      [movieId]
    );
    if (rows.length === 0) {
      throw new HttpError(404, `Movie with ID ${movieId} not found.`);
    }
    res.json(rows[0]);
  })
);

// POST /api/movies - Add a new movie
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const title = requireNonEmptyString(req.body.title, 'title', 100);
    const genre = requireNonEmptyString(req.body.genre, 'genre', 50);
    const durationMinutes = parsePositiveInt(req.body.duration_minutes, 'duration_minutes');
    const language = requireNonEmptyString(req.body.language, 'language', 40);
    const releaseDate = parseOptionalDate(req.body.release_date, 'release_date');
    const description = optionalString(req.body.description, 'description');
    const posterUrl = optionalString(req.body.poster_url, 'poster_url', 500);

    const [result] = await pool.query(
      `INSERT INTO MOVIES (title, genre, duration_minutes, language, release_date, description, poster_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, genre, durationMinutes, language, releaseDate, description, posterUrl]
    );

    const [created] = await pool.query(
      `SELECT movie_id, title, genre, duration_minutes, language, release_date, description, poster_url
       FROM MOVIES
       WHERE movie_id = ?`,
      [result.insertId]
    );
    res.status(201).json(created[0]);
  })
);

// PUT /api/movies/:id - Update an existing movie
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const movieId = parsePositiveInt(req.params.id, 'movie_id');

    const [existingRows] = await pool.query(
      `SELECT movie_id, title, genre, duration_minutes, language, release_date, description, poster_url
       FROM MOVIES
       WHERE movie_id = ?`,
      [movieId]
    );
    if (existingRows.length === 0) {
      throw new HttpError(404, `Movie with ID ${movieId} not found.`);
    }

    const current = existingRows[0];
    const currentReleaseDate =
      current.release_date instanceof Date
        ? current.release_date.toISOString().slice(0, 10)
        : current.release_date;

    const title = requireNonEmptyString(
      req.body.title !== undefined ? req.body.title : current.title,
      'title',
      100
    );
    const genre = requireNonEmptyString(
      req.body.genre !== undefined ? req.body.genre : current.genre,
      'genre',
      50
    );
    const durationMinutes = parsePositiveInt(
      req.body.duration_minutes !== undefined ? req.body.duration_minutes : current.duration_minutes,
      'duration_minutes'
    );
    const language = requireNonEmptyString(
      req.body.language !== undefined ? req.body.language : current.language,
      'language',
      40
    );
    const releaseDate =
      req.body.release_date !== undefined
        ? parseOptionalDate(req.body.release_date, 'release_date')
        : currentReleaseDate;
    const description =
      req.body.description !== undefined
        ? optionalString(req.body.description, 'description')
        : current.description;
    const posterUrl =
      req.body.poster_url !== undefined
        ? optionalString(req.body.poster_url, 'poster_url', 500)
        : current.poster_url;

    await pool.query(
      `UPDATE MOVIES
       SET title = ?, genre = ?, duration_minutes = ?, language = ?,
           release_date = ?, description = ?, poster_url = ?
       WHERE movie_id = ?`,
      [title, genre, durationMinutes, language, releaseDate, description, posterUrl, movieId]
    );

    const [updated] = await pool.query(
      `SELECT movie_id, title, genre, duration_minutes, language, release_date, description, poster_url
       FROM MOVIES
       WHERE movie_id = ?`,
      [movieId]
    );
    res.json(updated[0]);
  })
);

// DELETE /api/movies/:id - Delete a movie (blocked by ON DELETE RESTRICT if shows exist)
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const movieId = parsePositiveInt(req.params.id, 'movie_id');
    const [result] = await pool.query('DELETE FROM MOVIES WHERE movie_id = ?', [movieId]);

    if (result.affectedRows === 0) {
      throw new HttpError(404, `Movie with ID ${movieId} not found.`);
    }

    res.json({ message: 'Movie deleted successfully.', movie_id: movieId });
  })
);

module.exports = router;
