# Microjob Platform

A full-stack workforce ecosystem connecting **Workers** with **Work Givers** for micro-jobs. The platform supports job posting, worker applications, hiring workflows, verification, and rating systems.

## 🚀 Features
- **Dual User Roles**: Register seamlessly as a Worker or Work Giver.
- **Job Management**: Work Givers can post, update, and manage short-term jobs.
- **Application Workflow**: Workers can apply for jobs; Work Givers can review, hire, and mark tasks as complete.
- **User Profiles**: Workers can showcase their location, skills, bio, age, and average ratings.
- **Verification System**: Optional ID verification badge to build trust between parties.
- **Review & Ratings**: Employers can rate workers post-completion, affecting their global rating.

## 💻 Tech Stack
- **Frontend**: React.js (Vite), Tailwind CSS, React Router, Lucide Icons
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens) & bcrypt password hashing

---

## 🛠️ Local Installation & Setup Guide

### 1. Prerequisites
- **Node.js** (v16+ recommended)
- **MySQL Server** running locally or remotely
- **Git**

### 2. Database Setup
1. Open your MySQL client (e.g., MySQL Workbench, phpMyAdmin, or CLI).
2. Import the database schema by running the SQL queries found in the root `database.sql` file. This will:
   - Create the `microjob` database.
   - Create all necessary tables (Users, Workers, Jobs, Applications, etc.).

### 3. Backend (Server) Setup
1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server` folder with the following variables (or update the existing one):
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=your_mysql_username_here
   DB_PASSWORD=your_mysql_password_here
   DB_NAME=microjob
   JWT_SECRET=your_super_secret_jwt_key_here
   ```
4. Start the backend server:
   ```bash
   npm start
   ```
   *The server should now be running on `http://localhost:5000`.*

### 4. Frontend (Client) Setup
1. Open a **new** terminal window and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm run dev
   ```
4. Open your browser and visit `http://localhost:3000` to view the app!

---

## 🔑 Default Behavior
- When users register, they must select a role (`Worker` or `Work Giver`).
- A JWT token is issued upon login and stored in local storage for authenticated requests.
- Passwords are securely hashed via bcrypt.

## 📜 License
This project is open-source. Feel free to fork, modify, and improve it!
