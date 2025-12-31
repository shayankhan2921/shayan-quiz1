# Quick Start Guide

## ⚠️ Prerequisites Required

**You need to install Node.js first!**

1. **Download Node.js:**
   - Go to: https://nodejs.org/
   - Download the LTS (Long Term Support) version
   - Install it (this will also install npm)

2. **Verify Installation:**
   Open a new terminal/PowerShell and run:
   ```bash
   node --version
   npm --version
   ```
   Both commands should show version numbers.

## 🚀 Once Node.js is Installed

### Step 1: Install Dependencies

Open PowerShell/Terminal in the project folder and run:

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..

# Install client dependencies
cd client
npm install
cd ..
```

### Step 2: Run the Project

From the root directory:
```bash
npm run dev
```

### Step 3: Open in Browser

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000

## 📝 Default Login Credentials

### Admin Portal
- URL: http://localhost:3000/admin/login
- Username: `admin`
- Password: `admin123`

### Student Portal
- URL: http://localhost:3000/login
- Students need to sign up first at: http://localhost:3000/signup

## 🎯 What to Do First

1. **Login as Admin** → Create a Course
2. **Create a Quiz** in that course
3. **Add Questions** to the quiz (with options and mark correct answers)
4. **Sign up as a Student** → Take the quiz
5. **View Results** in both student and admin dashboards

## 📁 Project Structure

```
quiz/
├── server/          # Backend (Node.js/Express)
├── client/          # Frontend (React)
├── package.json     # Root package file
└── README.md        # Full documentation
```

## 🐛 Troubleshooting

**"npm is not recognized"**
→ Install Node.js from nodejs.org

**Port already in use**
→ Close other applications using ports 3000 or 5000

**Database errors**
→ Delete `server/quiz.db` and restart

**Module not found**
→ Run `npm install` in root, server, and client folders

