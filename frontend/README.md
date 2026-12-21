# TicketFlix Frontend (Phase 4, Step 1)

HTML, CSS, and Vanilla JavaScript frontend for **TicketFlix — Movie Ticket Booking Management System**.

## Files

- `index.html` — Editorial cinema homepage layout (navigation bar with live status pill, hero section, featured screening spotlight, movie browsing controls, status states, footer).
- `styles.css` — Deep black and dark-navy visual design system with electric-blue accents, responsive layout, poster placeholders, and reusable booking UI primitives (`showtime-chip`, `cinema-screen-arc`, `seat-cell`, `booking-summary-panel`).
- `app.js` — Fetches movies dynamically from `GET http://localhost:5000/api/movies`, populates the featured spotlight and catalog grid, and handles search, genre filtering, refresh, loading, error, and empty states.

## How to Run Locally

### 1. Start the Backend Server

In a terminal, ensure MySQL is running and start the Express backend (`http://localhost:5000`):

```powershell
cd E:\TicketFlix\backend
npm.cmd start
```

### 2. Serve the Frontend

Serve `E:\TicketFlix\frontend` with a local static server (recommended):

**Option A — Using Python (built-in):**

```powershell
cd E:\TicketFlix\frontend
python -m http.server 3000
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

**Option B — Using Node (`npx serve`):**

```powershell
npx serve E:\TicketFlix\frontend -l 3000
```

**Option C — VS Code Live Server:**

Open `E:\TicketFlix\frontend\index.html` with Live Server.
