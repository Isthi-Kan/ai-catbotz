# 🐱 AI CatBotz

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-000000?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge&logo=express&logoColor=61DAFB)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

> **AI CatBotz** is a full-stack, cross-platform AI assistant ecosystem. It combines an **Expo React Native mobile application**, a **Vite + React admin dashboard**, and a robust **Express.js + Prisma PostgreSQL backend**. Users can create custom AI agents, engage in multimodal AI conversations, manage personal/work tasks, and streamline daily productivity.

---

## 📑 Table of Contents

- [✨ Key Features](#-key-features)
- [🏗️ System Architecture](#️-system-architecture)
- [🛠️ Tech Stack](#️-tech-stack)
- [📁 Project Structure](#-project-structure)
- [🚀 Getting Started](#-getting-started)
  - [📋 Prerequisites](#-prerequisites)
  - [⚙️ Environment Variables](#️-environment-variables)
  - [📦 Installation & Setup](#-installation--setup)
- [🗄️ Database Management](#️-database-management)
- [📡 API Endpoints Overview](#-api-endpoints-overview)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

---

## ✨ Key Features

### 📱 Mobile App (React Native + Expo)
- **🤖 Custom AI Agents:** Create, configure, and chat with personalized AI agents tailored to specific tasks or personas.
- **💬 Multimodal Conversations:** Send text and image messages powered by Cloudinary media storage.
- **📋 Smart Task Manager:** Organise tasks by categories (*work*, *personal*, *important*, *study*) with custom reminders, repeat options, and status tracking.
- **🔒 Secure Authentication:** JWT-based user authentication, secure token storage via `expo-secure-store`.
- **🎨 Modern UI & UX:** Smooth animations with `react-native-reanimated`, Lucide iconography, and HAPTICS feedback.

### 🛡️ Admin Dashboard (React 19 + Vite + Tailwind CSS v4)
- **📊 Analytics & Monitoring:** Oversee platform activity, active users, total chats, tasks, and system status.
- **👥 User Management:** Search, view, suspend, or activate user accounts.
- **🤖 Agent Supervision:** Monitor public and custom user agents.
- **⚡ Fast & Responsive:** Built with React 19, Tailwind CSS v4, and Vite for hyper-fast builds.

### ⚙️ Backend Core (Express.js 5 + Prisma)
- **🐘 Serverless Postgres:** Powered by Prisma ORM connected to Neon serverless PostgreSQL.
- **🔐 Authorization Middleware:** Role-Based Access Control (RBAC) supporting `USER` and `ADMIN` roles.
- **🖼️ Media Pipeline:** Seamless handling of image uploads via Multer and Cloudinary integration.
- **📧 Notification Services:** Email updates and verification flows with Nodemailer.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Clients
        A[📱 Expo Mobile App]
        B[💻 Admin Dashboard]
    end

    subgraph Backend Services
        C[🚀 Express.js API Server]
        D[🔐 JWT & RBAC Auth Middleware]
    end

    subgraph Storage & Cloud
        E[(🐘 Neon PostgreSQL / Prisma ORM)]
        F[☁️ Cloudinary Image Storage]
        G[📧 SMTP / Nodemailer]
    end

    A -->|REST API Requests| C
    B -->|Admin API Requests| C
    C --> D
    C -->|Query / Mutate| E
    C -->|Upload Images| F
    C -->|Send Emails| G
```

---

## 🛠️ Tech Stack

### Backend
| Technology | Description |
| :--- | :--- |
| **Express 5** | Node.js web server framework |
| **TypeScript** | Strongly typed JavaScript runtime |
| **Prisma ORM** | Next-generation ORM for PostgreSQL |
| **Neon** | Serverless Postgres database host |
| **Cloudinary** | Cloud image and media management |
| **Bcrypt & JWT** | Secure password hashing and token auth |

### Mobile Client (`/frontend`)
| Technology | Description |
| :--- | :--- |
| **React Native** | Cross-platform mobile framework |
| **Expo SDK 54** | Managed Expo workflow & dev tools |
| **Expo Router v6** | File-based routing navigation |
| **Reanimated & Haptics** | Dynamic micro-interactions |
| **Lucide Icons** | Modern icon set for mobile UI |

### Admin Dashboard (`/adminDash`)
| Technology | Description |
| :--- | :--- |
| **React 19** | Modern UI rendering library |
| **Vite 8** | Next-gen frontend tooling |
| **Tailwind CSS v4** | Utility-first styling framework |
| **React Router v7** | Client-side routing |

---

## 📁 Project Structure

```directory
AI_CatBotz/
├── backend/                  # Express.js TypeScript Server
│   ├── config/               # DB, Cloudinary & App Configuration
│   ├── controllers/          # Request handlers (Auth, Chat, Agent, Task)
│   ├── middlewares/          # Authentication & error handling middlewares
│   ├── prisma/               # Schema definitions & migrations
│   │   └── schema.prisma     # Prisma Data Models (User, Chat, Agent, Task)
│   ├── routes/               # API endpoint route definitions
│   ├── utils/                # Helper utilities
│   ├── server.ts             # Server entry point
│   └── package.json
│
├── frontend/                 # React Native / Expo Mobile App
│   ├── app/                  # Expo Router file-based screens & tabs
│   ├── components/           # Reusable mobile UI components
│   ├── assets/               # Fonts, icons, and static images
│   ├── app.json              # Expo application configuration
│   └── package.json
│
└── adminDash/                # React + Vite Admin Dashboard
    ├── src/                  # Dashboard pages, components, & context
    ├── index.html            # Vite HTML entry point
    ├── vite.config.ts        # Vite configuration with Tailwind CSS v4
    └── package.json
```

---

## 🚀 Getting Started

### 📋 Prerequisites

Ensure you have the following installed on your development machine:
- **Node.js** (v18.x or higher)
- **npm** or **pnpm** / **yarn**
- **Expo Go App** (on iOS or Android for physical device testing)

---

### ⚙️ Environment Variables

#### Backend (`/backend/.env`)
Create a `.env` file in the `backend/` directory:

```env
PORT=5000
DATABASE_URL="postgresql://user:password@ep-example.neon.tech/catbotz?sslmode=require"
JWT_SECRET="your_super_secret_jwt_key"
CLOUDINARY_CLOUD_NAME="your_cloudinary_cloud_name"
CLOUDINARY_API_KEY="your_cloudinary_api_key"
CLOUDINARY_API_SECRET="your_cloudinary_api_secret"
EMAIL_USER="your_email@gmail.com"
EMAIL_PASS="your_email_app_password"
```

#### Frontend (`/frontend/.env`)
Create a `.env` file in the `frontend/` directory:

```env
EXPO_PUBLIC_API_URL="http://YOUR_LOCAL_IP:5000/api"
```

#### Admin Dashboard (`/adminDash/.env`)
Create a `.env` file in the `adminDash/` directory:

```env
VITE_API_URL="http://localhost:5000/api"
```

---

### 📦 Installation & Setup

#### 1. Backend Setup
```bash
cd backend
npm install
npx prisma generate
npm run server
```
> The API server will start on `http://localhost:5000`.

#### 2. Mobile App Setup
```bash
cd ../frontend
npm install
npm start
```
> Press `a` for Android Emulator, `i` for iOS Simulator, or scan the QR code with Expo Go.

#### 3. Admin Dashboard Setup
```bash
cd ../adminDash
npm install
npm run dev
```
> Access the admin panel at `http://localhost:5173`.

---

## 🗄️ Database Management

AI CatBotz uses **Prisma ORM** connected to PostgreSQL. Key data models defined in `prisma/schema.prisma`:

- **User**: User profiles, roles (`USER` / `ADMIN`), statuses (`ACTIVE` / `SUSPENDED`).
- **Chat & Message**: Chat history, role-based messages (`user` / `assistant`), and image uploads.
- **Agent**: Custom agent configurations (instructions, names, icons).
- **Task**: Categorized user task list with repeat and reminder options.

#### Common Prisma Commands:
```bash
# Push schema updates to database
npx prisma db push

# Generate Prisma Client
npx prisma generate

# Open interactive Database GUI
npx prisma studio
```

---

## 📡 API Endpoints Overview

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register new user account | ❌ |
| `POST` | `/api/auth/login` | Login user & return JWT token | ❌ |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | ✅ |
| `GET` | `/api/chats` | Get user chats | ✅ |
| `POST` | `/api/chats` | Create a new chat session | ✅ |
| `POST` | `/api/chats/:id/messages` | Send message in chat | ✅ |
| `GET` | `/api/agents` | List user custom agents | ✅ |
| `POST` | `/api/agents` | Create a new custom agent | ✅ |
| `GET` | `/api/tasks` | Get user task list | ✅ |
| `POST` | `/api/tasks` | Create a new task | ✅ |

---

## 🤝 Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the **ISC License**. See `LICENSE` for more information.

---

<p align="center">
  Made with ❤️ for AI & Productivity Enthusiasts
</p>
