# TripNest Frontend

React + Vite frontend for TripNest (JavaScript, plain CSS).

## Getting started

```bash
npm install
npm run dev
```

Runs the Vite dev server at http://localhost:5173/ (Node 18+ recommended).

## Routes

- `/` — Dashboard
- `/trips` — My Trips
- `/trips/:tripId` — Trip Details

## Structure

```text
src/
├── components/
│   ├── Sidebar.jsx
│   └── Header.jsx
├── pages/
│   ├── Dashboard.jsx
│   ├── MyTrips.jsx
│   └── TripDetails.jsx
├── styles/
│   └── global.css
├── App.jsx
└── main.jsx
```
