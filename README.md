
# 🏫 School Management System (SMS)

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Laravel](https://img.shields.io/badge/Backend-Laravel%2012-red)
![React](https://img.shields.io/badge/Frontend-React%2019-blue)
![Vite](https://img.shields.io/badge/Build-Vite-purple)

A comprehensive, modern web-based School Management System designed to streamline administrative tasks, enhance teacher productivity, and provide students/parents with easy access to academic records. Built with robust **Laravel** API and a dynamic **React** frontend.

## 🚀 Features

The system allows distinct access for different roles:

### 👨‍💼 Admin Panel
- **Dashboard:** Real-time overview of students, teachers, and activities.
- **Academic Management:** Manage Classes, Sections, and Subjects.
- **Staff Management:** Add teachers/staff, manage salaries, view attendance.
- **Student Management:** Student admission, profile management, and promotion.
- **Fee Management:**
    - Create dynamic Fee Structures.
    - Generate bulk monthly challans.
    - Track payments and printed receipts.
- **Attendance:** Monitor daily attendance for both Staff and Students.

### 👨‍🏫 Staff/Teacher Panel
- **My Profile:** View personal details and employment history.
- **Salary Check:** View salary slips and payment history.
- **Classroom:** access assigned sections and student lists.
- **Attendance Marking:** Mark student attendance for assigned classes.

### 👨‍🎓 Student/Parent Panel
- **Profile:** View academic info.
- **Fee Status:** Check paid/unpaid challans and download receipts.
- **Attendance History:** View monthly attendance reports.

---

## 🛠 Tech Stack

### Backend
- **Framework:** [Laravel 12](https://laravel.com)
- **Authentication:** JWT (JSON Web Tokens)
- **Database:** MySQL
- **Language:** PHP 8.2+

### Frontend
- **Framework:** [React 19](https://react.dev)
- **Build Tool:** [Vite](https://vitejs.dev)
- **Styling:** CSS Modules / Vanilla CSS (Premium Glassmorphism UI)
- **Routing:** React Router v7
- **Charts:** Recharts & Chart.js
- **State/Effects:** Framer Motion (Animations)

---

## ⚙️ Installation Guide

### Prerequisites
- PHP >= 8.2
- Composer
- Node.js & npm
- MySQL

### 1️⃣ Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install PHP dependencies
composer install

# Setup Environment
cp .env.example .env
# Open .env and configure your Database credentials

# Generate App Key
php artisan key:generate

# Generate JWT Secret
php artisan jwt:secret

# Run Migrations & Seed Data (Creates Admin, Teachers, Students)
php artisan migrate:fresh --seed

# Start Server
php artisan serve
```

### 2️⃣ Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Start Development Server
npm run dev
```

### 3️⃣ Access the Application
- **Frontend:** `http://localhost:5173` (or port shown in terminal)
- **Backend API:** `http://localhost:8000`

---

## 🔑 Default Credentials

**Admin:**
- Email: `admin@school.com`
- Password: `password`

*Note: Teachers and Students are generated with random emails via the Seeder. Check the `users` table or seeder output for specific emails.*

---

## 📄 License
This project is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
