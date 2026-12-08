# FoodieHub — Community Recipe Sharing Platform & Smart Kitchen

FoodieHub is an editorial full-stack community recipe sharing platform built with **React + Vite**, **Node.js + Express**, and **SQLite**. Home cooks can discover seasonal dishes, search and filter by ingredients or cuisine, publish and edit their own recipes, save personal favorites, and match meals directly from ingredients already sitting in their kitchen.

---

## Design Direction

- **Background**: Warm Ivory (`#FAF7F0`)
- **Primary Accent**: Terracotta (`#D96C45`)
- **Secondary Accent**: Olive Green (`#657153`)
- **Typography & Ink**: Dark Charcoal (`#252525`) with `Playfair Display` headings and `Plus Jakarta Sans` UI copy

---

## Main Features

- **Editorial Home & Spotlight**: Featured recipe spotlight, quick ingredient/dish search, and trending community feed.
- **Explore Recipes**: Live search across recipe titles and ingredients combined with category, cuisine, difficulty, cooking-time filters, sorting, and pagination.
- **Recipe Details & Cooking Mode**: Serving-size scaler (`-` / `+`), interactive ingredient prep checklist with progress bar, clickable step-by-step instructions, print-ready layout, likes, favorites, and owner edit/delete controls.
- **Create & Edit Recipes**: Authenticated multi-ingredient & multi-step recipe editor with preset or custom dish photography and client/server validation.
- **What's in My Kitchen?**: Categorized pantry selector + custom ingredient input powered by `POST /api/recipes/match`, ranking recipes by highest match percentage with available vs. missing ingredient breakdowns.
- **Authentication & Personal Cookbook**: JWT-based registration, login, logout, session verification (`/api/auth/me`), protected routes (`/create`, `/recipes/:id/edit`, `/favorites`), and SQLite-backed Saved & Liked collections.
- **Responsive Experience**: Sticky desktop navigation, tablet drawer (`<= 960px`), mobile bottom navigation bar (`<= 768px`), editorial loading skeletons, empty states, and toast notifications.

---

## Tech Stack

- **Frontend**: React 18, Vite 5, React Router DOM, CSS3, Lucide React
- **Backend**: Node.js (>= 22.5, tested on v24), Express.js, Helmet, CORS, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Database**: Built-in SQLite (`node:sqlite` / `DatabaseSync`) with WAL mode, foreign keys, versioned migrations, and idempotent seeding
- **Testing**: Node.js built-in test runner (`node --test`) for backend API/DB tests and frontend service/E2E tests

---

## Folder Structure

```text
FoodieHub/
├── client/                     # React + Vite frontend
│   ├── public/
│   │   ├── images/             # Optimized food photography
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/         # layout/, recipes/, kitchen/, common/
│   │   ├── context/            # AuthContext, RecipeContext, ToastContext
│   │   ├── hooks/              # useRecipes
│   │   ├── pages/              # Home, Explore, RecipeDetails, CreateRecipe, MyKitchen, Favorites, Login, Register, NotFound
│   │   ├── services/           # apiClient, authService, recipeService
│   │   ├── utils/              # formatTime, ingredientUtils
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── tests/                  # Frontend & E2E service tests
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                     # Node.js + Express backend
│   ├── database/
│   │   ├── migrations/         # Versioned SQLite migrations
│   │   ├── initDb.js
│   │   ├── migrateDb.js
│   │   ├── seedDb.js
│   │   ├── migrator.js
│   │   ├── schema.sql
│   │   └── seed.sql
│   ├── src/
│   │   ├── config/             # env.js, database.js
│   │   ├── controllers/        # authController, recipeController, userController
│   │   ├── middleware/         # authMiddleware, validateAuth, validateRecipe, errorHandler
│   │   ├── models/             # userModel, recipeModel, favoriteLikeModel
│   │   ├── routes/             # authRoutes, recipeRoutes, userRoutes
│   │   ├── services/           # kitchenService
│   │   ├── utils/              # apiResponse, ingredientMatcher
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                  # Backend API, Auth & SQLite tests
│   ├── .env.example
│   └── package.json
├── screenshots/                # Place application screenshots here
├── .gitignore
├── package.json
└── README.md
```

---

## Environment Configuration

Copy the example environment files before running locally (never commit `.env` files):

### Frontend (`client/.env`)
```env
# Use /api when proxying through Vite (client/vite.config.js),
# or set your deployed backend API URL in production (e.g. https://api.example.com/api)
VITE_API_BASE_URL=/api
```

### Backend (`server/.env`)
```env
PORT=5000
NODE_ENV=development
DB_PATH=./database/foodiehub.sqlite
JWT_SECRET=replace_with_a_strong_32_plus_character_random_secret
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

---

## Setup & Local Development

### 1. Install Dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### 2. Initialize & Seed SQLite Database
```bash
# Run migrations and seed sample recipes (development only, safe to re-run)
npm --prefix server run db:init

