import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../layouts/AppLayout';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Rooms from '../pages/Rooms';
import MyBookings from '../pages/MyBookings';
import Approvals from '../pages/admin/Approvals';
import Users from '../pages/admin/Users';
import RoomManagement from '../pages/admin/RoomManagement';
import Reports from '../pages/admin/Reports';
import AuditLogs from '../pages/admin/AuditLogs';
import Calendar from '../pages/Calendar';
import AccommodationManagement from '../pages/admin/AccommodationManagement';
import GuestPortal from '../pages/guest/GuestPortal';
import AmenityBookings from '../pages/guest/AmenityBookings';
import MyBill from '../pages/guest/MyBill';

// Generic Private Route wrapper
const PrivateRoute = ({ children, requireAdmin = false, requireGuest = false, title = 'Dashboard' }) => {
  const { isAuthenticated, isAdmin, isGuest, isLoading } = useAuth();
  
  if (isLoading) return null; 

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requireAdmin && !isAdmin) return <Navigate to="/app/dashboard" replace />;
  if (requireGuest && !isGuest) return <Navigate to="/app/dashboard" replace />;
  
  return (
    <AppLayout title={title}>
      {children}
    </AppLayout>
  );
};

export const AppRoutes = () => {
  const { isAuthenticated, isGuest } = useAuth();
  const defaultPath = isGuest ? '/app/guest/portal' : '/app/dashboard';

  return (
    <Routes>
      <Route path="/" element={<Navigate to={defaultPath} replace />} />
      
      {/* Public Routes */}
      <Route 
        path="/login" 
        element={isAuthenticated ? <Navigate to={defaultPath} replace /> : <Login />} 
      />
      
      {/* Protected Routes */}
      <Route path="/app/*" element={
        <Routes>
          <Route path="dashboard" element={
            <PrivateRoute title="Overview Dashboard">
              <Dashboard />
            </PrivateRoute>
          } />
          
          <Route path="calendar" element={
            <PrivateRoute title="Weekly Schedule">
              <Calendar />
            </PrivateRoute>
          } />

          <Route path="rooms" element={
            <PrivateRoute title="Find a Room">
              <Rooms />
            </PrivateRoute>
          } />
          
          <Route path="bookings" element={
            <PrivateRoute title="My Booking History">
              <MyBookings />
            </PrivateRoute>
          } />

          {/* Admin Routes */}
          <Route path="admin/approvals" element={
            <PrivateRoute title="Pending Approvals" requireAdmin>
              <Approvals />
            </PrivateRoute>
          } />

          <Route path="admin/users" element={
            <PrivateRoute title="User Directory" requireAdmin>
              <Users />
            </PrivateRoute>
          } />

          <Route path="admin/rooms" element={
            <PrivateRoute title="Room Inventory" requireAdmin>
              <RoomManagement />
            </PrivateRoute>
          } />

          <Route path="admin/reports" element={
            <PrivateRoute title="System Reports" requireAdmin>
              <Reports />
            </PrivateRoute>
          } />

          <Route path="admin/audit" element={
            <PrivateRoute title="Security Audit Trails" requireAdmin>
              <AuditLogs />
            </PrivateRoute>
          } />

          <Route path="admin/accommodation" element={
            <PrivateRoute title="Accommodation Management" requireAdmin>
              <AccommodationManagement />
            </PrivateRoute>
          } />

          {/* Guest Routes */}
          <Route path="guest/portal" element={
            <PrivateRoute title="My Stay" requireGuest>
              <GuestPortal />
            </PrivateRoute>
          } />

          <Route path="guest/amenities" element={
            <PrivateRoute title="Book Amenities" requireGuest>
              <AmenityBookings />
            </PrivateRoute>
          } />

          <Route path="guest/bill" element={
            <PrivateRoute title="My Bill" requireGuest>
              <MyBill />
            </PrivateRoute>
          } />
          
          {/* Add more admin routes as needed */}
        </Routes>
      } />
      
      {/* 404 Route */}
      <Route path="*" element={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-8">
          <div className="text-center max-w-sm">
            <h1 className="text-9xl font-black text-slate-200">404</h1>
            <h2 className="text-2xl font-bold text-slate-900 -mt-8 mb-4">You've drifted off-site</h2>
            <p className="text-slate-500 mb-8 leading-relaxed">The page you're looking for doesn't exist or has been moved to another quadrant.</p>
            <button 
              onClick={() => window.location.href = '/app/dashboard'}
              className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-bold shadow-xl shadow-slate-900/10 hover:shadow-slate-900/20 hover:-translate-y-0.5 transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      } />
    </Routes>
  );
};
