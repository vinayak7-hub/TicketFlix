-- ============================================================================
-- TicketFlix: Demonstration & Analytical SQL Queries
-- ============================================================================
-- Uses strictly the 4 normalized tables: MOVIES, SHOWS, CUSTOMERS, BOOKINGS.
-- Safe to run end-to-end as a script without corrupting seed data.
-- ============================================================================

USE ticketflix;

-- ----------------------------------------------------------------------------
-- 1. Basic SELECT with WHERE and ORDER BY
-- Purpose: Find all shows priced at or above 300.00, sorted chronologically
--          and then by highest ticket price first.
-- ----------------------------------------------------------------------------
SELECT
    show_id,
    movie_id,
    screen_name,
    show_datetime,
    ticket_price,
    total_seats
FROM SHOWS
WHERE ticket_price >= 300.00
ORDER BY show_datetime ASC, ticket_price DESC;

-- ----------------------------------------------------------------------------
-- 2. INSERT, UPDATE, and DELETE examples
-- Purpose: Demonstrate creating a new customer, updating their phone number,
--          and deleting that temporary test record afterward so seed data
--          remains clean.
-- ----------------------------------------------------------------------------
INSERT INTO CUSTOMERS (customer_name, email, phone)
VALUES ('Karan Mehta', 'karan.mehta.demo@example.com', '9800011122');

UPDATE CUSTOMERS
SET phone = '9800099988'
WHERE email = 'karan.mehta.demo@example.com';

DELETE FROM CUSTOMERS
WHERE email = 'karan.mehta.demo@example.com';

-- ----------------------------------------------------------------------------
-- 3. INNER JOIN across all four tables
-- Purpose: Display complete ticket details by combining booking, customer,
--          showtime, and movie information.
-- ----------------------------------------------------------------------------
SELECT
    b.booking_id,
    c.customer_name,
    c.email,
    m.title AS movie_title,
    s.screen_name,
    s.show_datetime,
    b.seat_number,
    s.ticket_price,
    b.booking_datetime
FROM BOOKINGS b
INNER JOIN CUSTOMERS c ON b.customer_id = c.customer_id
INNER JOIN SHOWS s     ON b.show_id = s.show_id
INNER JOIN MOVIES m    ON s.movie_id = m.movie_id
ORDER BY b.booking_id ASC;

-- ----------------------------------------------------------------------------
-- 4. LEFT JOIN
-- Purpose: List every customer along with their total bookings (including
--          customers who have not booked any tickets yet).
-- ----------------------------------------------------------------------------
SELECT
    c.customer_id,
    c.customer_name,
    c.email,
    COUNT(b.booking_id) AS total_bookings
FROM CUSTOMERS c
LEFT JOIN BOOKINGS b ON c.customer_id = b.customer_id
GROUP BY c.customer_id, c.customer_name, c.email
ORDER BY total_bookings DESC, c.customer_id ASC;

-- ----------------------------------------------------------------------------
-- 5. GROUP BY and HAVING
-- Purpose: Identify movies that have generated at least 2 bookings.
-- ----------------------------------------------------------------------------
SELECT
    m.movie_id,
    m.title,
    m.genre,
    COUNT(b.booking_id) AS confirmed_bookings
FROM MOVIES m
INNER JOIN SHOWS s    ON m.movie_id = s.movie_id
INNER JOIN BOOKINGS b ON s.show_id = b.show_id
GROUP BY m.movie_id, m.title, m.genre
HAVING COUNT(b.booking_id) >= 2
ORDER BY confirmed_bookings DESC, m.title ASC;

-- ----------------------------------------------------------------------------
-- 6. Aggregate functions: COUNT, SUM, AVG, MIN, and MAX
-- Purpose: Summarize overall ticket sales and show pricing metrics.
-- ----------------------------------------------------------------------------
SELECT
    COUNT(b.booking_id) AS total_tickets_sold,
    SUM(s.ticket_price) AS total_gross_revenue,
    ROUND(AVG(s.ticket_price), 2) AS avg_booked_ticket_price,
    MIN(s.ticket_price) AS min_booked_ticket_price,
    MAX(s.ticket_price) AS max_booked_ticket_price
FROM BOOKINGS b
INNER JOIN SHOWS s ON b.show_id = s.show_id;

-- ----------------------------------------------------------------------------
-- 7. Nested subquery
-- Purpose: Find customers who booked at least one show whose ticket price
--          is strictly above the overall average show ticket price.
-- ----------------------------------------------------------------------------
SELECT
    c.customer_id,
    c.customer_name,
    c.email
FROM CUSTOMERS c
WHERE c.customer_id IN (
    SELECT DISTINCT b.customer_id
    FROM BOOKINGS b
    INNER JOIN SHOWS s ON b.show_id = s.show_id
    WHERE s.ticket_price > (
        SELECT AVG(ticket_price)
        FROM SHOWS
    )
)
ORDER BY c.customer_name ASC;

