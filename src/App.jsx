
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MySkills from "./pages/MySkills";
import BrowseSkills from "./pages/BrowseSkills";
import ExchangeRequests from "./pages/ExchangeRequests";
import TimeCredits from "./pages/TimeCredits";
import CompleteService from "./pages/CompleteService";
import Profile from "./pages/Profile";
import PendingSkills from "./pages/PendingSkills";
import ApprovedSkills from "./pages/ApprovedSkills";
import UserManagement from "./pages/UserManagement";
import Categories from "./pages/Categories";
import Transactions from "./pages/Transactions";
import ClassSessions from "./pages/ClassSessions";

function ProtectedRoute({ children }) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const token = localStorage.getItem("access_token");

  if (!isLoggedIn || !token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/my-skills" element={<ProtectedRoute><MySkills /></ProtectedRoute>} />
      <Route path="/browse-skills" element={<ProtectedRoute><BrowseSkills /></ProtectedRoute>} />
      <Route path="/exchange-requests" element={<ProtectedRoute><ExchangeRequests /></ProtectedRoute>} />
      <Route path="/time-credits" element={<ProtectedRoute><TimeCredits /></ProtectedRoute>} />
      <Route path="/complete-service" element={<ProtectedRoute><CompleteService /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/pending-skills" element={<ProtectedRoute><PendingSkills /></ProtectedRoute>} />
      <Route path="/approved-skills" element={<ProtectedRoute><ApprovedSkills /></ProtectedRoute>} />
      <Route path="/user-management" element={<ProtectedRoute><UserManagement /></ProtectedRoute>} />
      <Route path="/categories" element={<ProtectedRoute><Categories /></ProtectedRoute>} />
      <Route path="/transactions" element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
      <Route path="/class-sessions" element={<ProtectedRoute><ClassSessions /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
