import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import './App.css';

// Context
import { AuthProvider } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Booking from './pages/Booking';
import UserProfile from './pages/UserProfile';
import AdminDashboard from './pages/AdminDashboard';
import PatientDetails from './pages/PatientDetails';
import AllPatients from './pages/AllPatients';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen dark" style={{ background: 'var(--vd-bg)', color: 'var(--vd-text)' }}>
          <Toaster 
            position="top-right" 
            richColors 
            theme="dark"
            toastOptions={{
              style: {
                background: '#1f2937',
                border: '1px solid #374151',
                color: '#f3f4f6',
              },
            }}
          />
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            {/* Protected Patient Routes */}
            <Route 
              path="/booking" 
              element={
                <ProtectedRoute>
                  <Booking />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <UserProfile />
                </ProtectedRoute>
              } 
            />
            
            {/* Protected Admin Routes */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/patient/:patientId" 
              element={
                <ProtectedRoute requireAdmin>
                  <PatientDetails />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/admin/patients" 
              element={
                <ProtectedRoute requireAdmin>
                  <AllPatients />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
