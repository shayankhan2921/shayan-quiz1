# Setup Instructions

## Prerequisites

You need to have Node.js and npm installed on your system.

### Check if Node.js is installed:
```bash
node --version
npm --version
```

If these commands don't work, download and install Node.js from: https://nodejs.org/

## Installation Steps

1. **Install root dependencies:**
```bash
npm install
```

2. **Install server dependencies:**
```bash
cd server
npm install
cd ..
```

3. **Install client dependencies:**
```bash
cd client
npm install
cd ..
```

## Running the Project

### Option 1: Development Mode (Recommended)

From the root directory:
```bash
npm run dev
```

This will start:
- Backend server: http://localhost:5000
- Frontend dev server: http://localhost:3000

Open your browser and go to: **http://localhost:3000**

### Option 2: Run Separately

**Terminal 1 - Backend:**
```bash
cd server
node index.js
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

## First Time Setup

1. The database will be created automatically when you first run the server
2. Default admin credentials:
   - Username: `admin`
   - Password: `admin123`

3. Students need to sign up at: http://localhost:3000/signup

## Troubleshooting

### Port Already in Use
If port 5000 or 3000 is already in use:
- Change PORT in `server/index.js` (line 8)
- Change port in `client/vite.config.js` (line 6)

### Database Issues
- Delete `server/quiz.db` and restart the server to recreate the database

### Module Not Found Errors
- Make sure you've run `npm install` in root, server, and client directories

