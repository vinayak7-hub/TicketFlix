# TicketFlix Backend API

Node.js + Express.js + MySQL 8.0 (`mysql2`) REST API for the **TicketFlix** Movie Ticket Booking Management System. Uses parameterized raw SQL queries directly against the four normalized tables (`MOVIES`, `SHOWS`, `CUSTOMERS`, `BOOKINGS`) without an ORM.

## 1. Install Dependencies

```powershell
cd E:\TicketFlix\backend
npm.cmd install
```

*(If PowerShell script execution is enabled on your system, `npm install` also works.)*

## 2. Configure `.env`

Copy `.env.example` to `.env` inside `E:\TicketFlix\backend`:

```powershell
Copy-Item .env.example .env
```

Edit `backend/.env` with your local MySQL 8.0 credentials (do not commit `.env` — it is listed in `.gitignore`):

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=ticketflix
```

## 3. Start the Backend

Development mode (auto-reload with `nodemon`):

```powershell
npm.cmd run dev
```

Production / standard mode:

```powershell
npm.cmd start
```

The server listens on `http://localhost:5000` by default (or the `PORT` configured in `.env`).

## 4. Test the Health Endpoint

```powershell
Invoke-RestMethod -Uri http://localhost:5000/api/health
```

Expected response when MySQL is reachable:

```json
{
  "status": "ok",
  "service": "TicketFlix Backend API",
  "database": "connected",
  "database_name": "ticketflix",
  "mysql_version": "8.0.46",
  "timestamp": "2026-12-16T00:00:00.000Z"
}
```

## 5. API Endpoints

### Health
- `GET /api/health` — Backend status and live MySQL connection check.

### Movies
- `GET /api/movies` — List all movies (with scheduled `show_count`).
- `GET /api/movies/:id` — Get one movie.
- `POST /api/movies` — Add a movie.
  ```json
  {
    "title": "Dune: Part Two",
    "genre": "Sci-Fi",
    "duration_minutes": 166,
    "language": "English",
    "release_date": "2026-12-01",
    "description": "Paul Atreides unites with the Fremen on Arrakis.",
    "poster_url": null
  }
  ```
- `PUT /api/movies/:id` — Update a movie (full or partial body).
- `DELETE /api/movies/:id` — Delete a movie (`409 Conflict` if referenced by `SHOWS`).

### Shows
- `GET /api/shows` — List all shows with movie titles and live seat counts.
- `GET /api/shows/:id` — Get one show with movie details and live seat counts.
- `GET /api/shows/movie/:movieId` — List all shows for a specific movie.
- `GET /api/shows/:id/availability` — Total seats, booked seats, available seats, and booked seat numbers.
- `POST /api/shows` — Schedule a new show.
  ```json
  {
    "movie_id": 1,
    "screen_name": "IMAX 1",
    "show_datetime": "2026-12-20 18:30:00",
    "ticket_price": 450.00,
    "total_seats": 100
  }
  ```
- `PUT /api/shows/:id` — Update a show.
- `DELETE /api/shows/:id` — Delete a show (`409 Conflict` if referenced by `BOOKINGS`).

### Customers
- `GET /api/customers` — List all customers (with `total_bookings`).
- `GET /api/customers/:id` — Get one customer.
- `POST /api/customers` — Register a customer (`409 Conflict` on duplicate email).
  ```json
  {
    "customer_name": "Neha Kapoor",
    "email": "neha.kapoor@example.com",
    "phone": "9876501234"
  }
  ```
- `PUT /api/customers/:id` — Update customer details.
- `DELETE /api/customers/:id` — Delete a customer (`409 Conflict` if referenced by `BOOKINGS`).

### Bookings
- `GET /api/bookings` — List all bookings with customer names, movie titles, show datetimes, and seat numbers.
- `GET /api/bookings/:id` — Get one booking.
- `GET /api/bookings/customer/:customerId` — Get all bookings for a customer.
- `GET /api/bookings/show/:showId` — Get all bookings for a show.
- `POST /api/bookings` — Book one seat (`409 Conflict` if `(show_id, seat_number)` is already booked or show is sold out).
  ```json
  {
    "customer_id": 1,
    "show_id": 1,
    "seat_number": "A3"
  }
  ```
- `DELETE /api/bookings/:id` — Cancel a booking.