-- ----------------------------------------------------------------------------
-- 8. Movies with no bookings
-- Purpose: Identify movies with zero ticket bookings (covers both movies
--          without scheduled shows and movies whose shows have 0 bookings).
-- ----------------------------------------------------------------------------
SELECT
    m.movie_id,
    m.title,
    m.genre,
    m.language,
    COUNT(DISTINCT s.show_id) AS scheduled_shows,
    COUNT(b.booking_id) AS total_bookings
FROM MOVIES m
LEFT JOIN SHOWS s    ON m.movie_id = s.movie_id
LEFT JOIN BOOKINGS b ON s.show_id = b.show_id
GROUP BY m.movie_id, m.title, m.genre, m.language
HAVING COUNT(b.booking_id) = 0
ORDER BY m.movie_id ASC;

-- ----------------------------------------------------------------------------
-- 9. Booking count per movie
-- Purpose: Report total bookings for every movie in the catalog.
-- ----------------------------------------------------------------------------
SELECT
    m.movie_id,
    m.title,
    m.language,
    COUNT(b.booking_id) AS booking_count
FROM MOVIES m
LEFT JOIN SHOWS s    ON m.movie_id = s.movie_id
LEFT JOIN BOOKINGS b ON s.show_id = b.show_id
GROUP BY m.movie_id, m.title, m.language
ORDER BY booking_count DESC, m.title ASC;

-- ----------------------------------------------------------------------------
-- 10. Revenue per movie and per show
-- Purpose: Compute ticket revenue per movie and per individual show.
-- Note: Uses CASE WHEN b.booking_id IS NOT NULL so unbooked shows contribute 0.
-- ----------------------------------------------------------------------------
-- 10a. Revenue per movie
SELECT
    m.movie_id,
    m.title,
    COUNT(b.booking_id) AS tickets_sold,
    COALESCE(SUM(CASE WHEN b.booking_id IS NOT NULL THEN s.ticket_price ELSE 0 END), 0.00) AS total_revenue
FROM MOVIES m
LEFT JOIN SHOWS s    ON m.movie_id = s.movie_id
LEFT JOIN BOOKINGS b ON s.show_id = b.show_id
GROUP BY m.movie_id, m.title
ORDER BY total_revenue DESC, m.title ASC;

-- 10b. Revenue per show
SELECT
    s.show_id,
    m.title AS movie_title,
    s.screen_name,
    s.show_datetime,
    s.ticket_price,
    COUNT(b.booking_id) AS tickets_sold,
    COALESCE(SUM(CASE WHEN b.booking_id IS NOT NULL THEN s.ticket_price ELSE 0 END), 0.00) AS show_revenue
FROM SHOWS s
INNER JOIN MOVIES m  ON s.movie_id = m.movie_id
LEFT JOIN BOOKINGS b ON s.show_id = b.show_id
GROUP BY s.show_id, m.title, s.screen_name, s.show_datetime, s.ticket_price
ORDER BY show_revenue DESC, s.show_datetime ASC;

-- ----------------------------------------------------------------------------
-- 11. Available seats for a particular show (e.g., show_id = 1)
-- Purpose: Calculate remaining seat capacity and inspect already-booked seats
--          for a specific show.
-- ----------------------------------------------------------------------------
-- 11a. Seat availability summary for show_id = 1
SELECT
    s.show_id,
    m.title AS movie_title,
    s.screen_name,
    s.show_datetime,
    s.total_seats,
    COUNT(b.booking_id) AS booked_seats,
    (s.total_seats - COUNT(b.booking_id)) AS available_seats
FROM SHOWS s
INNER JOIN MOVIES m  ON s.movie_id = m.movie_id
LEFT JOIN BOOKINGS b ON s.show_id = b.show_id
WHERE s.show_id = 1
GROUP BY s.show_id, m.title, s.screen_name, s.show_datetime, s.total_seats;

-- 11b. Already occupied seats for show_id = 1
SELECT
    seat_number,
    booking_datetime
FROM BOOKINGS
WHERE show_id = 1
ORDER BY seat_number ASC;

-- ----------------------------------------------------------------------------
-- 12. Duplicate seat booking prevention
-- Purpose: Demonstrate how the schema prevents double-booking a seat via
--          UNIQUE (show_id, seat_number) (uq_bookings_show_seat), plus an
--          application-level availability check before inserting.
-- ----------------------------------------------------------------------------
-- Step A: Pre-check whether seat 'A1' is already booked for show_id = 1
SELECT
    CASE
        WHEN EXISTS (
            SELECT 1
            FROM BOOKINGS
            WHERE show_id = 1 AND seat_number = 'A1'
        )
        THEN 'UNAVAILABLE - Seat already booked'
        ELSE 'AVAILABLE'
    END AS seat_status;

-- Step B: Attempting to insert a duplicate (show_id, seat_number) pair is
--         rejected at the database level by uq_bookings_show_seat:
--   INSERT INTO BOOKINGS (customer_id, show_id, seat_number)
--   VALUES (2, 1, 'A1');
--   -> Fails with: ERROR 1062 (23000): Duplicate entry '1-A1' for key 'BOOKINGS.uq_bookings_show_seat'
