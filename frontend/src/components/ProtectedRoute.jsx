//prevents ppl who are not logged in from seeing protected pages like dashboard
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
//if user not logged in show them login pg
  if (!user) {
    return <Navigate to="/login" />;
  }
//otherwise show the actual page
  return children;
}
