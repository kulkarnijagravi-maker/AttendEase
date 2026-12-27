# AttendEase — College Attendance Tracker

A full-stack web application that helps students track class attendance, manage subjects, monitor attendance percentages, and maintain a record of their attendance history.

## Overview

AttendEase is a personal attendance management application built to simplify attendance tracking for college students.

It combines a React frontend with a Node.js and Express backend, using MongoDB for persistent data storage and Google OAuth for authentication.

## 🔗 Live Demo

- **Live Website:** https://attend-ease-neon.vercel.app/
- **Backend API Health:** https://attendease-myw6.onrender.com/api/health
- **GitHub Repository:** https://github.com/kulkarnijagravi-maker/AttendEase

## Features

- **Google Authentication:** Secure sign-in using Google.
- **Subject Management:** Add, edit, and delete subjects.
- **Attendance Tracking:** Mark individual classes as Present or Absent.
- **Attendance History:** View dated attendance records for each subject.
- **Undo Attendance:** Remove an individual attendance record and reconcile the counts.
- **Manual Corrections:** Adjust aggregate attendance counts when needed.
- **Dashboard:** View subject-wise attendance information and overall progress.
- **Attendance Target:** Track progress against an attendance target.
- **Persistent Storage:** Save subjects and attendance records in MongoDB.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | Google OAuth |
| Charts | Recharts |
| Version Control | Git, GitHub |

## Architecture

```mermaid
flowchart TD
    A[React + Vite Frontend]
    B[Express + Node.js Backend]
    C[MongoDB Atlas]
    D[Google OAuth]

    A -->|API Requests| B
    B -->|Database Operations| C
    A -->|Google Sign-in| D
    D -->|ID Token Verification| B
```


## Project Structure

```text
AttendEase/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   └── test/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       └── utils/
│
├── web/
├── PRD.md
└── .gitignore
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Google Cloud project with OAuth credentials

### 1. Clone the repository

```bash
git clone https://github.com/kulkarnijagravi-maker/AttendEase.git
cd AttendEase
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the required environment variables, including your MongoDB connection string and Google OAuth client ID.

Start the backend:

```bash
npm run dev
```

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using the frontend environment example, and configure the Google OAuth client ID.

Start the frontend:

```bash
npm run dev
```

### 4. Open the application

Visit:

```text
http://localhost:5173
```

The backend runs on port `5000` by default.

## Security

- Environment files and secrets are excluded through `.gitignore`.
- Protected backend routes require authentication.
- User-specific database operations are scoped to the authenticated user.
- Attendance updates use database transactions to keep attendance records and aggregate counts consistent.

**Never commit real credentials, API keys, or database connection strings.**

## Future Improvements

- Deployment and production configuration.
- More detailed attendance analytics.
- Improved automated frontend testing.
- Additional visualizations and reporting features.

## Learning Outcomes

This project provided practical experience with:

- Full-stack application development.
- REST API design and integration.
- React state management and Context API.
- MongoDB data modelling.
- Authentication and protected routes.
- Database transactions.
- Git and GitHub workflows.

---

**Built as a learning and portfolio project.**

## Screenshots

### Login
![Login Page](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### My Subjects
![My Subjects](screenshots/subjects.png)

### Subject Details
![Subject Details](screenshots/subjectdetails.png)

### Analytics
![Analytics](screenshots/analytics.png)

### Profile Settings
![Profile Settings](screenshots/profile.png)
