import { Navigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";

export default function RequireAdmin({ children }) {
  const { user } = useApp();
  return user?.role === "ADMIN" ? children : <Navigate to="/" replace />;
}