# DriveFlow - Car Rental Booking Web App

Production-ready full-stack car rental platform built with clean, modular architecture.

## Tech Stack

- Frontend: React + Tailwind CSS + Axios + Recharts
- Backend: Node.js + Express.js
- Database: MongoDB + Mongoose
- Auth: JWT + bcrypt password hashing
- Deployment: Docker, Vercel (frontend), Render/Railway (backend)

## Features

### Authentication
- Signup / Login / Logout
- JWT token auth
- Role-based access: user, admin

### User Features
- Browse cars in responsive grid
- Search + filter cars by price, type, availability
- Car details page
- Book car by date range
- Booking history with cancellation support

### Admin Dashboard
- Dashboard stats: total cars, total bookings, total users, total revenue
- Chart visualization for booking statuses
- Add / Edit / Delete cars
- View all bookings
- Manage users (role update + delete)

### Booking Safety
- Date conflict validation prevents double booking
- Revenue excludes cancelled bookings

## Project Structure

```
/client
  /src
    /components
    /context
    /pages
    /services
/server
  /config
  /controllers
  /middleware
  /models
  /routes
  /scripts
```

## Backend Setup

1. Go to server folder:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` from `.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/car_rental
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

4. Start backend:
```bash
npm run dev
```

5. Seed admin user (optional):
```bash
npm run seed:admin
```

## Frontend Setup

1. Go to client folder:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` from `.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start frontend:
```bash
npm run dev
```

## Docker Setup

1. Create `server/.env` based on `server/.env.example`
2. From root folder run:
```bash
docker compose up --build
```

Services:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- MongoDB: mongodb://localhost:27017

## Deployment Configs Included

- Vercel SPA config: client/vercel.json
- Render Blueprint config: render.yaml
- Railway config: railway.json
- Docker ignore files: server/.dockerignore, client/.dockerignore
- Production compose file: docker-compose.prod.yml

## API Overview

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

- `GET /api/cars`
- `GET /api/cars/:id`
- `POST /api/cars` (admin)
- `PUT /api/cars/:id` (admin)
- `DELETE /api/cars/:id` (admin)

- `POST /api/bookings`
- `GET /api/bookings/my`
- `PATCH /api/bookings/:id/cancel`

- `GET /api/admin/stats` (admin)
- `GET /api/admin/users` (admin)
- `PATCH /api/admin/users/:id/role` (admin)
- `DELETE /api/admin/users/:id` (admin)
- `GET /api/admin/bookings` (admin)

## Deploy Notes

### Frontend (Vercel)
1. Import repo in Vercel and set project root to `client`
2. Framework preset: Vite
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add env variable:
  - `VITE_API_URL=https://<your-backend-domain>/api`
6. Ensure SPA rewrites are active via `client/vercel.json`

### Backend (Render / Railway)
1. Root directory: `server`
2. Start command: `npm start`
3. Build command: `npm install`
4. Add environment variables from `server/.env.example`
5. Set `CLIENT_URL` to your frontend domain (or multiple domains separated by commas)
6. Ensure `MONGO_URI` points to a cloud database (MongoDB Atlas recommended)

### Render (Blueprint)
1. Create a new Blueprint service and select `render.yaml`
2. Fill in secret env vars when prompted:
  - `CLIENT_URL`
  - `MONGO_URI`
  - `JWT_SECRET`

### Railway
1. Create a service from repo and set root directory to `server`
2. Railway auto-detects `railway.json`
3. Add env vars from `server/.env.example`

### Docker Production
Use the production compose file for app-only deployment:

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

This runs:
- frontend (nginx) on port 80
- backend (node) on port 5000

## License

MIT
