import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import ApplicantDashboard from "./pages/ApplicantDashboard";
import CertificationDetailsPage from "./pages/CertificationDetailsPage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import RegisterPage from "./pages/RegisterPage";
import SubmitCertificationPage from "./pages/SubmitCertificationPage";
import UnauthorizedPage from "./pages/UnauthorizedPage";
import VerifierDashboard from "./pages/VerifierDashboard";
import {
  getDashboardPathByRole,
  GuestRoute,
  ProtectedRoute,
} from "./routes/ProtectedRoute";
import LoadingSpinner from "./components/LoadingSpinner";

const HomeRedirect = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading..." />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDashboardPathByRole(user.role)} replace />;
};

const App = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />

            {/* Guest-only Auth Routes */}
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Applicant Routes */}
            <Route element={<ProtectedRoute allowedRoles={["APPLICANT"]} />}>
              <Route path="/applicant/dashboard" element={<ApplicantDashboard />} />
              <Route path="/applicant/submit" element={<SubmitCertificationPage />} />
            </Route>

            {/* Verifier Routes */}
            <Route element={<ProtectedRoute allowedRoles={["VERIFIER"]} />}>
              <Route path="/verifier/dashboard" element={<VerifierDashboard />} />
            </Route>

            {/* Shared Protected Details Route */}
            <Route element={<ProtectedRoute allowedRoles={["APPLICANT", "VERIFIER"]} />}>
              <Route path="/certifications/:id" element={<CertificationDetailsPage />} />
            </Route>

            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
