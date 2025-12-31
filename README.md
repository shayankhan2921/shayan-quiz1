# Shayan Quiz Platform

A professional, full-stack quiz platform built with React and Node.js/Express, featuring separate student and admin portals.

## Features

### Student Portal
- User authentication (Signup/Login)
- Personal dashboard with quiz attempts and statistics
- Browse available courses and quizzes
- Take quizzes with one question at a time
- View detailed results with correct/wrong answers
- Progress tracking across courses

### Admin Portal
- Password-protected admin access
- Full CRUD operations for:
  - Courses
  - Quizzes
  - Questions and Options
- View all students and their performance
- Comprehensive dashboard with statistics
- Search and filter functionality

### Technical Features
- Custom SQLite database (no external services)
- JWT-based authentication
- Responsive, modern UI
- Real-time quiz timer per question
- Progress bars and animated feedback
- Professional card-based layouts

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup

1. **Install root dependencies:**
```bash
npm install
```

2. **Install server dependencies:**
```bash
cd server
npm install
```

3. **Install client dependencies:**
```bash
cd client
npm install
```

## Running the Project

### Development Mode

From the root directory, run:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

### Production Mode

1. **Build the frontend:**
```bash
cd client
npm run build
```

2. **Start the server:**
```bash
cd server
node index.js
```

The server will serve the built frontend and API on port 5000.

## Default Credentials

### Admin Login
- Username: `admin`
- Password: `admin123`

**Note:** Change the admin password in production!

### Student Access
Students need to sign up first at `/signup` or login at `/login`.

## Project Structure

```
quiz/
├── server/
│   ├── index.js           # Express server
│   ├── database.js         # SQLite database setup
│   ├── middleware/
│   │   └── auth.js         # JWT authentication
│   └── routes/
│       ├── auth.js         # Authentication routes
│       ├── students.js     # Student routes
│       ├── admin.js        # Admin routes
│       └── quiz.js         # Quiz submission
├── client/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── context/        # Auth context
│   │   └── App.jsx          # Main app
│   └── package.json
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Student signup
- `POST /api/auth/login` - Student login
- `POST /api/auth/admin/login` - Admin login

### Student Routes
- `GET /api/students/dashboard` - Get dashboard data
- `GET /api/students/quiz/:quizId` - Get quiz details
- `GET /api/students/attempt/:attemptId` - Get attempt details

### Quiz Routes
- `POST /api/quiz/submit` - Submit quiz attempt

### Admin Routes
- `GET /api/admin/dashboard` - Admin statistics
- CRUD endpoints for courses, quizzes, questions
- `GET /api/admin/students` - List students
- `GET /api/admin/students/:id/attempts` - Student attempts

## Database Schema

The SQLite database includes tables for:
- Students
- Courses
- Quizzes
- Questions
- Options
- Quiz Attempts
- Answers
- Admin

## Deployment

1. Build the React frontend
2. Set environment variables (JWT_SECRET, PORT)
3. Deploy the server (Node.js hosting)
4. The database file (`quiz.db`) will be created automatically

## License

MIT

