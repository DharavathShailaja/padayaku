import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import DepartmentDashboard from "./pages/DepartmentDashboard.jsx";
import MyDustbins from "./pages/MyDustbins.jsx";
import WasteDetection from "./pages/WasteDetection.jsx";
import WasteReports from "./pages/wasteReports.jsx";
import ComplaintPage from "./pages/ComplaintPage.jsx";
import Complaints from "./pages/Complaints.jsx";
import UserComplaints from "./pages/UserComplaints.jsx";
import Settings from "./pages/Settings.jsx";
import DustbinScanner from "./pages/DustbinScanner.jsx";

import DashboardLayout from "./components/DashboardLayout.jsx";

/* ==============================
   PROTECTED ROUTE
================================ */
function ProtectedRoute({ children, roles }) {
  const storedUser = localStorage.getItem("user");

  let user;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("Invalid user data:", error);
    user = null;
  }

  // If user is not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Normalize role
  const role = String(user.role || "")
    .toUpperCase()
    .replace("DEPT", "DEPARTMENT");

  // Check user role
  if (roles && !roles.includes(role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

/* ==============================
   HELP PAGE
================================ */
function HelpPage() {
  return (
    <div style={{ padding: "30px" }}>
      <h1>Help & Support</h1>

      <p>Welcome to Smart Dustbin Help Center.</p>

      <p>
        For support, contact our project support team.
      </p>
    </div>
  );
}

/* ==============================
   MAIN APP
================================ */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* DEFAULT ROUTE */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* AUTHENTICATION ROUTES */}
        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* FORGOT PASSWORD */}
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />


        {/* ==============================
             PUBLIC COMPLAINT ROUTES
             LOGIN NOT REQUIRED
        ================================ */}

        {/* Complaint using Dustbin ID */}
        <Route
          path="/complaint/:dustbinCode"
          element={<ComplaintPage />}
        />

        {/* Complaint without Dustbin ID */}
        <Route
          path="/complaint"
          element={<ComplaintPage />}
        />


        {/* ==============================
             USER ROUTES
        ================================ */}
        <Route
          element={
            <ProtectedRoute roles={["USER"]}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >

          {/* USER DASHBOARD */}
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          {/* MY DUSTBINS */}
          <Route
            path="/my-dustbins"
            element={<MyDustbins />}
          />

          {/* QR SCANNER */}
          <Route
            path="/scanner"
            element={<DustbinScanner />}
          />

          {/* WASTE DETECTION */}
          <Route
            path="/waste-detection"
            element={<WasteDetection />}
          />

          {/* WASTE REPORTS */}
          <Route
            path="/waste-reports"
            element={<WasteReports />}
          />

          {/* USER COMPLAINTS */}
          <Route
            path="/complaints"
            element={<UserComplaints />}
          />

          {/* SETTINGS */}
          <Route
            path="/settings"
            element={<Settings />}
          />

          {/* PROFILE */}
          <Route
            path="/profile"
            element={<Settings />}
          />

          {/* HELP */}
          <Route
            path="/help"
            element={<HelpPage />}
          />

        </Route>


        {/* ==============================
             ADMIN ROUTES
        ================================ */}

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* ADMIN COMPLAINTS */}
        <Route
          path="/admin-dashboard/complaints"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <Complaints />
            </ProtectedRoute>
          }
        />


        {/* ==============================
             DEPARTMENT ROUTES
        ================================ */}

        {/* DEPARTMENT DASHBOARD */}
        <Route
          path="/department-dashboard"
          element={
            <ProtectedRoute roles={["DEPARTMENT"]}>
              <DepartmentDashboard />
            </ProtectedRoute>
          }
        />

        {/* DEPARTMENT WASTE REPORTS */}
        <Route
          path="/department-waste-reports"
          element={
            <ProtectedRoute roles={["DEPARTMENT"]}>
              <WasteReports />
            </ProtectedRoute>
          }
        />

        {/* DEPARTMENT SETTINGS */}
        <Route
          path="/department-settings"
          element={
            <ProtectedRoute roles={["DEPARTMENT"]}>
              <Settings />
            </ProtectedRoute>
          }
        />


        {/* INVALID ROUTES */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}