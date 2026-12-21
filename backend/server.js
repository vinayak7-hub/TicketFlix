const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { testConnection } = require('./db');
const { HttpError } = require('./helpers');
const moviesRouter = require('./routes/movies');
const showsRouter = require('./routes/shows');
const customersRouter = require('./routes/customers');
const bookingsRouter = require('./routes/bookings');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

// GET /api/health - Verify backend status and live MySQL database connectivity
app.get('/api/health', async (req, res, next) => {
  try {
    const dbInfo = await testConnection();
    res.json({
      status: 'ok',
      service: 'TicketFlix Backend API',
      database: 'connected',
      database_name: dbInfo.db_name,
      mysql_version: dbInfo.mysql_version,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
});

// Mount resource routers
app.use('/api/movies', moviesRouter);
app.use('/api/shows', showsRouter);
app.use('/api/customers', customersRouter);
app.use('/api/bookings', bookingsRouter);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Centralized error handler mapping validation errors and MySQL constraint codes
app.use((err, req, res, next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }

  // Handle malformed JSON request bodies
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body.' });
  }

  // Map MySQL 8.0 integrity and connection errors to clear HTTP responses
  const errorCode = err && (err.code || (Array.isArray(err.errors) && err.errors[0] && err.errors[0].code));
  if (errorCode) {
    switch (errorCode) {
      case 'ER_DUP_ENTRY': {
        const msg = String(err.message || '');
        if (msg.includes('uq_customers_email') || msg.includes('email')) {
          return res.status(409).json({
            error: 'A customer with this email address already exists.'
          });
        }
        if (msg.includes('uq_bookings_show_seat') || msg.includes('seat')) {
          return res.status(409).json({
            error: 'This seat is already booked for the selected show.'
          });
        }
        return res.status(409).json({
          error: 'Duplicate record violates a uniqueness constraint.'
        });
      }

      case 'ER_NO_REFERENCED_ROW_2':
      case 'ER_NO_REFERENCED_ROW': {
        const msg = String(err.message || '');
        if (msg.includes('fk_shows_movie')) {
          return res.status(400).json({ error: 'Referenced movie_id does not exist.' });
        }
        if (msg.includes('fk_bookings_customer')) {
          return res.status(400).json({ error: 'Referenced customer_id does not exist.' });
        }
        if (msg.includes('fk_bookings_show')) {
          return res.status(400).json({ error: 'Referenced show_id does not exist.' });
        }
        return res.status(400).json({ error: 'Referenced parent record does not exist.' });
      }

      case 'ER_ROW_IS_REFERENCED_2':
      case 'ER_ROW_IS_REFERENCED':
        return res.status(409).json({
          error: 'Cannot delete record because dependent shows or bookings still exist.'
        });

      case 'ER_CHECK_CONSTRAINT_VIOLATED':
        return res.status(400).json({
          error: 'Database CHECK constraint violated. Verify positive numbers and non-empty fields.'
        });

      case 'ER_DATA_TOO_LONG':
      case 'ER_TRUNCATED_WRONG_VALUE':
        return res.status(400).json({
          error: 'Invalid field format or value exceeds column length.'
        });

      case 'ECONNREFUSED':
      case 'EACCES':
      case 'ETIMEDOUT':
      case 'ENOTFOUND':
      case 'PROTOCOL_CONNECTION_LOST':
      case 'ER_ACCESS_DENIED_ERROR':
      case 'ER_BAD_DB_ERROR':
        return res.status(503).json({
          error: 'Database connection failed. Check MySQL server status and backend/.env credentials.'
        });

      default:
        break;
    }
  }

  console.error('Unhandled server error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
});

if (require.main === module) {
  app.listen(PORT, async () => {
    console.log(`TicketFlix backend server listening on http://localhost:${PORT}`);
    try {
      const dbInfo = await testConnection();
      console.log(`Connected to MySQL database "${dbInfo.db_name}" (MySQL ${dbInfo.mysql_version})`);
    } catch (err) {
      console.warn(
        `Warning: MySQL connection check failed at startup (${err.code || err.message}). ` +
        'Verify backend/.env credentials and ensure MySQL 8.0 is running.'
      );
    }
  });
}

module.exports = app;
