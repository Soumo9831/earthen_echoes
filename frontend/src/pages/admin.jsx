import React from "react";
import { useNavigate } from "react-router-dom";

const Admin = () => {
  const navigate = useNavigate();

  const handleManageProducts = () => {
    navigate("/manageProducts");
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      console.log("User logged out, localStorage cleared");
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-heading font-bold text-center text-foreground mb-6">
          Admin Dashboard
        </h2>
        <button
          onClick={handleManageProducts}
          className="w-full bg-primary text-background py-3 rounded-lg hover:bg-primary/90 transition-colors duration-200 font-semibold mb-4"
        >
          Manage Products
        </button>
        <button
          onClick={handleLogout}
          className="w-full bg-red-500 text-background py-3 rounded-lg hover:bg-red-600 transition-colors duration-200 font-semibold"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Admin;