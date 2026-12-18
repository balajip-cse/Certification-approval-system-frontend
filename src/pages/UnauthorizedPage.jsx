import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getDashboardPathByRole } from "../routes/ProtectedRoute";

const UnauthorizedPage = () => {
  const { user, isAuthenticated } = useAuth();
  const fallbackPath = isAuthenticated ? getDashboardPathByRole(user?.role) : "/login";

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <p className="text-xs font-bold uppercase tracking-wider text-red-600 mb-1">403 Forbidden</p>
        <h1 className="text-2xl font-bold text-slate-900">Access Denied</h1>
        <p className="text-sm text-slate-600 mt-2">
          You do not have permission to access this page with your current role
          {user?.role ? ` (${user.role})` : ""}.
        </p>
        <Link
          to={fallbackPath}
          className="inline-flex items-center justify-center mt-6 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
        >
          {isAuthenticated ? "Return to My Dashboard" : "Go to Login"}
        </Link>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
