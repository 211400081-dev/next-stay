import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import LandingPage from './pages/LandingPage';
import Auth from './pages/Auth';
import ResetPassword from './pages/ResetPassword';
import RoomsPage from './pages/RoomsPage';
import RoomDetails from './pages/RoomDetails';
import Checkout from './pages/Checkout';
import BookingSuccess from './pages/BookingSuccess';
import Dashboard from './pages/Dashboard';
import AdminLayout from './components/Admin/AdminLayout';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminNotifications from './pages/Admin/AdminNotifications';
import AdminRooms from './pages/Admin/AdminRooms';
import AdminBookings from './pages/Admin/AdminBookings';
import AdminUsers from './pages/Admin/AdminUsers';
import AdminReports from './pages/Admin/AdminReports';
import AdminReviews from './pages/Admin/AdminReviews';
import AdminSettings from './pages/Admin/AdminSettings';
import ReceptionLayout from './components/Reception/ReceptionLayout';
import ReceptionDashboard from './pages/Reception/ReceptionDashboard';
import ReceptionCalendar from './pages/Reception/ReceptionCalendar';
import ReceptionBilling from './pages/Reception/ReceptionBilling';
import ReceptionGuests from './pages/Reception/ReceptionGuests';
import ReceptionNotifications from './pages/Reception/ReceptionNotifications';
import HousekeepingLayout from './components/Housekeeping/HousekeepingLayout';
import HousekeepingTasks from './pages/Housekeeping/HousekeepingTasks';
import HousekeepingRoomDetails from './pages/Housekeeping/HousekeepingRoomDetails';
import HousekeepingRecords from './pages/Housekeeping/HousekeepingRecords';
import { AuthProvider } from './context/AuthContext';

import PublicLayout from './components/Layout/PublicLayout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/rooms" element={<RoomsPage />} />
            <Route path="/rooms/:id" element={<RoomDetails />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/booking-success" element={<BookingSuccess />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="rooms" element={<AdminRooms />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Housekeeping Routes */}
          <Route path="/housekeeping" element={
            <ProtectedRoute allowedRoles={['housekeeping', 'admin']}>
              <HousekeepingLayout />
            </ProtectedRoute>
          }>
            <Route index element={<HousekeepingTasks />} />
            <Route path="room/:id" element={<HousekeepingRoomDetails />} />
            <Route path="records" element={<HousekeepingRecords />} />
          </Route>

          {/* Receptionist Routes */}
          <Route path="/Receptionist" element={
            <ProtectedRoute allowedRoles={['reception', 'admin']}>
              <ReceptionLayout />
            </ProtectedRoute>
          }>
            <Route index element={<ReceptionDashboard />} />
            <Route path="calendar" element={<ReceptionCalendar />} />
            <Route path="billing" element={<ReceptionBilling />} />
            <Route path="guests" element={<ReceptionGuests />} />
            <Route path="notifications" element={<ReceptionNotifications />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
