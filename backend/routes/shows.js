const express = require('express');
const { pool } = require('../db');
const {
  HttpError,
  asyncHandler,
  parsePositiveInt,
  parsePositiveDecimal,
  requireNonEmptyString,
  parseRequiredDatetime
} = require('../helpers');

const router = express.Router();

// Base query joining SHOWS -> MOVIES and aggregating booked seats via LEFT JOIN BOOKINGS
const SHOW_WITH_AVAILABILITY_SELECT = `
  SELECT
    s.show_id,
    s.movie_id,
    m.title AS movie_title,
    m.genre,
    m.language,
    m.duration_minutes,
    s.screen_name,
    s.show_datetime,
    s.ticket_price,
    s.total_seats,
    COUNT(b.booking_id) AS booked_seats,
    (s.total_seats - COUNT(b.booking_id)) AS available_seats
  FROM SHOWS s
  INNER JOIN MOVIES m ON s.movie_id = m.movie_id
  LEFT JOIN BOOKINGS b ON s.show_id = b.show_id
`;

const SHOW_GROUP_BY = `
  GROUP BY
    s.show_id, s.movie_id, m.title, m.genre, m.language, m.duration_minutes,
    s.screen_name, s.show_datetime, s.ticket_price, s.total_seats
`;

// GET /api/shows - Get all shows with movie titles and live seat counts
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const sql = `
      ${SHOW_WITH_AVAILABILITY_SELECT}
      ${SHOW_GROUP_BY}
      ORDER BY s.show_datetime ASC, s.show_id ASC
    `;
    const [rows] = await pool.query(sql);
    res.json(rows);
  })
);

// GET /api/shows/movie/:movieId - Get all scheduled shows for a specific movie
// Declared before /:id so 'movie' is not captured as a show ID.
router.get(
  '/movie/:movieId',
  asyncHandler(async (req, res) => {
    const movieId = parsePositiveInt(req.params.movieId, 'movie_id');

    const [movieRows] = await pool.query('SELECT movie_id FROM MOVIES WHERE movie_id = ?', [movieId]);
    if (movieRows.length === 0) {
      throw new HttpError(404, `Movie with ID ${movieId} not found.`);
    }

    const sql = `
      ${SHOW_WITH_AVAILABILITY_SELECT}
      WHERE s.movie_id = ?
      ${SHOW_GROUP_BY}
      ORDER BY s.show_datetime ASC, s.show_id ASC
    `;
    const [rows] = await pool.query(sql, [movieId]);
    res.json(rows);
  })
);

// GET /api/shows/:id/availability - Calculate seat availability directly from SHOWS and BOOKINGS
router.get(
  '/:id/availability',
  asyncHandler(async (req, res) => {
    const showId = parsePositiveInt(req.params.id, 'show_id');

    // Aggregate COUNT on BOOKINGS against total_seats in SHOWS
    const summarySql = `
      SELECT
        s.show_id,
        s.movie_id,
        m.title AS movie_title,
        s.screen_name,
        s.show_datetime,
        s.ticket_price,
        s.total_seats,
        COUNT(b.booking_id) AS booked_seats,
        (s.total_seats - COUNT(b.booking_id)) AS available_seats
      FROM SHOWS s
      INNER JOIN MOVIES m ON s.movie_id = m.movie_id
      LEFT JOIN BOOKINGS b ON s.show_id = b.show_id
      WHERE s.show_id = ?
      GROUP BY
        s.show_id, s.movie_id, m.title, s.screen_name,
        s.show_datetime, s.ticket_price, s.total_seats
    `;
    const [summaryRows] = await pool.query(summarySql, [showId]);
    if (summaryRows.length === 0) {
      throw new HttpError(404, `Show with ID ${showId} not found.`);
    }

    const [seatRows] = await pool.query(
      `SELECT seat_number
       FROM BOOKINGS
       WHERE show_id = ?
       ORDER BY seat_number ASC`,
      [showId]
    );

    const summary = summaryRows[0];
    res.json({
      show_id: summary.show_id,
      movie_id: summary.movie_id,
      movie_title: summary.movie_title,
      screen_name: summary.screen_name,
      show_datetime: summary.show_datetime,
      ticket_price: summary.ticket_price,
      total_seats: summary.total_seats,
      booked_seats: Number(summary.booked_seats),
      available_seats: Number(summary.available_seats),
      booked_seat_numbers: seatRows.map((row) => row.seat_number)
    });
  })
);

