import React, { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const PrivateRoute = ({ children, message = "Please login to continue" }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  //~ wait for the currentUser call to finish, else a page refresh throws us to /login
  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="w-12 h-12 rounded-full border-4 border-green-200 border-t-green-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    //? remember where they were going, login sends them back there after
    return (
      <Navigate
        to="/login"
        replace
        state={{ toast: message, from: location.pathname }}
      />
    );
  }

  return children;
};

export default PrivateRoute;
