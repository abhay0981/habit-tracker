# Habit Tracker — Full Stack Application

A fully functional Habit Tracker built with **React (Vite) + Node.js + Express + PostgreSQL**.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Bootstrap 5, Axios, React Router DOM |
| Backend | Node.js, Express.js |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Database | PostgreSQL (via `pg` package) |

---

## Implemented Features

- **Authentication** – Register, Login, Logout with JWT
- **Habit Management** – Create, Edit, Delete, Archive, Restore habits
- **Completion Tracking** – Mark/unmark daily completions with duplicate prevention
- **Calendar View** – Monthly calendar per habit, navigate between months
- **Dashboard** – Live stats: active habits, weekly completions, overall completion rate
- **Protected Routes** – Users can only access their own data

---

## Folder Structure

```
habit-tracker/
├── database.sql              ← Run this in pgAdmin to create tables
├── backend/
│   ├── server.js             ← Express entry point
│   ├── .env.example          ← Copy to .env and fill in values
│   ├── package.json
│   └── src/
│       ├── config/
│       │   └── db.js         ← PostgreSQL connection pool
│       ├── middleware/
│       │   └── authMiddleware.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── habitRoutes.js
│       │   └── dashboardRoutes.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── habitController.js
│       │   ├── completionController.js
│       │   └── dashboardController.js
│       └── tests/
│           └── api.test.js
└── frontend/
    ├── index.html
    └── src/
        ├── App.jsx           ← All routes defined here
        ├── main.jsx          ← App entry point
        ├── index.css         ← Global styles
        ├── context/
        │   └── AuthContext.jsx
        ├── services/
        │   ├── api.js        ← Axios instance
        │   ├── authService.js
        │   ├── habitService.js
        │   ├── completionService.js
        │   └── dashboardService.js
        ├── components/
        │   ├── Layout.jsx
        │   ├── Sidebar.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── Alert.jsx
        │   └── LoadingSpinner.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── DashboardPage.jsx
            ├── HabitsPage.jsx
            ├── AddHabitPage.jsx
            ├── EditHabitPage.jsx
            ├── ArchivedHabitsPage.jsx
            └── HabitHistoryPage.jsx
```

---

## PostgreSQL Database Setup

### Step 1 — Install PostgreSQL
Download and install from https://www.postgresql.org/download/

### Step 2 — Create the Database in pgAdmin

1. Open **pgAdmin**
2. In the left panel, right-click on **Databases** → **Create** → **Database**
3. Set the name to: `habit_tracker`
4. Click **Save**

### Step 3 — Run the SQL File

1. Click on the `habit_tracker` database to select it
2. Click the **Query Tool** button (looks like a small database icon with a play button)
3. Click **Open File** (the folder icon in the toolbar), navigate to `database.sql`, and open it
4. Click the **▶ Execute** button (or press F5)
5. You should see: `CREATE TABLE` messages — this means it worked!

### Verify

Run this in the Query Tool:
```sql
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
```
You should see: `users`, `habits`, `habit_completions`

---

## Environment Variable Configuration

1. Copy `.env.example` to `.env` in the backend folder:
   ```
   copy backend\.env.example backend\.env
   ```
2. Open `backend\.env` and fill in your values:
   ```
   PORT=5000
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=habit_tracker
   DB_USER=postgres
   DB_PASSWORD=your_actual_postgres_password
   JWT_SECRET=choose_any_long_random_string
   ```

> ⚠️ Never commit `.env` to GitHub. It is already in `.gitignore`.

---

## Backend Installation and Startup

```bash
cd backend
npm install
npm run dev
```

The backend runs at **http://localhost:5000**

Expected output:
```
🚀 Server is running on http://localhost:5000
✅ Connected to PostgreSQL database successfully!
```

---

## Frontend Installation and Startup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at **http://localhost:5173**

---

## API Endpoint Documentation

### Authentication
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Log in and receive a token | No |
| GET | `/api/auth/me` | Get current user info | Yes |

### Habits
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/habits` | Get all active habits |
| GET | `/api/habits/archived` | Get all archived habits |
| GET | `/api/habits/:id` | Get a single habit |
| POST | `/api/habits` | Create a new habit |
| PUT | `/api/habits/:id` | Update a habit |
| DELETE | `/api/habits/:id` | Delete a habit permanently |
| PATCH | `/api/habits/:id/archive` | Archive a habit |
| PATCH | `/api/habits/:id/restore` | Restore an archived habit |

### Completions
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/habits/:id/completions` | Get completions (optional `?year=&month=`) |
| POST | `/api/habits/:id/completions` | Mark a habit complete for a date |
| DELETE | `/api/habits/:id/completions/:completionId` | Undo a completion |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Get stats + today's habit list |

---

## Testing Instructions

Make sure the backend is running (`npm run dev`) and the database is set up, then:

```bash
cd backend
node src/tests/api.test.js
```

Tests cover:
- User registration
- Duplicate email prevention
- User login
- Wrong password rejection
- Creating a habit
- Updating a habit
- Marking a habit complete
- Duplicate completion prevention
- User ownership protection (user cannot access another user's habit)
- Deleting a habit

---

## Assumptions and Known Limitations

1. **Daily frequency only** — The core implementation supports only "daily" habits. Weekly/monthly can be added later.
2. **Completion Rate calculation** — Only active habits are included. Archived habits are excluded from the rate calculation to reflect current user commitment.
3. **No email verification** — Users can register with any valid email format without verification.
4. **No password reset** — Forgot password flow is not implemented.
5. **UTC dates** — Dates are stored and compared in UTC. If you are in a timezone significantly different from UTC, there may be slight date boundary issues near midnight.
6. **No pagination** — All habits and completions are returned without pagination.

---

## GitHub Submission

```bash
# In the habit-tracker root folder
git init
git add .
git commit -m "Initial commit: Habit Tracker full-stack app"
git remote add origin https://github.com/yourusername/habit-tracker.git
git push -u origin main
```

Create a `.gitignore` file in the root with:
```
backend/.env
backend/node_modules/
frontend/node_modules/
```