// GET /api/shows/:id - Get a single show with movie details
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const showId = parsePositiveInt(req.params.id, 'show_id');
    const sql = `
      ${SHOW_WITH_AVAILABILITY_SELECT}
      WHERE s.show_id = ?
      ${SHOW_GROUP_BY}
    `;
    const [rows] = await pool.query(sql, [showId]);
    if (rows.length === 0) {
      throw new HttpError(404, `Show with ID ${showId} not found.`);
    }
    res.json(rows[0]);
  })
);

// POST /api/shows - Schedule a new show (movie_id enforced by FK fk_shows_movie)
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const movieId = parsePositiveInt(req.body.movie_id, 'movie_id');
    const screenName = requireNonEmptyString(req.body.screen_name, 'screen_name', 30);
    const showDatetime = parseRequiredDatetime(req.body.show_datetime, 'show_datetime');
    const ticketPrice = parsePositiveDecimal(req.body.ticket_price, 'ticket_price');
    const totalSeats = parsePositiveInt(req.body.total_seats, 'total_seats');

    const [result] = await pool.query(
      `INSERT INTO SHOWS (movie_id, screen_name, show_datetime, ticket_price, total_seats)
       VALUES (?, ?, ?, ?, ?)`,
      [movieId, screenName, showDatetime, ticketPrice, totalSeats]
    );

    const sql = `
      ${SHOW_WITH_AVAILABILITY_SELECT}
      WHERE s.show_id = ?
      ${SHOW_GROUP_BY}
    `;
    const [created] = await pool.query(sql, [result.insertId]);
    res.status(201).json(created[0]);
  })
);

// PUT /api/shows/:id - Update an existing show
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const showId = parsePositiveInt(req.params.id, 'show_id');

    const [existingRows] = await pool.query(
      `SELECT s.show_id, s.movie_id, s.screen_name, s.show_datetime, s.ticket_price, s.total_seats,
              COUNT(b.booking_id) AS booked_seats
       FROM SHOWS s
       LEFT JOIN BOOKINGS b ON s.show_id = b.show_id
       WHERE s.show_id = ?
       GROUP BY s.show_id, s.movie_id, s.screen_name, s.show_datetime, s.ticket_price, s.total_seats`,
      [showId]
    );
    if (existingRows.length === 0) {
      throw new HttpError(404, `Show with ID ${showId} not found.`);
    }

    const current = existingRows[0];
    const currentDatetime =
      current.show_datetime instanceof Date
        ? current.show_datetime.toISOString()
        : String(current.show_datetime);

    const movieId = parsePositiveInt(
      req.body.movie_id !== undefined ? req.body.movie_id : current.movie_id,
      'movie_id'
    );
    const screenName = requireNonEmptyString(
      req.body.screen_name !== undefined ? req.body.screen_name : current.screen_name,
      'screen_name',
      30
    );
    const showDatetime = parseRequiredDatetime(
      req.body.show_datetime !== undefined ? req.body.show_datetime : currentDatetime,
      'show_datetime'
    );
    const ticketPrice = parsePositiveDecimal(
      req.body.ticket_price !== undefined ? req.body.ticket_price : current.ticket_price,
      'ticket_price'
    );
    const totalSeats = parsePositiveInt(
      req.body.total_seats !== undefined ? req.body.total_seats : current.total_seats,
      'total_seats'
    );

    if (totalSeats < Number(current.booked_seats)) {
      throw new HttpError(
        400,
        `total_seats (${totalSeats}) cannot be less than already booked seats (${current.booked_seats}).`
      );
    }

    await pool.query(
      `UPDATE SHOWS
       SET movie_id = ?, screen_name = ?, show_datetime = ?, ticket_price = ?, total_seats = ?
       WHERE show_id = ?`,
      [movieId, screenName, showDatetime, ticketPrice, totalSeats, showId]
    );

    const sql = `
      ${SHOW_WITH_AVAILABILITY_SELECT}
      WHERE s.show_id = ?
      ${SHOW_GROUP_BY}
    `;
    const [updated] = await pool.query(sql, [showId]);
    res.json(updated[0]);
  })
);

// DELETE /api/shows/:id - Delete a show (blocked by ON DELETE RESTRICT if bookings exist)
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const showId = parsePositiveInt(req.params.id, 'show_id');
    const [result] = await pool.query('DELETE FROM SHOWS WHERE show_id = ?', [showId]);

    if (result.affectedRows === 0) {
      throw new HttpError(404, `Show with ID ${showId} not found.`);
    }

    res.json({ message: 'Show deleted successfully.', show_id: showId });
  })
);

module.exports = router;
