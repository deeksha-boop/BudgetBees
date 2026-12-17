# 🐝 BudgetBees

Gamified financial literacy app — earn BeeCoins, level up, and master money through interactive games and calculators.

---

## Project Structure

```
BudgetBees/
├── frontend/              # React + TanStack Start (Vite) frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components (Navbar, AppLayout, games, etc.)
│   │   ├── context/       # AuthContext — provides user/token/login/logout
│   │   ├── hooks/         # useAuth, useSyncProgress, use-salary, use-mobile
│   │   ├── lib/           # game.ts, sound.ts, utils.ts
│   │   ├── routes/        # TanStack Router file-based routes
│   │   └── services/      # api.js — axios instance + authAPI, progressAPI, etc.
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── .env               # VITE_API_URL=http://localhost:5000/api
│
├── backend/               # Node.js + Express + MongoDB backend
│   ├── server/
│   │   ├── config/db.js         # PostgreSQL and Prisma ORM
│   │   ├── models/              # User, Progress, Badge, GameSession
│   │   ├── controllers/         # auth, user, progress, badge, game
│   │   ├── routes/              # /api/auth, /api/user, /api/progress, /api/badges, /api/game
│   │   ├── middleware/          # JWT protect, error handler
│   │   ├── utils/               # xpEngine, badgeEngine, financialHealth, simulatorEngine
│   │   ├── app.js               # Express app (CORS, helmet, rate limiting, routes)
│   │   └── server.js            # Entry point
│   ├── package.json
│   └── .env               # MongoDB URI, JWT secret, etc.
│
├── README.md
└── .gitignore
```

---

## Prerequisites

- **Node.js** ≥ 18
- **MongoDB Atlas** cluster (free tier works fine)
  - Create one at https://cloud.mongodb.com

---

## 1. Backend Setup

### Install & configure

```bash
cd backend

# Install dependencies
npm install

# Edit .env and fill in your values
nano .env
```

**backend/.env** — fill these in:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/budgetbees?retryWrites=true&w=majority
JWT_SECRET=<run: openssl rand -hex 64>
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
```

### Run the backend

```bash
npm run dev
# Server starts at http://localhost:5000
```

Verify it's running:
```bash
curl http://localhost:5000/health
# → {"status":"ok"}
```

---

## 2. Frontend Setup

### Install & configure

```bash
cd frontend

# Install dependencies
npm install
```

**frontend/.env** is pre-configured:
```env
VITE_API_URL=http://localhost:5000/api
```

### Run the frontend

```bash
npm run dev
# App starts at http://localhost:5173
```

---

## 3. Running Both Together

Open two terminal tabs:

**Terminal 1 — Backend:**
```bash
cd backend && npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend && npm run dev
```

Then open http://localhost:5173 in your browser.

---

## 4. API Reference

All protected endpoints require: `Authorization: Bearer <token>`

### Auth
| Method | Path | Body | Returns |
|--------|------|------|---------|
| POST | `/api/auth/register` | `{ name, email, password }` | `{ token, user }` |
| POST | `/api/auth/login` | `{ email, password }` | `{ token, user }` |

### User
| Method | Path | Body | Returns |
|--------|------|------|---------|
| GET | `/api/user/profile` | — | `{ user }` |
| PUT | `/api/user/profile` | `{ name?, avatar?, salary? }` | `{ user }` |

### Progress
| Method | Path | Body | Returns |
|--------|------|------|---------|
| GET | `/api/progress` | — | `{ progress, levelInfo }` |
| PUT | `/api/progress` | `{ xpDelta?, coinsDelta?, reason?, salary?, totalExpenses?, calcName?, badgeContext?, snapshot? }` | `{ progress, levelInfo, leveledUp, newlyUnlocked }` |

### Badges
| Method | Path | Body | Returns |
|--------|------|------|---------|
| GET | `/api/badges` | — | `{ badges[], totalUnlocked }` |
| POST | `/api/badges/unlock` | `{ badgeId }` | `{ badge, xpAwarded, progress }` |

### Games
| Method | Path | Body | Returns |
|--------|------|------|---------|
| POST | `/api/game/survival/start` | — | `{ sessionId, scenario, state }` |
| POST | `/api/game/survival/choice` | `{ sessionId, choiceId }` | `{ outcome, state, nextScenario, completed, result }` |
| POST | `/api/game/life/start` | — | `{ sessionId, scenario, state }` |
| POST | `/api/game/life/choice` | `{ sessionId, choiceId }` | `{ outcome, state, nextScenario, completed, result }` |
| POST | `/api/game/invest/calculate` | `{ type, ...params }` | `{ result, newlyUnlocked }` |

Investment types: `sip` (monthly, ratePercent, years), `fd` (principal, ratePercent, years), `ppf` (annual, years), `stocks` (principal, ratePercent, years)

---

## 5. Features

- 🔐 JWT authentication (register / login / auto-logout on token expiry)
- 📊 Dashboard with financial health score and XP tracking
- 🎮 Survival Simulator game (3-round crisis scenarios)
- 🎯 Life Decision game (financial choice scenarios)
- 💰 Investment Calculator (SIP, FD, PPF, Stocks)
- 🏆 Badge system with XP gates and rarity tiers
- 🔥 Login streak tracking
- 📈 Monthly financial snapshots
- 🐝 BeeCoin economy with level-up system

---

## 6. Security

- Helmet security headers
- CORS whitelist via `CLIENT_ORIGIN`
- Rate limiting: 300 req/15 min globally, 20 req/15 min on auth
- bcrypt password hashing (cost factor 12)
- JWT with configurable expiry
- Input validation via express-validator
- Passwords never returned in API responses