# Optional standalone commands:
npm --prefix server run db:migrate
npm --prefix server run db:seed
```

### 3. Run Backend & Frontend
Run both backend and frontend together from the project root:

```bash
npm run dev
```

Or run them in two separate terminals:

```bash
# Terminal 1 — Express + SQLite API (http://localhost:5000)
npm run dev:server

# Terminal 2 — React + Vite App (http://localhost:5173)
npm run dev:client
```

### 4. Run Tests & Production Build
```bash
# Backend API, Auth, Security & SQLite tests
npm --prefix server test

# Frontend unit, error-handling & E2E journey tests (requires backend on port 5000 for live E2E case)
npm --prefix client test

# Production frontend bundle (outputs to client/dist/)
npm run build:client
```

---

## Database Schema Overview

- **`Users`**: `id`, `name`, `email` (`UNIQUE`), `password` (bcrypt hash), `profile_image`, `created_at`
- **`Recipes`**: `id`, `user_id` (FK -> `Users`), `title`, `description`, `image`, `cuisine`, `category`, `cooking_time`, `difficulty`, `servings`, `instructions`, `created_at`, `updated_at`
- **`Ingredients`**: `id`, `recipe_id` (FK -> `Recipes` `ON DELETE CASCADE`), `ingredient_name`, `quantity`
- **`Favorites`**: `id`, `user_id`, `recipe_id`, `created_at`, `UNIQUE(user_id, recipe_id)`
- **`Likes`**: `id`, `user_id`, `recipe_id`, `created_at`, `UNIQUE(user_id, recipe_id)`
- **`SchemaMigrations`**: `id`, `name` (`UNIQUE`), `applied_at`

---

## REST API Documentation

All responses return `{ "success": true|false, "message": "...", "data": ... }`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check & environment status |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Fetch current user profile & counts |
| `GET` | `/api/recipes` | Optional JWT | Paginated list with `search`, `cuisine`, `category`, `difficulty`, `maxCookingTime`, `sort`, `page`, `limit` |
| `GET` | `/api/recipes/:id` | Optional JWT | Fetch single recipe with ingredients & author |
| `POST` | `/api/recipes` | Bearer JWT | Create recipe + ingredients atomically |
| `PUT` | `/api/recipes/:id` | Bearer JWT (Owner) | Update owned recipe + ingredients |
| `DELETE` | `/api/recipes/:id` | Bearer JWT (Owner) | Delete owned recipe (cascades ingredients/likes/favorites) |
| `POST` | `/api/recipes/match` | Optional JWT | Match `{ "ingredients": [...] }` sorted by highest match % |
| `POST` | `/api/recipes/:id/favorite` | Bearer JWT | Add recipe to user's favorites |
| `DELETE` | `/api/recipes/:id/favorite` | Bearer JWT | Remove recipe from user's favorites |
| `GET` | `/api/users/favorites` | Bearer JWT | Fetch all favorited recipes for current user |
| `POST` | `/api/recipes/:id/like` | Bearer JWT | Like a recipe |
| `DELETE` | `/api/recipes/:id/like` | Bearer JWT | Remove like from a recipe |

---

## Screenshots

Store UI screenshots of FoodieHub (Home, Explore, Recipe Details, My Kitchen, Create Recipe, Mobile view) inside the `screenshots/` directory and embed them here before publishing:

```markdown
![FoodieHub Home](./screenshots/home.png)
![FoodieHub My Kitchen](./screenshots/my-kitchen.png)
```

---

## Deployment Guide

> **Important Database Persistence Requirement:** SQLite stores all data in a local `.sqlite` file. Ephemeral container filesystems (like free serverless functions or containers without attached disks) wipe local files on every restart or redeploy. Always mount a **persistent disk/volume** for `DB_PATH` in production.

### Recommended Hosting Stack
1. **Backend + SQLite (Render Web Service with Persistent Disk, Railway Volume, or Fly.io Volume)**:
   - Node runtime: **Node.js 22.5+** (or Node 24 LTS).
   - Attach a persistent disk mounted at e.g. `/var/data`.
   - Set environment variables:
     - `NODE_ENV=production`
     - `PORT=5000` (or platform-assigned port)
     - `DB_PATH=/var/data/foodiehub.sqlite`
     - `JWT_SECRET=<your-strong-32+-char-random-secret>`
     - `CORS_ORIGIN=https://your-frontend-domain.vercel.app`
   - Build command: `npm --prefix server install`
   - Start command: `npm --prefix server start` (migrations run automatically on startup; existing persistent data is preserved).
2. **Frontend (Vercel, Netlify, or Cloudflare Pages)**:
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment variable: `VITE_API_BASE_URL=https://your-backend-domain.onrender.com/api`
   - Add SPA rewrite rule (`/* -> /index.html`, status `200`) so direct links like `/explore` and `/recipes/2` resolve cleanly.

---

## Future Improvements

- Image file upload support via object storage (e.g., Cloudflare R2 / S3) in addition to image URLs
- User profile editing & public chef profile pages
- Recipe ratings & community comments
- Full-text search indexing with SQLite `FTS5`
- Automated Playwright browser visual regression tests in CI
#   F o o d i e H u b  
 #   F o o d i e H u b  
 