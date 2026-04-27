# Dentist Booking Appointment System

A modern dentist appointment booking system with TypeScript Node.js/Express backend and React TypeScript frontend.

## Features

- **Patient Portal**: Book appointments with date picker and time slot selection
- **Dentist Dashboard**: Manage patients and view daily appointments
- **User Profiles**: View upcoming and past appointments
- **Minimalistic UI**: Clean and intuitive interface
- **TypeScript**: Full type safety across frontend and backend

## Tech Stack

- **Backend**: Node.js, Express, MongoDB, TypeScript
- **Frontend**: React, TypeScript, TailwindCSS
- **Authentication**: JWT tokens
- **Database**: MongoDB with Mongoose

## Project Structure

```
├── backend/          # TypeScript Node.js/Express API
│   ├── src/
│   │   ├── models/  # Mongoose models
│   │   ├── routes/  # API routes
│   │   ├── types/   # TypeScript type definitions
│   │   └── index.ts # Entry point
│   ├── tsconfig.json
│   └── package.json
├── frontend/         # React TypeScript application
│   ├── src/
│   │   ├── pages/   # React page components
│   │   ├── services/ # API service functions
│   │   └── components/ # Reusable components
│   └── package.json
└── README.md         # This file
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

The frontend will run on `http://localhost:3000`

### Build for Production
```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
```

## API Endpoints

### Appointments
- `GET /api/appointments/available/:date` - Get available slots for a date
- `POST /api/appointments` - Book new appointment
- `GET /api/appointments/user/:userId` - Get user's appointments

### Users
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile?userId=:id` - Get user profile

### Admin
- `GET /api/admin/patients` - Get all patients
- `GET /api/admin/appointments/:date` - Get daily appointments
- `GET /api/admin/patient/:patientId` - Get patient details
- `PUT /api/admin/appointment/:appointmentId` - Update appointment

## Environment Variables

Create a `.env` file in the backend directory:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/dentist-booking
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

## Development

### Backend Development
```bash
cd backend
npm run dev  # Runs with ts-node-dev for auto-restart
```

### Frontend Development
```bash
cd frontend
npm start   # Runs React development server
```

## Features Overview

### Patient Features
- Book appointments with intuitive date and time selection
- View personal profile and appointment history
- Separate views for upcoming and past appointments
- Clean, minimalistic interface

### Dentist (Admin) Features
- View all patients in a searchable table
- Daily appointment view with date picker
- Patient detail pages with full appointment history
- Update appointment status (complete/cancel)
- Real-time appointment management

### Technical Features
- Full TypeScript support for type safety
- RESTful API design
- Responsive UI with TailwindCSS
- MongoDB for data persistence
- JWT-based authentication (ready for implementation)
- Component-based React architecture
