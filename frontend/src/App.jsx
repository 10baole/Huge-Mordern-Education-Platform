// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { CourseProvider } from "./context/CourseContext";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import { ScheduleProvider } from "./context/SchedulePayContext";

import Home from "./pages/Home";
import Cart from "./pages/Cart";
import CourseDetail from "./pages/CourseDetail";
import Checkout from "./pages/Checkout";
import Login from "./pages/login";
import Register from "./pages/Register";
import MyCourses from "./pages/Mycourses";
import AssignmentPage from "./pages/Assignment";
import Messages from "./pages/Chat";
import BookingPage from "./pages/Booking";
import SchedulePay from "./pages/SchedulePay";
import Profile from "./pages/Profile";


export default function App() {
  return (
    <AuthProvider>           {/* ✅ auth context đầu tiên */}
      <CourseProvider>
        <CartProvider>      {/* ✅ cart được truy cập sau auth */}
          <NotificationProvider>
           <ScheduleProvider>
        
            <Router>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/course/:id" element={<CourseDetail />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/account"  element={<Profile />} />
                <Route path="/my-courses" element={<MyCourses />} />
                <Route path="/assignments" element={<AssignmentPage />} />
                <Route path="/messages" element={<Messages />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="/schedule-pay" element={<SchedulePay />} />
              </Routes>
            </Router>
           </ScheduleProvider>
          </NotificationProvider>
        </CartProvider>
      </CourseProvider>
    </AuthProvider>
  );
}
