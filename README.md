# AI-Powered Smart Parking Guidance System

A next-generation, full-stack smart city parking application that utilizes AI probability predictions and A* pathfinding to guide users to the most optimal parking slots.

## 🌟 Features
- **Futuristic UI/UX**: Dark mode with neon accents, glassmorphism, and smooth Framer Motion animations.
- **Interactive Parking Map**: Interactive demo or read-only database visualization of available, occupied, and reserved slots.
- **A* Pathfinding Algorithm**: Visually traces the shortest route from the entry gate to the selected parking slot, avoiding occupied slots.
- **Bayesian Probability AI**: Simulates predictions for parking availability based on mock historical data and live conditions.
- **Dashboard**: Local educational simulation or read-only database occupancy snapshots.
- **Analytics**: Clearly labeled example or database-backed occupancy counts.

## 🛠️ Technologies Used
**Frontend**:
- React.js
- Tailwind CSS v4
- Framer Motion (Animations)
- React Router (Routing)
- Axios (API Calls)
- Recharts (Data Visualization)
- Lucide React (Icons)

**Backend**:
- Node.js
- Express.js
- MongoDB Atlas & Mongoose (Database)
- CORS & Dotenv

## 📂 MERN Folder Structure
```
/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── algorithms/     # A* Pathfinding Logic
│   │   ├── components/     # Reusable UI Components
│   │   ├── pages/          # React Router Views
│   │   ├── index.css       # Tailwind & Global Styles
│   │   └── App.jsx         # App Routing & Layout
├── server/                 # Express Backend
│   ├── controllers/        # Route Handlers
│   ├── models/             # Mongoose Schemas
│   ├── routes/             # API Endpoints
│   └── index.js            # Server Entry Point
└── README.md
```

## 🚀 Setup & Installation

### Prerequisites
- Node.js 22+
- MongoDB (Local instance or Atlas URI)

### 1. Clone the repository
```bash
git clone <repository_url>
cd <repository_folder>
```

### 2. Backend Setup
```bash
cd server
npm install

# Optional: Create a .env file to set your custom MONGODB_URI and PORT
# MONGODB_URI=mongodb://localhost:27017/smart-parking
# PORT=5000

node index.js
```
The server will start on `http://localhost:5000`.

### 3. Frontend Setup
```bash
# Open a new terminal
cd client
npm install
npm run dev
```
The frontend will start on `http://localhost:5173` (or another port specified by Vite).

## 🌐 Deployment Guide

### Deploying the Backend to Render
1. Create a new Web Service on [Render](https://render.com/).
2. Connect your GitHub repository.
3. Set the Root Directory to `server`.
4. Build Command: `npm install`
5. Start Command: `node index.js`
6. Add Environment Variable: `MONGODB_URI` (your production MongoDB Atlas string).

### Deploying the Frontend to Vercel
1. Import your project on [Vercel](https://vercel.com/).
2. Set the Framework Preset to `Vite`.
3. Set the Root Directory to `client`.
4. Ensure Build Command is `npm run build` and Output Directory is `dist`.
5. Set the frontend environment variable `VITE_API_URL` to the deployed backend URL.

## 🤖 AI Logic Explanation
- **A* Search Algorithm**: Calculates the shortest path on a 2D grid from the entry point (0,0) to the chosen parking slot by evaluating the `G` (distance from start) and `H` (Manhattan distance to target) values, dynamically avoiding obstacles (occupied slots).
- **Probability Simulator**: Uses a seeded randomizer offset by historical weighting to provide an "AI Confidence" score representing the likelihood a slot will remain available by the time the user reaches it.

## Safe demo and database modes
The dashboard starts in an isolated browser demo. Resetting or marking demo bays never writes to MongoDB. Selecting a bay calculates a route without booking it. Database mode is read-only and reports unavailable data rather than substituting examples. The example confidence and pricing are illustrative, not measured ML accuracy or actual charges. The analytics screen reports current occupancy only; historical usage, sensor integration, payments, real booking and browser admin accounts are not implemented.

Operator API writes require a server-side `PARKING_ADMIN_API_KEY` of at least 32 characters, sent as a bearer token by a trusted operator over HTTPS. Never expose this key in a frontend environment variable. Without the key, writes fail closed. Initialization inserts missing bays without deleting existing data. Occupy/free operations reject invalid IDs, missing bays, reserved bays and conflicting transitions. Run `node --test server/tests/requireAdmin.test.js client/tests/parking.test.mjs` and build the client before deployment.
