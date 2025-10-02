
import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode"; // Use named import

// Get current user from localStorage
export const getCurrentUser = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    return jwtDecode(token);
  } catch (error) {
    return null;
  }
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!getCurrentUser();
};

// Check if user is admin
export const isAdmin = () => {
  const user = getCurrentUser();
  return user && user.role === "admin";
};

// ProtectedRoute component for role-based access
export const ProtectedRoute = ({ children, adminOnly }) => {
  const user = getCurrentUser();
  if (!user) {
    return <Navigate to="/" />;
  }
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/product-discovery" />;
  }
  return children;
};

// Logout function
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
