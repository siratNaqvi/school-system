import { Outlet, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import LoadingSkeleton from "../components/LoadingSkeleton";

export default function StudentLayout() {
  const { token, user, loadingUser } = useAuth();

  if (loadingUser) return <LoadingSkeleton />;
  if (!token || !user) return <Navigate to="/login" replace />;
  if (user.role !== "student") return <Navigate to={`/${user.role}/dashboard`} replace />;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 ml-64 p-8 transition-all duration-300">
        <Outlet />
      </div>
    </div>
  );
}
