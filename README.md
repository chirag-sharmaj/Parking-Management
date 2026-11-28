# ProPark - Parking Management System

A lightweight, browser-based Parking Management System built with HTML, CSS, and Vanilla JavaScript. It lets an admin manage parking slots, track vehicle entry/exit times with live countdown timers, simulate WhatsApp timeout alerts, and view parking history.

## Features

- **Admin Authentication**: Protected login screen with fixed admin credentials (`admin` / `admin@123`), inline error feedback, and `Enter`-key form submission.
- **Live Dashboard**: Displays total, available, and occupied parking slots (12 slots by default).
- **Vehicle Entry**: Assigns the next available slot with vehicle number, WhatsApp phone number, parking duration (`1 Minute`, `30 Minutes`, `1 Hour`, `2 Hours`), and membership tier (`Standard` / `Premium`).
- **Real-Time Timers & Alerts**: Per-slot countdown timer updated every second; highlights expired slots and triggers a simulated WhatsApp timeout toast notification.
- **Vehicle History**: Logs checked-out vehicles with entry time, exit time, membership, and completion status.

## Default Login Credentials

- **Admin ID**: `admin`
- **Password**: `admin@123`

## Project Structure

- `main.html` — Application layout (login screen, dashboard, parking grid, history tab, toast notification)
- `style.css` — Styling for login card, navbar, stats cards, parking grid, history table, and toast alerts
- `script.js` — Authentication logic, slot state management, live timers, and UI rendering
- `README.md` — Project documentation

## Getting Started

1. Clone or download this repository.
2. Open `main.html` directly in any modern web browser.
3. Log in using the default credentials (`admin` / `admin@123`).
