# TicketFlix — Movie Ticket Booking System

A full-stack **DBMS academic project** for browsing movies, checking live showtimes and seat availability, reserving seats, viewing booking history, cancelling tickets, and managing movies and shows through an admin dashboard.

Built with **HTML5**, **CSS3**, **Vanilla JavaScript**, **Node.js**, **Express.js**, and **MySQL 8.0 / TiDB Cloud** using **parameterized raw SQL queries** directly against a normalized relational database (no ORM).

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL%208.0-TiDB%20Cloud-4479A1?style=flat&logo=mysql&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=flat&logo=vercel&logoColor=white)

---

## Table of Contents

- [Live Demo](#live-demo)
- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Database Design](#database-design)
- [Project Directory Structure](#project-directory-structure)
- [Installation and Local Setup](#installation-and-local-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Important SQL Queries](#important-sql-queries)
- [Database Concepts Demonstrated](#database-concepts-demonstrated)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Testing and Validation](#testing-and-validation)
- [Future Improvements](#future-improvements)
- [Author and Project Information](#author-and-project-information)

---

## Live Demo

| Service | URL |
| --- | --- |
| **Live Frontend Website** | `[Add your deployed Vercel frontend URL here]` |
| **Backend API Deployment** | https://ticketflix-api.vercel.app/api |
| **Backend Health Check** | https://ticketflix-api.vercel.app/api/health |

> **Note:** The backend API base URL (`https://ticketflix-api.vercel.app/api`) is verified from `frontend/app.js`. The live frontend URL is not stored in the repository and can be added once confirmed.

---

## Project Overview

**TicketFlix** is a movie ticket booking management system designed to demonstrate practical relational database design and full-stack web integration.

- **Problem Addressed:** Manual or flat-file ticket tracking leads to duplicate data, inconsistent seat counts, and accidental double-booking of the same seat for a show.
- **Main Objectives:**
  - Store movie, show, customer, and booking data in a normalized (1NF–3NF) relational database.
  - Enforce data integrity at the database level using primary keys, foreign keys, unique constraints, and check constraints.
  - Provide a clean web interface for customers to browse movies, pick seats, and manage bookings.
  - Provide an admin dashboard for managing movies and scheduled shows.
- **How Customers Interact:** Customers browse available films, search or filter by genre, select a showtime, choose available seats from a visual seat map, enter their details to complete a booking, and later view or cancel bookings from the Bookings section.
- **How Administrators Manage the System:** Through the Admin tab in the web interface, administrators can add, edit, and delete movies and shows, while database foreign-key constraints protect records that have dependent shows or bookings.

---

## Features

All features listed below are verified directly in `frontend/index.html`, `frontend/app.js`, `backend/server.js`, `backend/routes/*.js`, and `database/schema.sql`.

### 1. Customer Features
- Register or look up customer details (name, email, phone) during booking checkout.
- Email format validation and uniqueness enforcement (`uq_customers_email`).
- Live backend connectivity status indicator in the navigation bar.

### 2. Movie Browsing and Show Management
- Editorial homepage with a featured movie spotlight and live catalog metrics (feature films, active showtimes, curated genres).
- Browse all movies with scheduled show counts (`show_count`).
- Search movies by keyword and filter by genre.
- View all scheduled shows for a selected movie with screen name, date/time, ticket price, total seats, booked seats, and available seats.

### 3. Seat Selection and Booking
- Interactive seat grid displaying 10 seats per row (`SEATS_PER_ROW = 10`).
- Live seat availability fetched directly from `GET /api/shows/:id/availability`.
- Booking checkout and confirmation flow with rollback (`DELETE /api/bookings/:id`) if a multi-seat booking encounters a partial failure.
- Server-side show capacity check against `SHOWS.total_seats` before inserting a booking.

### 4. Booking History and Cancellation
- View booking history filtered by customer email or booking ID.
- Inspect detailed ticket information joined across all four tables (`BOOKINGS`, `CUSTOMERS`, `SHOWS`, `MOVIES`).
- Cancel an existing booking via `DELETE /api/bookings/:id`, immediately restoring seat availability in subsequent queries.

### 5. Admin Functionality
- Admin management dashboard accessible from the **Admin** navigation tab (`#admin`).
- Create, edit, and delete movies (`POST`, `PUT`, `DELETE /api/movies`).
- Schedule, edit, and delete shows (`POST`, `PUT`, `DELETE /api/shows`).
- Live counts of movies, shows, and bookings.
- Guardrail preventing `total_seats` from being updated below the number of already booked seats.
- Delete protection via `ON DELETE RESTRICT` when dependent shows or bookings exist (`409 Conflict`).

### 6. Database Integrity and Validation
- Parameterized SQL queries across all backend routes to prevent SQL injection.
- Input validation helpers (`backend/helpers.js`) for positive integers, positive decimals, non-empty strings, dates, IST-normalized datetimes, email format, and seat numbers (uppercase, max 5 characters).
- Centralized Express error middleware (`backend/server.js`) mapping MySQL error codes (`ER_DUP_ENTRY`, `ER_NO_REFERENCED_ROW_2`, `ER_ROW_IS_REFERENCED_2`, `ER_CHECK_CONSTRAINT_VIOLATED`, `ER_DATA_TOO_LONG`, and connection errors) to clear HTTP status codes.

> **Note:** There is no user login/authentication middleware in the backend; the customer and admin flows operate directly through the REST API endpoints.

---

## Technology Stack

| Technology | Role |
| --- | --- |
| **HTML5** | Semantic page structure for the homepage, booking flow, booking history, and admin dashboard (`frontend/index.html`). |
| **CSS3** | Dark editorial visual theme, responsive layout, seat map grid, showtime chips, and summary panels (`frontend/styles.css`). |
| **Vanilla JavaScript** | Dynamic DOM rendering, state management, search/filtering, seat selection, and `fetch()` calls to the REST API (`frontend/app.js`). |
| **Node.js** | JavaScript runtime powering the backend API server. |
| **Express.js** | REST API framework handling routing, CORS, JSON parsing, and centralized error handling (`backend/server.js`). |
| **MySQL 8.0 / TiDB Cloud** | Relational database storing normalized tables using `mysql2/promise` connection pooling (`backend/db.js`). |
| **Vercel** | Cloud hosting for the Express backend API (`https://ticketflix-api.vercel.app`) and static frontend. |
| **Git & GitHub** | Version control and source repository (`https://github.com/vinayak7-hub/TicketFlix.git`). |

Backend dependencies (`backend/package.json`): `express`, `mysql2`, `cors`, `dotenv`, and dev dependency `nodemon`.

---

## System Architecture

TicketFlix follows a three-tier client–server architecture:

**Frontend (Browser / Vercel) → Express Backend API (Vercel) → TiDB Cloud / MySQL 8.0 Database**

```mermaid
flowchart LR
    U["User Browser"] -->|HTTPS| FE["TicketFlix Frontend\n(HTML, CSS, Vanilla JS on Vercel)"]
    FE -->|REST API / JSON\nHTTPS| BE["Express Backend API\n(Node.js on Vercel)\nticketflix-api.vercel.app"]
    BE -->|Parameterized SQL\nmysql2 Pool + TLS 1.2+| DB["TiDB Cloud Database\n(MySQL-compatible)\nMOVIES, SHOWS, CUSTOMERS, BOOKINGS"]
```

- **Local Development:** The browser connects to the frontend served locally (e.g., `http://localhost:3000`), which can call a local Express server on `http://localhost:5000` backed by local MySQL 8.0.
- **Production:** The frontend communicates over HTTPS with the Express API deployed on Vercel, which connects to TiDB Cloud using TLS 1.2+ (`DB_SSL=true`).

---

## Database Design

The schema is defined in [`database/schema.sql`](database/schema.sql) and consists of **4 normalized tables** using the `InnoDB` engine and `utf8mb4` character set.

### Tables Overview

#### 1. `MOVIES`
Stores catalog information for each movie.
- **Primary Key:** `movie_id` (`INT AUTO_INCREMENT`, constraint `pk_movies`)
- **Columns:** `movie_id`, `title` (`VARCHAR(100) NOT NULL`), `genre` (`VARCHAR(50) NOT NULL`), `duration_minutes` (`INT NOT NULL`), `language` (`VARCHAR(40) NOT NULL`), `release_date` (`DATE NULL`), `description` (`TEXT NULL`), `poster_url` (`VARCHAR(500) NULL`)
- **Constraints:** `chk_movies_duration` (`duration_minutes > 0`)

#### 2. `SHOWS`
Stores scheduled screenings for movies on specific screens and times.
- **Primary Key:** `show_id` (`INT AUTO_INCREMENT`, constraint `pk_shows`)
- **Foreign Key:** `movie_id` → `MOVIES(movie_id)` (`fk_shows_movie`, `ON DELETE RESTRICT ON UPDATE CASCADE`)
- **Columns:** `show_id`, `movie_id`, `screen_name` (`VARCHAR(30) NOT NULL`), `show_datetime` (`DATETIME NOT NULL`), `ticket_price` (`DECIMAL(8,2) NOT NULL`), `total_seats` (`INT NOT NULL`)
- **Constraints:** `chk_shows_ticket_price` (`ticket_price > 0`), `chk_shows_total_seats` (`total_seats > 0`)

#### 3. `CUSTOMERS`
Stores registered customer contact details.
- **Primary Key:** `customer_id` (`INT AUTO_INCREMENT`, constraint `pk_customers`)
- **Columns:** `customer_id`, `customer_name` (`VARCHAR(100) NOT NULL`), `email` (`VARCHAR(150) NOT NULL`), `phone` (`VARCHAR(15) NOT NULL`)
- **Unique Constraint:** `uq_customers_email` (`UNIQUE (email)`)

#### 4. `BOOKINGS`
Stores individual seat reservations (**1 row = 1 seat for 1 show**).
- **Primary Key:** `booking_id` (`INT AUTO_INCREMENT`, constraint `pk_bookings`)
- **Foreign Keys:**
  - `customer_id` → `CUSTOMERS(customer_id)` (`fk_bookings_customer`, `ON DELETE RESTRICT ON UPDATE CASCADE`)
  - `show_id` → `SHOWS(show_id)` (`fk_bookings_show`, `ON DELETE RESTRICT ON UPDATE CASCADE`)
- **Columns:** `booking_id`, `customer_id`, `show_id`, `seat_number` (`VARCHAR(5) NOT NULL`), `booking_datetime` (`DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`)
- **Unique Constraint:** `uq_bookings_show_seat` (`UNIQUE (show_id, seat_number)`) — prevents double-booking the same seat for the same show.
- **Check Constraint:** `chk_bookings_seat_not_empty` (`CHAR_LENGTH(TRIM(seat_number)) > 0`)

### Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    MOVIES ||--o{ SHOWS : "has scheduled"
    SHOWS ||--o{ BOOKINGS : "has reservations"
    CUSTOMERS ||--o{ BOOKINGS : "makes"

    MOVIES {
        INT movie_id PK
        VARCHAR_100 title
        VARCHAR_50 genre
        INT duration_minutes
        VARCHAR_40 language
        DATE release_date
        TEXT description
        VARCHAR_500 poster_url
    }

    SHOWS {
        INT show_id PK
        INT movie_id FK
        VARCHAR_30 screen_name
        DATETIME show_datetime
        DECIMAL_8_2 ticket_price
        INT total_seats
    }

    CUSTOMERS {
        INT customer_id PK
        VARCHAR_100 customer_name
        VARCHAR_150 email UK
        VARCHAR_15 phone
    }

    BOOKINGS {
        INT booking_id PK
        INT customer_id FK
        INT show_id FK
        VARCHAR_5 seat_number
        DATETIME booking_datetime
    }
```

### Relationships Summary
- **`MOVIES` 1 : N `SHOWS`** — A movie can have zero or more scheduled shows; each show belongs to exactly one movie.
- **`SHOWS` 1 : N `BOOKINGS`** — A show can have zero or more seat bookings; each booking belongs to exactly one show.
- **`CUSTOMERS` 1 : N `BOOKINGS`** — A customer can make zero or more bookings; each booking belongs to exactly one customer.
- **`ON DELETE RESTRICT`** is enforced on all foreign keys so parent records (movies with shows, shows with bookings, customers with bookings) cannot be accidentally deleted while dependent records exist.

---

## Project Directory Structure

```text
TicketFlix/
├── backend/
│   ├── routes/
│   │   ├── bookings.js        # CRUD & lookup endpoints for bookings
│   │   ├── customers.js       # CRUD endpoints for customers
│   │   ├── movies.js          # CRUD endpoints for movies
│   │   └── shows.js           # CRUD & seat availability endpoints for shows
│   ├── .env.example           # Sample environment variable template (no real secrets)
│   ├── db.js                  # MySQL / TiDB Cloud connection pool configuration
│   ├── helpers.js             # Input validation, error class & IST datetime helpers
│   ├── isrgrootx1.pem         # Root CA certificate file (optional reference)
│   ├── package.json           # Backend scripts and dependencies
│   ├── package-lock.json      # Locked dependency tree
│   ├── README.md              # Backend-specific setup notes
│   └── server.js              # Express app, routes mounting, /api/health & error handler
├── database/
│   ├── queries.sql            # 12 demonstration & analytical SQL queries
│   ├── schema.sql             # MySQL 8.0 DDL schema (4 normalized tables)
│   └── seed.sql               # Sample seed data
├── docs/
│   ├── TicketFlix_DBMS_Project_Report.docx
│   └── TicketFlix_DBMS_Project_Report.pdf
├── frontend/
│   ├── app.js                 # Frontend state, API calls, booking & admin logic
│   ├── index.html             # Single-page UI markup
│   ├── README.md              # Frontend-specific setup notes
│   └── styles.css             # Styling and responsive layout
├── .gitignore                 # Excludes .env, backend/.env, node_modules, logs
└── README.md                  # Root project documentation
```

---

## Installation and Local Setup

### Prerequisites
- **Node.js** (see `backend/package.json` for engine settings) and **npm**
- **MySQL 8.0** (local) or a **TiDB Cloud** cluster
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/vinayak7-hub/TicketFlix.git
cd TicketFlix
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

*(On Windows PowerShell, use `npm.cmd install` if script execution is restricted.)*

### 3. Configure Backend Environment Variables

Copy the example environment file and edit it with your database credentials:

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

```bash
# macOS / Linux / Git Bash
cp .env.example .env
```

Example `backend/.env` for **local MySQL 8.0** (use placeholder/your own values only — never commit `.env`):

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_local_mysql_password
DB_NAME=ticketflix
DB_SSL=false
DB_CONNECTION_LIMIT=5
```

### 4. Create the Database and Import Schema

Run `database/schema.sql` (and optionally `database/seed.sql`) using the MySQL CLI or MySQL Workbench:

```bash
mysql -u root -p < ../database/schema.sql
mysql -u root -p < ../database/seed.sql
```

`schema.sql` automatically creates the `ticketflix` database (`utf8mb4`) and all four tables.

### 5. Start the Backend Server

```bash
# Development mode (auto-reload via nodemon)
npm run dev

# Standard mode
npm start
```

Verify the server and database connection at `http://localhost:5000/api/health`.

### 6. Access the Frontend Locally

By default, `frontend/app.js` points `API_BASE_URL` to the production API (`https://ticketflix-api.vercel.app/api`). For testing against your **local backend**, temporarily change line 13 of `frontend/app.js` to:

```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

Then serve the `frontend/` directory with any static server:

```bash
cd ../frontend
python -m http.server 3000
```

Open `http://localhost:3000` in your browser. (Alternatives: `npx serve frontend -l 3000` or VS Code Live Server.)

---

## Environment Variables

Configured in `backend/.env` for local development and in **Vercel Project Settings → Environment Variables** for production.

| Variable | Description | Example (Local MySQL) | Example (TiDB Cloud) |
| --- | --- | --- | --- |
| `PORT` | Local HTTP port for Express (not needed on Vercel) | `5000` | *(not required)* |
| `DB_HOST` | Database server hostname | `localhost` | `<your-cluster-host>` |
| `DB_PORT` | Database port | `3306` | `4000` |
| `DB_USER` | Database username | `root` | `<your-db-user>` |
| `DB_PASSWORD` | Database password | `your_password` | `<your-db-password>` |
| `DB_NAME` | Target database name | `ticketflix` | `ticketflix` |
| `DB_SSL` | Enable TLS 1.2+ certificate verification | `false` | `true` |
| `DB_CONNECTION_LIMIT` | Maximum pool connections per instance | `5` | `5` |

> **Security:** Never commit real credentials or `.env` files to GitHub. Both `.env` and `backend/.env` are ignored in `.gitignore`. When `DB_SSL=true`, `backend/db.js` uses Node.js's built-in root CA store with `rejectUnauthorized: true`.

---

## API Documentation

Base URL (Production): `https://ticketflix-api.vercel.app/api`  
Base URL (Local): `http://localhost:5000/api`

### Health Check

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Verifies API uptime and live database connectivity. |

**Example Response (`200 OK`):**
```json
{
  "status": "ok",
  "service": "TicketFlix Backend API",
  "database": "connected",
  "database_name": "ticketflix",
  "mysql_version": "8.0.46",
  "timestamp": "2026-12-21T18:00:00.000Z"
}
```

### Movies (`/api/movies`)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/movies` | List all movies with scheduled `show_count`. |
| `GET` | `/api/movies/:id` | Get a single movie by `movie_id`. |
| `POST` | `/api/movies` | Add a new movie. |
| `PUT` | `/api/movies/:id` | Update a movie (full or partial body). |
| `DELETE` | `/api/movies/:id` | Delete a movie (`409` if referenced by `SHOWS`). |

**Example Request (`POST /api/movies`):**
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

**Representative Response (`201 Created`):**
```json
{
  "movie_id": 1,
  "title": "Dune: Part Two",
  "genre": "Sci-Fi",
  "duration_minutes": 166,
  "language": "English",
  "release_date": "2026-12-01",
  "description": "Paul Atreides unites with the Fremen on Arrakis.",
  "poster_url": null
}
```

### Shows (`/api/shows`)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/shows` | List all shows with movie details and live seat counts. |
| `GET` | `/api/shows/movie/:movieId` | List all scheduled shows for a specific movie. |
| `GET` | `/api/shows/:id` | Get a single show with movie details and live seat counts. |
| `GET` | `/api/shows/:id/availability` | Get total, booked, available seat counts, and `booked_seat_numbers`. |
| `POST` | `/api/shows` | Schedule a new show. |
| `PUT` | `/api/shows/:id` | Update an existing show (`total_seats` cannot be less than booked seats). |
| `DELETE` | `/api/shows/:id` | Delete a show (`409` if referenced by `BOOKINGS`). |

**Example Request (`POST /api/shows`):**
```json
{
  "movie_id": 1,
  "screen_name": "IMAX 1",
  "show_datetime": "2026-12-20 18:30:00",
  "ticket_price": 450.00,
  "total_seats": 100
}
```

**Representative Response (`GET /api/shows/1/availability`):**
```json
{
  "show_id": 1,
  "movie_id": 1,
  "movie_title": "Dune: Part Two",
  "screen_name": "IMAX 1",
  "show_datetime": "2026-12-20T13:00:00.000Z",
  "ticket_price": "450.00",
  "total_seats": 100,
  "booked_seats": 2,
  "available_seats": 98,
  "booked_seat_numbers": ["A1", "A2"]
}
```

### Customers (`/api/customers`)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/customers` | List all customers with `total_bookings`. |
| `GET` | `/api/customers/:id` | Get a single customer by `customer_id`. |
| `POST` | `/api/customers` | Register a customer (`409` on duplicate email). |
| `PUT` | `/api/customers/:id` | Update customer details. |
| `DELETE` | `/api/customers/:id` | Delete a customer (`409` if referenced by `BOOKINGS`). |

**Example Request (`POST /api/customers`):**
```json
{
  "customer_name": "Neha Kapoor",
  "email": "neha.kapoor@example.com",
  "phone": "9876501234"
}
```

### Bookings (`/api/bookings`)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/bookings` | List all bookings joined with customer, show, and movie details. |
| `GET` | `/api/bookings/customer/:customerId` | Get all bookings for a specific customer. |
| `GET` | `/api/bookings/show/:showId` | Get all bookings for a specific show. |
| `GET` | `/api/bookings/:id` | Get a single booking by `booking_id`. |
| `POST` | `/api/bookings` | Create a single-seat booking (`409` if seat is taken or show is sold out). |
| `DELETE` | `/api/bookings/:id` | Cancel a booking and free the seat. |

**Example Request (`POST /api/bookings`):**
```json
{
  "customer_id": 1,
  "show_id": 1,
  "seat_number": "A3"
}
```

**Representative Response (`DELETE /api/bookings/1`):**
```json
{
  "message": "Booking cancelled successfully.",
  "booking_id": 1
}
```

### Admin Operations

Admin operations in the dashboard reuse the standard REST CRUD endpoints above:
- **Movies:** `POST /api/movies`, `PUT /api/movies/:id`, `DELETE /api/movies/:id`
- **Shows:** `POST /api/shows`, `PUT /api/shows/:id`, `DELETE /api/shows/:id`
- **Metrics:** `GET /api/movies`, `GET /api/shows`, `GET /api/bookings`

---

## Important SQL Queries

Below are representative queries adapted from the actual backend routes and [`database/queries.sql`](database/queries.sql).

### 1. List All Movies with Scheduled Show Count
Uses a `LEFT JOIN` so movies with zero scheduled shows still appear in the catalog.
```sql
SELECT m.movie_id, m.title, m.genre, m.duration_minutes,
       m.language, COUNT(s.show_id) AS show_count
FROM MOVIES m
LEFT JOIN SHOWS s ON m.movie_id = s.movie_id
GROUP BY m.movie_id, m.title, m.genre, m.duration_minutes, m.language
ORDER BY m.movie_id ASC;
```

### 2. Fetch Shows and Live Seat Availability for a Movie
Joins `SHOWS` with `MOVIES` and counts rows in `BOOKINGS` to compute remaining seats dynamically.
```sql
SELECT s.show_id, m.title AS movie_title, s.screen_name,
       s.show_datetime, s.ticket_price, s.total_seats,
       COUNT(b.booking_id) AS booked_seats,
       (s.total_seats - COUNT(b.booking_id)) AS available_seats
FROM SHOWS s
INNER JOIN MOVIES m  ON s.movie_id = m.movie_id
LEFT JOIN BOOKINGS b ON s.show_id = b.show_id
WHERE s.movie_id = 1
GROUP BY s.show_id, m.title, s.screen_name,
         s.show_datetime, s.ticket_price, s.total_seats
ORDER BY s.show_datetime ASC;
```

### 3. Retrieve Already Booked Seats for a Show
Returns all occupied seat codes sorted alphabetically for rendering the seat map.
```sql
SELECT seat_number
FROM BOOKINGS
WHERE show_id = 1
ORDER BY seat_number ASC;
```

### 4. Create a New Seat Booking
Inserts one reservation row. Foreign keys and `UNIQUE (show_id, seat_number)` validate integrity at the database level.
```sql
INSERT INTO BOOKINGS (customer_id, show_id, seat_number)
VALUES (1, 1, 'A3');
```

### 5. View Full Booking History for a Customer
Performs a 4-table `INNER JOIN` to display complete ticket details without duplicating data in `BOOKINGS`.
```sql
SELECT b.booking_id, c.customer_name, c.email,
       m.title AS movie_title, s.screen_name, s.show_datetime,
       b.seat_number, s.ticket_price, b.booking_datetime
FROM BOOKINGS b
INNER JOIN CUSTOMERS c ON b.customer_id = c.customer_id
INNER JOIN SHOWS s     ON b.show_id = s.show_id
INNER JOIN MOVIES m    ON s.movie_id = m.movie_id
WHERE b.customer_id = 1
ORDER BY s.show_datetime ASC, b.booking_id ASC;
```

### 6. Check If a Specific Seat Is Available
Checks existence before attempting an insert.
```sql
SELECT
    CASE
        WHEN EXISTS (
            SELECT 1 FROM BOOKINGS
            WHERE show_id = 1 AND seat_number = 'A1'
        )
        THEN 'UNAVAILABLE - Seat already booked'
        ELSE 'AVAILABLE'
    END AS seat_status;
```

### 7. Calculate Revenue per Movie
Counts sold tickets and sums ticket prices only for rows that have a booking.
```sql
SELECT m.movie_id, m.title,
       COUNT(b.booking_id) AS tickets_sold,
       COALESCE(SUM(CASE WHEN b.booking_id IS NOT NULL THEN s.ticket_price ELSE 0 END), 0.00) AS total_revenue
FROM MOVIES m
LEFT JOIN SHOWS s    ON m.movie_id = s.movie_id
LEFT JOIN BOOKINGS b ON s.show_id = b.show_id
GROUP BY m.movie_id, m.title
ORDER BY total_revenue DESC, m.title ASC;
```

### 8. Cancel a Booking
Removes the booking row, which automatically frees the seat and increments `available_seats`.
```sql
DELETE FROM BOOKINGS
WHERE booking_id = 1;
```

---

## Database Concepts Demonstrated

A quick summary of the DBMS concepts implemented in TicketFlix:

- **Relational Database Design:** Data is split into four focused tables (`MOVIES`, `SHOWS`, `CUSTOMERS`, `BOOKINGS`) linked by foreign keys instead of one large flat table.
- **Primary Keys (PK):** Surrogate `AUTO_INCREMENT` integer keys (`movie_id`, `show_id`, `customer_id`, `booking_id`) uniquely identify every row.
- **Foreign Keys (FK):** `SHOWS.movie_id`, `BOOKINGS.customer_id`, and `BOOKINGS.show_id` enforce valid references between tables.
- **Unique Constraints:** `uq_customers_email` prevents duplicate customer emails, and the composite constraint `uq_bookings_show_seat (show_id, seat_number)` prevents double-booking the same seat.
- **Check Constraints:** Enforce positive `duration_minutes`, positive `ticket_price`, positive `total_seats`, and non-empty `seat_number`.
- **Referential Integrity:** `ON DELETE RESTRICT` blocks deleting a movie that has shows, or deleting a show/customer that has bookings.
- **Normalization (1NF–3NF):**
  - *1NF:* Atomic values in every column (1 booking row = 1 seat).
  - *2NF:* Single-column primary keys eliminate partial dependencies.
  - *3NF:* Movie details live only in `MOVIES`, and customer details live only in `CUSTOMERS` (no transitive dependencies).
- **SQL Joins & Aggregation:** Uses `INNER JOIN` (4-table booking details), `LEFT JOIN` (show counts, movies with no bookings), `COUNT()`, `SUM()`, `GROUP BY`, and `HAVING`.
- **CRUD Operations:** Full Create, Read, Update, and Delete operations exposed via Express REST endpoints.

---

## Deployment

- **Source Control:** Hosted on GitHub at `https://github.com/vinayak7-hub/TicketFlix.git`.
- **Backend Hosting (Vercel):** Deployed as a separate Vercel project serving the Express app (`backend/server.js`), accessible at `https://ticketflix-api.vercel.app`.
- **Database Hosting (TiDB Cloud):** MySQL-compatible serverless database connected via TLS 1.2+ (`DB_SSL=true`) with connection pooling (`DB_CONNECTION_LIMIT=5`).
- **Frontend Hosting (Vercel):** Deployed as a separate static site project serving `frontend/` and communicating with the backend API via `API_BASE_URL` in `frontend/app.js`.
- **Production Secrets:** All database credentials are configured via Vercel Environment Variables and never committed to the repository.

---

## Screenshots

No screenshot images are currently committed to the repository. Add captured screenshots under a `screenshots/` folder and replace the placeholders below:

| Screen | Status / File Placeholder |
| --- | --- |
| Homepage | *Add screenshot:* `screenshots/homepage.png` |
| Movie Listing | *Add screenshot:* `screenshots/movie-listing.png` |
| Movie Details | *Add screenshot:* `screenshots/movie-details.png` |
| Show Selection | *Add screenshot:* `screenshots/show-selection.png` |
| Seat Selection | *Add screenshot:* `screenshots/seat-selection.png` |
| Booking Confirmation | *Add screenshot:* `screenshots/booking-confirmation.png` |
| Booking History | *Add screenshot:* `screenshots/booking-history.png` |
| Admin Dashboard | *Add screenshot:* `screenshots/admin-dashboard.png` |

---

## Testing and Validation

The project includes the following verified validation and testing mechanisms in the codebase:

- **API Health & DB Connectivity:** `GET /api/health` executes `SELECT DATABASE() AS db_name, VERSION() AS mysql_version` to confirm live database access.
- **Duplicate Seat Booking Prevention:** Enforced by `UNIQUE (show_id, seat_number)` (`uq_bookings_show_seat`) in MySQL/TiDB; duplicates return `409 Conflict`. Demonstrated in `database/queries.sql` (Query #12).
- **Show Capacity Guard:** `POST /api/bookings` checks `booked_seats >= total_seats` and returns `409 Conflict` when a show is sold out.
- **Booking Cancellation & Seat Restoration:** `DELETE /api/bookings/:id` removes the booking row, immediately freeing the seat for `GET /api/shows/:id/availability`.
- **Foreign Key Delete Protection:** Deleting a movie with shows, or a show/customer with bookings, returns `409 Conflict` via `ER_ROW_IS_REFERENCED_2`.
- **Input Validation:** Strict checks for required fields, valid email format, positive integers/decimals, and calendar dates in `backend/helpers.js`.

---

## Future Improvements

Possible enhancements not yet implemented:
- User authentication and role-based access control (JWT / session-based login for customers and admins).
- Real payment gateway integration (currently checkout uses a demo flow).
- Automated unit and integration test suite (e.g., Jest + Supertest).
- Database transaction locking around multi-seat bookings.
- Email/SMS ticket confirmation with QR codes.

---

## Author and Project Information

- **Author / Student Name:** Vinayak
- **USN:** `[Add USN]`
- **Department:** `[Add Department]`
- **College:** `[Add College Name]`
- **Academic Year:** `[Add Academic Year]`
- **Repository:** [github.com/vinayak7-hub/TicketFlix](https://github.com/vinayak7-hub/TicketFlix)
