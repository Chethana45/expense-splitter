# 💸 SplitWise — MERN Expense Splitter

> A full-stack expense-splitting web application built with the MERN stack (MongoDB, Express, React, Node.js), inspired by Splitwise. Create groups, add shared expenses, and automatically calculate optimized settlement transactions.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [How the Splitting Logic Works](#-how-the-splitting-logic-works)
- [Screenshots Overview](#-screenshots-overview)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Features

- **JWT Authentication** — Secure register/login with hashed passwords (bcrypt)
- **Group Management** — Create groups and invite members by email
- **Expense Tracking** — Add expenses paid by any member
- **Equal Splitting** — Automatically splits costs among all group members
- **Smart Settlements** — Optimized debt resolution using a greedy algorithm (minimizes the number of transactions)
- **Protected Routes** — Only authenticated users can access the app
- **Responsive UI** — Clean, mobile-friendly design with no CSS framework dependency

---

## 🛠 Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18, React Router v6, Axios  |
| Backend    | Node.js, Express.js               |
| Database   | MongoDB, Mongoose ODM             |
| Auth       | JWT (jsonwebtoken), bcryptjs      |
| Dev Tools  | nodemon, dotenv                   |

---

## 📁 Project Structure

```
expense-splitter/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Register, login, getMe
│   │   ├── groupController.js    # Create/fetch groups
│   │   └── expenseController.js  # Add/fetch expenses
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT protection middleware
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Group.js              # Group schema
│   │   └── Expense.js            # Expense + splits schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── groupRoutes.js
│   │   └── expenseRoutes.js
│   ├── utils/
│   │   └── splitter.js           # Core splitting & settlement logic
│   ├── .env.example
│   ├── package.json
│   └── server.js                 # App entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── api/
    │   │   └── api.js            # Axios instance + all API calls
    │   ├── components/
    │   │   ├── AuthContext.js    # Global auth state (Context API)
    │   │   ├── Navbar.js         # Top navigation bar
    │   │   └── PrivateRoute.js   # Route guard component
    │   ├── pages/
    │   │   ├── Login.js          # Login page
    │   │   ├── Register.js       # Register page
    │   │   ├── Dashboard.js      # Groups list + create group
    │   │   └── GroupPage.js      # Group detail, expenses, settlements
    │   ├── App.js                # Router + route definitions
    │   ├── App.css               # Global styles
    │   └── index.js              # React DOM entry point
    ├── .env.example
    └── package.json
```

---

## ✅ Prerequisites

Make sure the following are installed on your system:

- **Node.js** v16 or higher — [Download](https://nodejs.org)
- **npm** v8 or higher (comes with Node.js)
- **MongoDB** — Either:
  - [MongoDB Community Server](https://www.mongodb.com/try/download/community) (local), OR
  - [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free cloud cluster)

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/expense-splitter.git
cd expense-splitter
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/expense-splitter
JWT_SECRET=your_super_secret_key_change_this
NODE_ENV=development
```

Start the backend server:

```bash
# Development (auto-restarts on file changes)
npm run dev

# Production
npm start
```

You should see:
```
MongoDB Connected: localhost
Server running on port 5000
```

### 3. Set Up the Frontend

Open a **new terminal** in the project root:

```bash
cd frontend
npm install
```

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the React development server:

```bash
npm start
```

The app will open automatically at **http://localhost:3000**

---

## 🔐 Environment Variables

### Backend (`backend/.env`)

| Variable     | Description                          | Example                                      |
|--------------|--------------------------------------|----------------------------------------------|
| `PORT`       | Port the Express server runs on      | `5000`                                       |
| `MONGO_URI`  | MongoDB connection string            | `mongodb://localhost:27017/expense-splitter` |
| `JWT_SECRET` | Secret key for signing JWT tokens    | `my_very_secret_key_123`                     |
| `NODE_ENV`   | Environment mode                     | `development` or `production`                |

### Frontend (`frontend/.env`)

| Variable              | Description               | Example                        |
|-----------------------|---------------------------|--------------------------------|
| `REACT_APP_API_URL`   | Base URL of the backend API | `http://localhost:5000/api`  |

> ⚠️ **Never commit your `.env` files to version control.** They are already in `.gitignore`.

---

## 📡 API Reference

All protected routes require the header:
```
Authorization: Bearer <your_jwt_token>
```

### Auth — `/api/auth`

| Method | Endpoint    | Auth | Body                              | Description          |
|--------|-------------|------|-----------------------------------|----------------------|
| POST   | `/register` | ❌   | `{ name, email, password }`       | Register a new user  |
| POST   | `/login`    | ❌   | `{ email, password }`             | Login, returns JWT   |
| GET    | `/me`       | ✅   | —                                 | Get current user     |

### Groups — `/api/groups`

| Method | Endpoint      | Auth | Body                                   | Description               |
|--------|---------------|------|----------------------------------------|---------------------------|
| POST   | `/create`     | ✅   | `{ name, memberEmails: [] }`           | Create a new group        |
| GET    | `/`           | ✅   | —                                      | Get all groups for user   |
| GET    | `/:id`        | ✅   | —                                      | Get one group by ID       |

### Expenses — `/api/expenses`

| Method | Endpoint       | Auth | Body                                      | Description                        |
|--------|----------------|------|-------------------------------------------|------------------------------------|
| POST   | `/add`         | ✅   | `{ groupId, description, amount }`        | Add expense (split equally)        |
| GET    | `/:groupId`    | ✅   | —                                         | Get expenses + settlement plan     |

---

## 🧮 How the Splitting Logic Works

The core logic lives in `backend/utils/splitter.js`.

### Step 1: Equal Split

When an expense is added, the amount is divided equally among all group members:

```
Expense: ₹900 paid by Alice in group [Alice, Bob, Carol]
Split per person = 900 / 3 = ₹300 each
```

### Step 2: Calculate Net Balances

Across all expenses, each user's net balance is computed:

```
Alice paid ₹900 → credit +₹900
Alice owes ₹300 (her share) → debit -₹300
Alice net = +₹600

Bob net  = -₹300  (owes his share)
Carol net = -₹300  (owes her share)
```

### Step 3: Optimize Settlements (Greedy Algorithm)

Instead of naïve pairwise settlements, the algorithm minimizes the total number of transactions:

```
Input:  Alice = +600, Bob = -300, Carol = -300
Output: Bob → Alice ₹300
        Carol → Alice ₹300
```

**More complex example:**
```
If A owes B ₹200, and B owes C ₹200
Naïve:  2 transactions
Optimized: A pays C ₹200 directly (1 transaction)
```

---

## 🖥 Screenshots Overview

| Page         | Description                                  |
|--------------|----------------------------------------------|
| **Login**    | Email/password login with gradient card UI   |
| **Register** | Create account form                          |
| **Dashboard**| List of all your groups, create group modal  |
| **Group**    | Members list, expenses tab, settlements tab  |

---

## 🔧 Troubleshooting

### `MongoDB connection error: connect ECONNREFUSED`
MongoDB is not running. Start it with:
```bash
# macOS/Linux
mongod --dbpath /data/db

# Windows
net start MongoDB
```
Or use MongoDB Atlas and paste the connection string into `MONGO_URI`.

---

### `CORS error in browser`
Ensure the backend is running on port 5000 and the frontend `.env` has:
```env
REACT_APP_API_URL=http://localhost:5000/api
```
Also confirm the backend `server.js` has `app.use(cors())` — it does by default.

---

### `Cannot find module '...'`
Run `npm install` inside both `backend/` and `frontend/` directories.

---

### JWT `invalid signature` or `jwt malformed`
Ensure `JWT_SECRET` in your `.env` hasn't changed since tokens were issued. Clear `localStorage` in the browser and log in again.

---

### Port already in use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

## 👨‍💻 Author

Built with ❤️ as a full-stack MERN learning project.

---

> **Quick Start Summary:**
> ```bash
> # Terminal 1 — Backend
> cd backend && npm install && cp .env.example .env && npm run dev
>
> # Terminal 2 — Frontend
> cd frontend && npm install && cp .env.example .env && npm start
> ```
