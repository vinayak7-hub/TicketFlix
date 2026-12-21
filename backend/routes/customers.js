const express = require('express');
const { pool } = require('../db');
const {
  HttpError,
  asyncHandler,
  parsePositiveInt,
  requireNonEmptyString,
  requireValidEmail
} = require('../helpers');

const router = express.Router();

// GET /api/customers - List all customers with their booking count (LEFT JOIN + COUNT + GROUP BY)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const sql = `
      SELECT
        c.customer_id,
        c.customer_name,
        c.email,
        c.phone,
        COUNT(b.booking_id) AS total_bookings
      FROM CUSTOMERS c
      LEFT JOIN BOOKINGS b ON c.customer_id = b.customer_id
      GROUP BY c.customer_id, c.customer_name, c.email, c.phone
      ORDER BY c.customer_id ASC
    `;
    const [rows] = await pool.query(sql);
    res.json(rows);
  })
);

// GET /api/customers/:id - Get a single customer by ID
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const customerId = parsePositiveInt(req.params.id, 'customer_id');
    const [rows] = await pool.query(
      `SELECT customer_id, customer_name, email, phone
       FROM CUSTOMERS
       WHERE customer_id = ?`,
      [customerId]
    );
    if (rows.length === 0) {
      throw new HttpError(404, `Customer with ID ${customerId} not found.`);
    }
    res.json(rows[0]);
  })
);

// POST /api/customers - Register a customer (unique email enforced by uq_customers_email)
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const customerName = requireNonEmptyString(req.body.customer_name, 'customer_name', 100);
    const email = requireValidEmail(req.body.email, 'email');
    const phone = requireNonEmptyString(req.body.phone, 'phone', 15);

    const [result] = await pool.query(
      `INSERT INTO CUSTOMERS (customer_name, email, phone)
       VALUES (?, ?, ?)`,
      [customerName, email, phone]
    );

    const [created] = await pool.query(
      `SELECT customer_id, customer_name, email, phone
       FROM CUSTOMERS
       WHERE customer_id = ?`,
      [result.insertId]
    );
    res.status(201).json(created[0]);
  })
);

// PUT /api/customers/:id - Update customer details
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const customerId = parsePositiveInt(req.params.id, 'customer_id');

    const [existingRows] = await pool.query(
      `SELECT customer_id, customer_name, email, phone
       FROM CUSTOMERS
       WHERE customer_id = ?`,
      [customerId]
    );
    if (existingRows.length === 0) {
      throw new HttpError(404, `Customer with ID ${customerId} not found.`);
    }

    const current = existingRows[0];
    const customerName = requireNonEmptyString(
      req.body.customer_name !== undefined ? req.body.customer_name : current.customer_name,
      'customer_name',
      100
    );
    const email = requireValidEmail(
      req.body.email !== undefined ? req.body.email : current.email,
      'email'
    );
    const phone = requireNonEmptyString(
      req.body.phone !== undefined ? req.body.phone : current.phone,
      'phone',
      15
    );

    await pool.query(
      `UPDATE CUSTOMERS
       SET customer_name = ?, email = ?, phone = ?
       WHERE customer_id = ?`,
      [customerName, email, phone, customerId]
    );

    const [updated] = await pool.query(
      `SELECT customer_id, customer_name, email, phone
       FROM CUSTOMERS
       WHERE customer_id = ?`,
      [customerId]
    );
    res.json(updated[0]);
  })
);

// DELETE /api/customers/:id - Delete a customer (blocked by ON DELETE RESTRICT if bookings exist)
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const customerId = parsePositiveInt(req.params.id, 'customer_id');
    const [result] = await pool.query('DELETE FROM CUSTOMERS WHERE customer_id = ?', [customerId]);

    if (result.affectedRows === 0) {
      throw new HttpError(404, `Customer with ID ${customerId} not found.`);
    }

    res.json({ message: 'Customer deleted successfully.', customer_id: customerId });
  })
);

module.exports = router;
