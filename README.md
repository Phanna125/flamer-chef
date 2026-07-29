# 🍳 Flamer & Chef

A modern, responsive full-stack web application designed for discovering, sharing, and cooking delicious local and international recipes. Includes a smart ingredient search, interactive cooking mode, and an admin dashboard.

---

## 📁 Workspace Architecture

```
flamer-chef/
├── frontend/                    # 🎨 Frontend Web Application (React + Vite)
│   ├── src/                     # React components, context, hooks, pages
│   ├── public/                  # Static web assets
│   ├── index.html               # Main HTML template
│   ├── vite.config.js           # Vite configuration
│   └── package.json             # Frontend dependencies & scripts
│
├── backend/                     # ⚙️ Backend Service (Node.js + Express + Prisma)
│   ├── prisma/                  # Database schema & migrations
│   ├── src/                     # Express controllers, routes & middleware
│   ├── uploads/                 # Uploaded media assets
│   └── package.json             # Backend dependencies & scripts
│
├── docs/                        # 📄 Project Documentation & Media Assets
│   ├── SUPABASE_SETUP.md        # Database setup and configuration guide
│   └── screenshots/             # Application previews and screenshots
├── scripts/                     # 🛠️ Utility & database seeding scripts
├── supabase/                    # 🗄️ Supabase database assets & migrations
└── package.json                 # 🚀 Root workspace scripts (orchestrating frontend & backend)
```

---

## ✨ Features

- **Promotional Landing Page (`/`)**: Built with Framer Motion enter animations and an interactive Lottie animation.
- **Recipe Dashboard (`/home`)**: Browse popular recipes, filter by category, or find cooking inspiration.
- **Smart Ingredient Search (`/search`)**: Input ingredients available in your fridge to discover matching meals.
- **Interactive Cooking Mode (`/cooking/:id`)**: Step-by-step cooking interface with built-in timers.
- **Admin Dashboard (`/admin`)**: Manage recipe content, categories, and backend data.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### Quick Start (From Root)

```bash
# Install dependencies for both frontend and backend
npm run install:all

# Start frontend dev server
npm run dev:frontend

# Start backend dev server
npm run dev:backend
```

### Direct Folder Usage

#### 1. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

#### 2. Backend Setup
```bash
cd backend
npm install
npm run dev
```

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Framer Motion, `@lottiefiles/dotlottie-react`, Lucide React, React Router v7
- **Backend**: Node.js, Express, Prisma ORM, Supabase
- **Styling**: Vanilla CSS with custom CSS variables & modern design system

---

## 📄 Documentation

Check out the [`docs/`](./docs) directory for setup guides and architecture details:
- [Supabase Setup Guide](./docs/SUPABASE_SETUP.md)
