import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function DelivererProtectedRoute({ children }) {
  const { deliverer } = useAuth();
  if (!deliverer) return <Navigate to="/livreur/login" replace />;
  return children;
}
