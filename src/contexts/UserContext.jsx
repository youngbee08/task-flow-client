import React, { useCallback, useEffect, useState } from "react";
import { getErrorMessage, setupInterceptors } from "../helpers/api";
import { toast } from "sonner";
import { UserContext } from "../hooks/useUserContext";
import { useLogoutMutation, useRefreshUserQuery } from "../hooks/useAuthQuery";

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dashboardMetrics, setDashboardMetrics] = useState({
    total_projects: 0,
    pending_tasks: 0,
    completed_projects: 0,
  });
  const { mutateAsync: LogoutMutate, isLoggingOut: isLoggingOut } =
    useLogoutMutation();

  const {
    data: refreshedUser,
    error: errorRefreshingUser,
    refetch: refreshUserFunction,
  } = useRefreshUserQuery(token);

  const logout = useCallback(
    async ({ redirect = false } = {}) => {
      if (isLoggingOut) return;

      try {
        LogoutMutate();
      } catch (error) {
        const errMsg = getErrorMessage(error, "Failed to Logout");
        toast.error(errMsg);
      } finally {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("dashboardMetrics");

        setToken(null);
        setUser(null);

        toast.success("Logged out successfully");

        if (redirect) {
          window.location.href = "/";
        }
      }
    },
    [isLoggingOut, LogoutMutate],
  );

  const refreshUser = useCallback(
    async (token) => {
      if (!token || isLoggingOut) {
        throw new Error("No token!, or you are logging out already");
      }

      if (errorRefreshingUser) {
        const errMsg = getErrorMessage(
          errorRefreshingUser,
          "Failed to refresh user",
        );
        toast.error(errMsg);
        return;
      }
      const { user, pending_tasks, completed_projects, total_projects } =
        refreshedUser;
      setUser(user);
      setDashboardMetrics({
        pending_tasks,
        total_projects,
        completed_projects,
      });
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem(
        "dashboardMetrics",
        JSON.stringify({
          pending_tasks,
          total_projects,
          completed_projects,
        }),
      );
    },

    [isLoggingOut, refreshedUser, errorRefreshingUser],
  );

  useEffect(() => {
    setupInterceptors(logout);
  }, [logout]);

  useEffect(() => {
    async function initAuth() {
      setLoading(true);
      const storedToken = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");
      const storedMetrics = localStorage.getItem("dashboardMetrics");
      if (!storedToken || !storedUser) {
        setLoading(false);
        return;
      }
      try {
        const parsedUser = JSON.parse(storedUser);
        const parsedMetrics = JSON.parse(storedMetrics);
        setToken(storedToken);
        setUser(parsedUser);
        setDashboardMetrics(parsedMetrics);
        await refreshUserFunction(storedToken);
      } catch (error) {
        console.warn("Invalid or expired session. Clearing...");
        console.log("errorDuringInitialization", error);
        logout({ redirect: false });
      } finally {
        setLoading(false);
      }
    }
    initAuth();
  }, [logout, refreshUser,refreshUserFunction]);

  async function login(token) {
    localStorage.setItem("token", token);
    setToken(token);
    refreshUser(token);
  }

  const isLoggedIn = !!token;

  const value = {
    refreshUser,
    user,
    token,
    loading,
    login,
    isLoggedIn,
    dashboardMetrics,
    logout,
    isLoggingOut,
  };
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
