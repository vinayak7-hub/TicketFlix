const express = require('express');
const { pool } = require('../db');
const {
  HttpError,
  asyncHandler,
  parsePositiveInt,
  requireValidSeatNumber
} = require('../helpers');

const router = express.Router();

// 4-table INNER JOIN returning complete booking details without duplicating entity data
const BOOKING_DETAILS_SELECT = `
  SELECT
    b.booking_id,
    b.customer_id,
    c.customer_name,
    c.email,
    c.phone,
    b.show_id,
    m.movie_id,
    m.title AS movie_title,
    s.screen_name,
    s.show_datetime,
    s.ticket_price,
    b.seat_number,
    b.booking_datetime
  FROM BOOKINGS b
  INNER JOIN CUSTOMERS c ON b.customer_id = c.customer_id
  INNER JOIN SHOWS s     ON b.show_id = s.show_id
  INNER JOIN MOVIES m    ON s.movie_id = m.movie_id
`;

// GET /api/bookings - Get all bookings with customer, movie, and show details
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const sql = `
      ${BOOKING_DETAILS_SELECT}
      ORDER BY b.booking_datetime DESC, b.booking_id DESC
    `;
    const [rows] = await pool.query(sql);
    res.json(rows);
  })
);

// GET /api/bookings/customer/:customerId - Get all bookings for a specific customer
// Declared before /:id so 'customer' is not captured as a booking ID.
router.get(
  '/customer/:customerId',
  asyncHandler(async (req, res) => {
    const customerId = parsePositiveInt(req.params.customerId, 'customer_id');

    const [customerRows] = await pool.query(
      'SELECT customer_id FROM CUSTOMERS WHERE customer_id = ?',
      [customerId]
    );
    if (customerRows.length === 0) {
      throw new HttpError(404, `Customer with ID ${customerId} not found.`);
    }

    const sql = `
      ${BOOKING_DETAILS_SELECT}
      WHERE b.customer_id = ?
      ORDER BY s.show_datetime ASC, b.booking_id ASC
    `;
    const [rows] = await pool.query(sql, [customerId]);
    res.json(rows);
  })
);

// GET /api/bookings/show/:showId - Get all bookings for a specific show
// Declared before /:id so 'show' is not captured as a booking ID.
router.get(
  '/show/:showId',
  asyncHandler(async (req, res) => {
    const showId = parsePositiveInt(req.params.showId, 'show_id');

    const [showRows] = await pool.query('SELECT show_id FROM SHOWS WHERE show_id = ?', [showId]);
    if (showRows.length === 0) {
      throw new HttpError(404, `Show with ID ${showId} not found.`);
    }

    const sql = `
      ${BOOKING_DETAILS_SELECT}
      WHERE b.show_id = ?
      ORDER BY b.seat_number ASC, b.booking_id ASC
    `;
    const [rows] = await pool.query(sql, [showId]);
    res.json(rows);
  })
);

// GET /api/bookings/:id - Get a single booking by ID
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const bookingId = parsePositiveInt(req.params.id, 'booking_id');
    const sql = `
      ${BOOKING_DETAILS_SELECT}
      WHERE b.booking_id = ?
    `;
    const [rows] = await pool.query(sql, [bookingId]);
    if (rows.length === 0) {
      throw new HttpError(404, `Booking with ID ${bookingId} not found.`);
    }
    res.json(rows[0]);
  })
);

// POST /api/bookings - Create a single-seat booking
// Capacity is checked against SHOWS.total_seats, and MySQL's UNIQUE (show_id, seat_number)
// constraint (uq_bookings_show_seat) serves as the authoritative guard against double booking.
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const customerId = parsePositiveInt(req.body.customer_id, 'customer_id');
    const showId = parsePositiveInt(req.body.show_id, 'show_id');
    const seatNumber = requireValidSeatNumber(req.body.seat_number, 'seat_number');

    // Check show capacity if the show exists (missing show/customer falls through or returns clear error)
    const [capacityRows] = await pool.query(
      `SELECT s.show_id, s.total_seats, COUNT(b.booking_id) AS booked_seats
       FROM SHOWS s
       LEFT JOIN BOOKINGS b ON s.show_id = b.show_id
       WHERE s.show_id = ?
       GROUP BY s.show_id, s.total_seats`,
      [showId]
    );

    if (capacityRows.length > 0) {
      const { total_seats: totalSeats, booked_seats: bookedSeats } = capacityRows[0];
      if (Number(bookedSeats) >= Number(totalSeats)) {
        throw new HttpError(409, `Show ${showId} is sold out (${totalSeats}/${totalSeats} seats booked).`);
      }
    }

    // INSERT directly into BOOKINGS so fk_bookings_customer, fk_bookings_show,
    // uq_bookings_show_seat, and chk_bookings_seat_not_empty are enforced by MySQL.
    const [result] = await pool.query(
      `INSERT INTO BOOKINGS (customer_id, show_id, seat_number)
       VALUES (?, ?, ?)`,
      [customerId, showId, seatNumber]
    );

    const [created] = await pool.query(
      `${BOOKING_DETAILS_SELECT}
       WHERE b.booking_id = ?`,
      [result.insertId]
    );
    res.status(201).json(created[0]);
  })
);

// DELETE /api/bookings/:id - Cancel a booking
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const bookingId = parsePositiveInt(req.params.id, 'booking_id');
    const [result] = await pool.query('DELETE FROM BOOKINGS WHERE booking_id = ?', [bookingId]);

    if (result.affectedRows === 0) {
      throw new HttpError(404, `Booking with ID ${bookingId} not found.`);
    }

    res.json({ message: 'Booking cancelled successfully.', booking_id: bookingId });
  })
);

module.exports = router;
