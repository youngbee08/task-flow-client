import React from "react";
import { useUser } from "../hooks/useUserContext";

const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, loading } = useUser();

  if (loading) {
    return null;
  }

  if (!isLoggedIn) {
    window.location.replace(`/?returnUrl=${location.pathname}`);
    return null;
  }

  return children;
};

export default ProtectedRoute;
