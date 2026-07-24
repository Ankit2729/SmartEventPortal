# Smart Event Management Portal

A full-stack event management web application built with **Node.js/Express** (backend) and **vanilla HTML/CSS/JavaScript** (frontend). Features JWT authentication, event browsing, ticket booking, and an admin dashboard.

> **No database required** — all data is stored in-memory and pre-seeded with sample events + demo accounts.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# 3. Open in browser
# http://localhost:5000
```

For development with auto-reload:
```bash
npm run dev
```

---

## 🔑 Demo Accounts

| Role  | Email              | Password  |
|-------|--------------------|-----------|
| Admin | admin@events.com   | admin123  |
| User  | user@events.com    | user123   |

---

## ✨ Features

### 🔐 Authentication
- User registration and login with JWT tokens
- Passwords hashed with bcrypt
- Role-based access control (user / admin)

### 📅 Event Browsing
- Browse all upcoming events
- Search by keyword
- Filter by category, date, or venue
- Event detail modal with full info

### 🎫 Ticket Booking
- Book 1–10 tickets per event
- Real-time seat availability
- Overbooking prevention
- Booking confirmation with details

### 📋 My Bookings
- View all past and upcoming bookings
- Cancel bookings (restores seat count)
- Booking status tracking

### ⚙️ Admin Panel
- Dashboard with stats (events, bookings, revenue)
- Create, edit, and delete events
- View all bookings across all users

---

## 📁 Project Structure

```
SmartEventPortal/
├── backend/
│   ├── server.js              # Express server entry point
│   ├── data/
│   │   └── store.js           # In-memory data store with seeds
│   ├── middleware/
│   │   └── auth.js            # JWT auth & admin middleware
│   └── routes/
│       ├── authRoutes.js      # /api/auth routes
│       ├── eventRoutes.js     # /api/events routes
│       └── bookingRoutes.js   # /api/bookings routes
├── public/
│   ├── index.html             # Landing page
│   ├── login.html             # Login page
│   ├── register.html          # Registration page
│   ├── events.html            # Event browsing page
│   ├── my-bookings.html       # User bookings page
│   ├── admin.html             # Admin dashboard
│   ├── css/
│   │   └── style.css          # Design system
│   └── js/
│       ├── api.js             # Shared API helper & auth utils
│       ├── auth.js            # Login/register form handling
│       ├── events.js          # Events page logic
│       ├── bookings.js        # My Bookings page logic
│       └── admin.js           # Admin dashboard logic
├── package.json
├── .env
└── README.md
```

---

## 🔌 API Endpoints

### Auth (`/api/auth`)
| Method | Path         | Auth     | Description          |
|--------|-------------|----------|----------------------|
| POST   | `/register` | Public   | Register new user    |
| POST   | `/login`    | Public   | Login & get JWT      |
| GET    | `/profile`  | Protected| Get current user     |

### Events (`/api/events`)
| Method | Path       | Auth     | Description          |
|--------|-----------|----------|----------------------|
| GET    | `/`       | Public   | List/filter events   |
| GET    | `/:id`    | Public   | Get event details    |
| POST   | `/`       | Admin    | Create event         |
| PUT    | `/:id`    | Admin    | Update event         |
| DELETE | `/:id`    | Admin    | Delete event         |

### Bookings (`/api/bookings`)
| Method | Path           | Auth      | Description          |
|--------|---------------|-----------|----------------------|
| POST   | `/`           | Protected | Book tickets         |
| GET    | `/my`         | Protected | User's bookings      |
| PUT    | `/:id/cancel` | Protected | Cancel a booking     |
| GET    | `/`           | Admin     | All bookings         |

---

## 🛠 Tech Stack

- **Backend**: Node.js, Express
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Auth**: JWT (jsonwebtoken), bcryptjs
- **Storage**: In-memory (no database)
- **Design**: Dark glassmorphism, Inter font, responsive
