import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { ChatProvider } from "./context/ChatContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SessionCompletionPopup from "./components/Chat/SessionCompletionPopup";

import Home from "./pages/Home";
import TutorList from "./pages/TutorList";
import SkillRequest from "./pages/SkillRequest";
import Booking from "./pages/Booking";
import Payment from "./pages/Payment";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import ChatPage from "./pages/ChatPage";
import TutorDetail from "./pages/TutorDetail";
import AddSkill from "./pages/AddSkill";

const ProtectedRoute = ({ children }) => {
    const { user } = useAuth();
    return user ? children : <Navigate to="/login" replace />;
};

const AppRoutes = () => {
    const { user } = useAuth();
    return (
        <div className="flex flex-col min-h-screen">
            <Navbar />
            <SessionCompletionPopup />
            <main className="flex-1">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/tutors" element={<TutorList />} />
                    <Route path="/tutors/:id" element={<TutorDetail />} />
                    <Route path="/request-skill" element={<SkillRequest />} />
                    <Route path="/add-skill" element={<ProtectedRoute><AddSkill /></ProtectedRoute>} />
                    <Route path="/booking/:tutorId" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
                    <Route path="/payment/:sessionId" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
                    <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                    <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
                    <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
                    <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
};

const App = () => (
    <Router>
        <AuthProvider>
            <ChatProvider>
                <Toaster position="top-right" toastOptions={{ className: "!rounded-2xl !shadow-card !font-medium", duration: 3000 }} />
                <AppRoutes />
            </ChatProvider>
        </AuthProvider>
    </Router>
);

export default App;
