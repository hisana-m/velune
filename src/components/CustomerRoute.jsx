import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

export default function CustomerRoute({ children }) {
  const { user, isLoggedIn } = useSelector((state) => state.auth);

  if (isLoggedIn && user?.role?.toLowerCase() === "admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children ?? <Outlet />;
}
