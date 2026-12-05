# Daymark — Task Manager

A full-stack task manager web application built with React, Material UI, Express, and MongoDB. Manage tasks with deadlines, search and filter your list, track completion progress, and attach PDF files directly to tasks.

## Features

- **Task management (CRUD):** Create, view, edit, mark as done, and delete tasks.
- **Deadline-aware status badges:** Automatically displays `In Progress`, `Done`, `Achieved` (completed before or on deadline, now past deadline), or `Failed` (still `TODO` past deadline).
- **Live search & summary metrics:** Filter tasks by title or description and view counts for total, completed, and remaining tasks.
- **PDF file attachments:** Optionally attach a PDF file (up to 10 MB) per task, view it inline in the browser, download it, replace it, or remove it.
- **Database seeding:** Includes a seed script to insert a sample task (`Study TypeScript`) idempotently.

## Tech Stack

- **Frontend:** React 19, Material UI (`@mui/material`, `@mui/icons-material`), Emotion, Create React App (`react-scripts`)
- **Backend:** Node.js, Express 5, Mongoose 9, Multer 2, `dotenv`, `cors`
- **Database:** MongoDB

## Project Structure

```text
TM/
├── backend/
│   ├── index.js                      # Express app setup, MongoDB connection, server entrypoint
│   ├── package.json
│   ├── scripts/
│   │   └── seed.js                   # Seeds a sample task into MongoDB
│   └── src/
│       ├── controllers/
│       │   └── taskController.js     # HTTP request handlers
│       ├── middleware/
│       │   ├── errorHandler.js       # 404 and centralized error formatting
│       │   └── upload.js             # Multer memory-storage PDF upload validation (10 MB max)
│       ├── models/
│       │   └── Task.js               # Mongoose Task schema
│       ├── routes/
│       │   └── taskRoutes.js         # /api/tasks route definitions
│       └── services/
│           └── taskService.js        # Business logic & Mongoose queries
└── frontend/
    ├── package.json
    ├── public/
    └── src/
        ├── App.js                    # Main UI, task table, dialog, and API calls
        ├── App.css
        └── index.js
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended) and npm
- A running [MongoDB](https://www.mongodb.com/) instance (local MongoDB or MongoDB Atlas)

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `backend/.env` file with your configuration:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskManager
CLIENT_ORIGIN=http://localhost:3000
```

> If using MongoDB Atlas, set `MONGO_URI` to your `mongodb+srv://...` connection string (include the database name after the `/` if you want a specific database instead of the default `test`).

Optional: seed a sample task:

```bash
npm run seed
```

Start the backend server:

```bash
# Development (with file watching)
npm run dev

# Production
npm start
```

The API will listen on `http://localhost:5000` (or your configured `PORT`).

### 2. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
npm start
```

The frontend runs on `http://localhost:3000` and defaults to calling `http://localhost:5000/api`.

To point the frontend at a different API URL, create `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Frontend Scripts

From `frontend/`:

- `npm start` / `npm run dev` — Start the development server
- `npm run build` — Build the production bundle into `frontend/build/`
- `npm test` — Run tests in watch mode

## API Reference

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check returning `{ status, database }` (`connected` / `disconnected`) |
| `GET` | `/api/tasks` | List all tasks sorted by `deadline` ascending, `createdOn` descending |
| `GET` | `/api/tasks/:id` | Get a single task summary by ID |
| `POST` | `/api/tasks` | Create a task (`multipart/form-data`: `title`, `description`, `deadline`, optional `status`, optional PDF `linkedFile`) |
| `PUT` | `/api/tasks/:id` | Update a task (`multipart/form-data`: `title`, `description`, `deadline`, optional `status`, optional `linkedFile`, or `clearFile=true`) |
| `PATCH` | `/api/tasks/:id/status` | Update task status (`{ "status": "TODO" \| "DONE" }`) |
| `DELETE` | `/api/tasks/:id` | Delete a task (`204 No Content`) |
| `GET` | `/api/tasks/:id/file` | Stream the attached PDF inline; pass `?download=true` to download as an attachment |

## Task Schema

Defined in `backend/src/models/Task.js`:

- `title` (`String`, required, trimmed, max 120 chars)
- `description` (`String`, required, trimmed, max 2000 chars)
- `status` (`String`, enum `['TODO', 'DONE']`, default `'TODO'`)
- `linkedFile` (optional object storing `data` as `Buffer`, `contentType: 'application/pdf'`, and `fileName`)
- `createdOn` (`Date`, default `Date.now`)
- `deadline` (`Date`, required)
