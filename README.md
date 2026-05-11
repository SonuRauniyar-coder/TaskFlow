# TaskFlow — Project Management Web App

A full-stack project management application with role-based access control (Admin/Member), built with the MERN stack.

![TaskFlow](https://img.shields.io/badge/TaskFlow-Project%20Manager-6C63FF?style=for-the-badge)

## 🚀 Features

- **Authentication** — JWT-based signup/login with secure password hashing
- **Role-Based Access Control** — Admin and Member roles with granular permissions
- **Project Management** — Create, update, delete projects with team collaboration
- **Task Tracking** — Create, assign, and track tasks with status and priority
- **Kanban Board** — Visual task board with To Do → In Progress → Done columns
- **Dashboard** — Real-time stats, status/priority breakdowns, overdue task alerts
- **Team Management** — Add/remove project members, assign tasks to team members
- **User Management** — Admin panel to manage all users and their roles

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Styling | Vanilla CSS (Dark Glassmorphism) |
| Deployment | Railway |

## 📁 Project Structure

```
├── backend/
│   ├── config/         # Database configuration
│   ├── controllers/    # Route handlers
│   ├── middleware/      # Auth, RBAC, validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API route definitions
│   └── server.js        # Express entry point
├── frontend/
│   └── src/
│       ├── api/         # Axios instance
│       ├── components/  # Reusable UI components
│       ├── context/     # Auth state management
│       └── pages/       # Page components
└── README.md
```

## 🔑 API Endpoints

### Auth
- `POST /api/auth/signup` — Register (first user = admin)
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Current user

### Projects (Admin CRUD)
- `GET /api/projects` — List projects
- `POST /api/projects` — Create project
- `GET /api/projects/:id` — Project details + tasks
- `PUT /api/projects/:id` — Update project
- `DELETE /api/projects/:id` — Delete project + tasks
- `POST /api/projects/:id/members` — Add member
- `DELETE /api/projects/:id/members/:userId` — Remove member

### Tasks
- `GET /api/tasks` — List tasks (filterable)
- `POST /api/tasks` — Create task
- `PUT /api/tasks/:id` — Update task
- `DELETE /api/tasks/:id` — Delete task (admin)
- `PATCH /api/tasks/:id/status` — Update status

### Dashboard
- `GET /api/dashboard/stats` — Aggregated statistics

## ⚙️ Setup & Run Locally

### Prerequisites
- Node.js 18+
- MongoDB Atlas cluster (or local MongoDB)

### Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

## 🔐 Role Permissions

| Action | Admin | Member |
|--------|:-----:|:------:|
| Create/edit/delete projects | ✅ | ❌ |
| Add/remove team members | ✅ | ❌ |
| Create tasks (own projects) | ✅ | ✅ |
| Assign tasks | ✅ | ❌ |
| Update task status (assigned) | ✅ | ✅ |
| Delete tasks | ✅ | ❌ |
| View dashboard | ✅ | ✅ |
| Manage users | ✅ | ❌ |

## 🌐 Deployment (Railway)

1. Push to GitHub
2. Create Railway project → Add two services (backend + frontend)
3. Set environment variables:
   - `MONGODB_URI` — MongoDB connection string
   - `JWT_SECRET` — Your secret key
   - `NODE_ENV=production`
   - `FRONTEND_URL` — Frontend URL for CORS
4. Backend build: `npm install && npm start`
5. Frontend build: `npm install && npm run build`

## 📝 License

MIT
# TaskFlow
