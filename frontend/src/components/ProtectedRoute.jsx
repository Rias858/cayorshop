import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { customer } = useAuth();
  const location = useLocation();
  if (!customer) {
    return <Navigate to="/connexion" state={{ from: location.pathname }} replace />;
  }
  return children;
}
