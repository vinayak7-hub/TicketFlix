-- ============================================================================
-- TicketFlix: Sample Demonstration Data
-- ============================================================================
-- Populates:
--   - 10 MOVIES (diverse genres & languages; poster_url kept NULL)
--   - 18 SHOWS  (across screens, dates in Dec 2026, varied prices & capacities)
--   - 12 CUSTOMERS
--   - 22 BOOKINGS (valid references, unique seats per show, within capacity)
-- Note: Movie 9 has 1 show with 0 bookings and Movie 10 has 0 shows so
--       unbooked-movie and LEFT JOIN queries return meaningful results.
-- ============================================================================

USE ticketflix;

-- ----------------------------------------------------------------------------
-- 1. MOVIES (10 records)
-- ----------------------------------------------------------------------------
INSERT INTO MOVIES (movie_id, title, genre, duration_minutes, language, release_date, description, poster_url) VALUES
(1, 'Interstellar Horizons', 'Sci-Fi', 164, 'English', '2026-11-06', 'A deep-space research crew crosses an unstable wormhole to locate a habitable exoplanet before Earths biosphere collapses.', NULL),
(2, 'Vikramaditya: The Last Watch', 'Action', 152, 'Hindi', '2026-11-20', 'A retired intelligence officer is pulled back into service when a classified maritime satellite is hijacked over the Indian Ocean.', NULL),
(3, 'Kaguya and the Paper Lantern', 'Animation', 118, 'Japanese', '2026-10-16', 'In a quiet mountain town, a young calligrapher discovers that lanterns painted with her late grandfathers ink come alive at dusk.', NULL),
(4, 'Midnight at Central Station', 'Thriller', 131, 'English', '2026-12-04', 'An overnight rail dispatcher intercepts a coded broadcast that links three delayed express trains to a citywide heist.', NULL),
(5, 'Monsoon Rhapsody', 'Romance', 138, 'Tamil', '2026-11-13', 'Two classical musicians from rival conservatories reconnect during Chennais December music season while restoring an old auditorium.', NULL),
(6, 'The Seoul Alibi', 'Mystery', 126, 'Korean', '2026-10-30', 'A forensic acoustic analyst uncovers an edited emergency call that upends a high-profile corporate trial.', NULL),
(7, 'Three Tickets to Goa', 'Comedy', 122, 'Hindi', '2026-12-11', 'Three college friends trying to return a misplaced vintage camera stumble into a chaotic coastal wedding.', NULL),
(8, 'Echoes of the Andes', 'Drama', 140, 'Spanish', '2026-09-25', 'A rural schoolteacher fights to keep a mountain railway station open so her students can reach the regional library.', NULL),
(9, 'Neon Drift 2099', 'Sci-Fi', 135, 'English', '2026-12-15', 'An underground courier races autonomous drones through rain-soaked skyways to deliver an unencrypted medical cure.', NULL),
(10, 'Winter Violin', 'Drama', 115, 'English', '2026-12-18', 'An aging luthier prepares one final concert instrument for a prodigy who has lost her hearing.', NULL);

-- ----------------------------------------------------------------------------
-- 2. SHOWS (18 records across Movies 1-9)
-- Seat grid convention used in bookings: Rows A..E, Seats 1..10 (up to 50+)
-- ----------------------------------------------------------------------------
INSERT INTO SHOWS (show_id, movie_id, screen_name, show_datetime, ticket_price, total_seats) VALUES
(1,  1, 'IMAX 1',       '2026-12-16 14:00:00', 450.00, 120),
(2,  1, 'IMAX 1',       '2026-12-16 19:30:00', 550.00, 120),
(3,  1, 'Dolby Atmos',  '2026-12-17 18:00:00', 480.00, 100),
(4,  2, 'Screen 1',     '2026-12-16 15:30:00', 280.00, 90),
(5,  2, 'Dolby Atmos',  '2026-12-16 21:00:00', 360.00, 100),
(6,  2, 'Screen 1',     '2026-12-17 16:00:00', 280.00, 90),
(7,  3, 'Screen 3',     '2026-12-16 13:15:00', 240.00, 60),
(8,  3, 'Screen 3',     '2026-12-17 15:00:00', 240.00, 60),
(9,  4, 'Screen 2',     '2026-12-16 18:45:00', 320.00, 80),
(10, 4, 'Gold Class',   '2026-12-17 21:30:00', 600.00, 40),
(11, 5, 'Screen 4',     '2026-12-16 17:00:00', 250.00, 70),
(12, 5, 'Screen 4',     '2026-12-18 19:00:00', 270.00, 70),
(13, 6, 'Screen 2',     '2026-12-17 14:30:00', 300.00, 80),
(14, 6, 'Screen 2',     '2026-12-18 20:15:00', 340.00, 80),
(15, 7, 'Screen 1',     '2026-12-17 19:15:00', 260.00, 90),
(16, 7, 'Gold Class',   '2026-12-18 18:30:00', 520.00, 40),
(17, 8, 'Screen 4',     '2026-12-18 15:45:00', 220.00, 70),
(18, 9, 'Screen 3',     '2026-12-19 20:00:00', 310.00, 60);

