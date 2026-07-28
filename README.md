# 🍳 Flamer & Chef

A modern, responsive full-stack web application designed for discovering, sharing, and cooking delicious local and international recipes. Includes a smart ingredient search, interactive cooking mode, and an admin dashboard.

---

## 📁 Workspace Architecture

```
flamer-chef/
├── docs/                        # 📄 Project Documentation & Media Assets
│   ├── SUPABASE_SETUP.md        # Database setup and configuration guide
│   └── screenshots/             # Application previews and screenshots
├── server/                      # ⚙️ Backend Service (Node.js & Express)
│   ├── prisma/                  # Database schema & migrations
│   ├── src/                     # Express controllers, routes & middleware
│   ├── uploads/                 # Uploaded media assets
│   └── package.json             # Backend dependencies
├── src/                         # 🎨 Frontend Web Application (React + Vite)
│   ├── components/              # Shared UI components (Navbar, Footer, etc.)
│   ├── context/                 # React Contexts (AuthContext, RecipesContext)
│   ├── data/                    # Static recipe datasets & site links
│   ├── hooks/                   # Custom React hooks
│   ├── pages/                   # Application pages (Landing, Home, Search, CookingMode, Admin)
│   ├── utils/                   # Helper functions & utilities
│   ├── App.jsx                  # Main routing & application wrapper
│   └── main.jsx                 # React DOM entry point
├── scripts/                     # 🛠️ Utility & database seeding scripts
├── public/                      # Static assets served directly
├── index.html                   # Main HTML template
└── package.json                 # Frontend dependencies & scripts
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

### 1. Frontend Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### 2. Backend Setup
```bash
# Navigate to backend directory
cd server

# Install dependencies
npm install

# Start backend server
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
