-- ============================================================================
-- TicketFlix: Movie Ticket Booking Management System
-- Phase 2, Step 1: MySQL 8.0 Database Schema
-- ============================================================================
-- Normalization:
--   1NF: All columns hold atomic values; each booking row represents 1 seat.
--   2NF: Single-column surrogate primary keys eliminate partial dependencies.
--   3NF: Non-key attributes depend solely on each table's primary key
--        (movie attributes live only in MOVIES; customer details only in CUSTOMERS).
-- ============================================================================

CREATE DATABASE IF NOT EXISTS ticketflix
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE ticketflix;

-- Drop tables in reverse foreign-key dependency order for clean re-execution
DROP TABLE IF EXISTS BOOKINGS;
DROP TABLE IF EXISTS SHOWS;
DROP TABLE IF EXISTS CUSTOMERS;
DROP TABLE IF EXISTS MOVIES;

-- ----------------------------------------------------------------------------
-- Table 1: MOVIES
-- Stores catalog details for movies shown in the theater.
-- ----------------------------------------------------------------------------
CREATE TABLE MOVIES (
    movie_id         INT          NOT NULL AUTO_INCREMENT,
    title            VARCHAR(100) NOT NULL,
    genre            VARCHAR(50)  NOT NULL,
    duration_minutes INT          NOT NULL,
    language         VARCHAR(40)  NOT NULL,
    release_date     DATE         NULL,
    description      TEXT         NULL,
    poster_url       VARCHAR(500) NULL,
    CONSTRAINT pk_movies PRIMARY KEY (movie_id),
    CONSTRAINT chk_movies_duration CHECK (duration_minutes > 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 2: SHOWS
-- Stores scheduled screenings of movies on specific screens and times.
-- ON DELETE RESTRICT prevents deleting a movie that still has scheduled shows.
-- ----------------------------------------------------------------------------
CREATE TABLE SHOWS (
    show_id       INT          NOT NULL AUTO_INCREMENT,
    movie_id      INT          NOT NULL,
    screen_name   VARCHAR(30)  NOT NULL,
    show_datetime DATETIME     NOT NULL,
    ticket_price  DECIMAL(8,2) NOT NULL,
    total_seats   INT          NOT NULL,
    CONSTRAINT pk_shows PRIMARY KEY (show_id),
    CONSTRAINT fk_shows_movie
        FOREIGN KEY (movie_id) REFERENCES MOVIES (movie_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT chk_shows_ticket_price CHECK (ticket_price > 0),
    CONSTRAINT chk_shows_total_seats  CHECK (total_seats > 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 3: CUSTOMERS
-- Stores registered customer contact details. Email must be unique.
-- ----------------------------------------------------------------------------
CREATE TABLE CUSTOMERS (
    customer_id   INT          NOT NULL AUTO_INCREMENT,
    customer_name VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL,
    phone         VARCHAR(15)  NOT NULL,
    CONSTRAINT pk_customers PRIMARY KEY (customer_id),
    CONSTRAINT uq_customers_email UNIQUE (email)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 4: BOOKINGS
-- Stores individual seat reservations (1 row = 1 seat for 1 show).
-- Composite UNIQUE (show_id, seat_number) prevents double-booking a seat.
-- ON DELETE RESTRICT preserves booking history by blocking show/customer deletes.
-- ----------------------------------------------------------------------------
CREATE TABLE BOOKINGS (
    booking_id       INT         NOT NULL AUTO_INCREMENT,
    customer_id      INT         NOT NULL,
    show_id          INT         NOT NULL,
    seat_number      VARCHAR(5)  NOT NULL,
    booking_datetime DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_bookings PRIMARY KEY (booking_id),
    CONSTRAINT fk_bookings_customer
        FOREIGN KEY (customer_id) REFERENCES CUSTOMERS (customer_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_bookings_show
        FOREIGN KEY (show_id) REFERENCES SHOWS (show_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT uq_bookings_show_seat UNIQUE (show_id, seat_number),
    CONSTRAINT chk_bookings_seat_not_empty CHECK (CHAR_LENGTH(TRIM(seat_number)) > 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