-- ----------------------------------------------------------------------------
-- 3. CUSTOMERS (12 records)
-- ----------------------------------------------------------------------------
INSERT INTO CUSTOMERS (customer_id, customer_name, email, phone) VALUES
(1,  'Aarav Sharma',      'aarav.sharma@example.com',      '9876543210'),
(2,  'Priya Nair',        'priya.nair@example.com',        '9823456781'),
(3,  'Rohan Deshmukh',    'rohan.deshmukh@example.com',    '9811223344'),
(4,  'Ananya Iyer',       'ananya.iyer@example.com',       '9900112233'),
(5,  'Kabir Malhotra',    'kabir.malhotra@example.com',    '9765432109'),
(6,  'Sneha Kulkarni',    'sneha.kulkarni@example.com',    '9845012345'),
(7,  'Vikram Rathore',    'vikram.rathore@example.com',    '9988776655'),
(8,  'Meera Krishnan',    'meera.krishnan@example.com',    '9890123456'),
(9,  'Aditya Verma',      'aditya.verma@example.com',      '9711223344'),
(10, 'Nisha Chatterjee',  'nisha.chatterjee@example.com',  '9830011223'),
(11, 'Siddharth Joshi',   'siddharth.joshi@example.com',   '9922334455'),
(12, 'Divya Menon',       'divya.menon@example.com',       '9847098765');

-- ----------------------------------------------------------------------------
-- 4. BOOKINGS (22 records)
-- Each booking is a single seat; all seats are unique per show_id and <= 40
-- (minimum show total_seats is 40). Customer 12 intentionally has 0 bookings
-- to support LEFT JOIN demonstrations.
-- ----------------------------------------------------------------------------
INSERT INTO BOOKINGS (booking_id, customer_id, show_id, seat_number, booking_datetime) VALUES
(1,  1,  1,  'A1',  '2026-12-14 10:15:00'),
(2,  1,  1,  'A2',  '2026-12-14 10:15:00'),
(3,  2,  2,  'B4',  '2026-12-14 12:30:00'),
(4,  3,  2,  'B5',  '2026-12-14 14:10:00'),
(5,  4,  3,  'C1',  '2026-12-14 16:45:00'),
(6,  5,  4,  'A5',  '2026-12-14 18:05:00'),
(7,  5,  4,  'A6',  '2026-12-14 18:05:00'),
(8,  6,  5,  'D3',  '2026-12-15 09:20:00'),
(9,  7,  5,  'D4',  '2026-12-15 11:00:00'),
(10, 2,  7,  'A3',  '2026-12-15 11:40:00'),
(11, 8,  7,  'A4',  '2026-12-15 13:15:00'),
(12, 9,  9,  'B1',  '2026-12-15 14:50:00'),
(13, 1,  10, 'A1',  '2026-12-15 15:25:00'),
(14, 10, 10, 'A2',  '2026-12-15 16:00:00'),
(15, 4,  11, 'C6',  '2026-12-15 17:10:00'),
(16, 11, 12, 'B8',  '2026-12-15 18:30:00'),
(17, 3,  13, 'A9',  '2026-12-15 19:45:00'),
(18, 6,  14, 'C4',  '2026-12-15 20:15:00'),
(19, 7,  15, 'B2',  '2026-12-15 21:00:00'),
(20, 8,  15, 'B3',  '2026-12-15 21:05:00'),
(21, 9,  16, 'A4',  '2026-12-15 22:10:00'),
(22, 10, 17, 'C2',  '2026-12-15 22:45:00');
