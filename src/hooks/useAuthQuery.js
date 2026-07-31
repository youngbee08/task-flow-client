import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getErrorMessage } from "../helpers/api";
import { Login, Logout, RefreshUser } from "../utilities/apiFunctions";
import { useUser } from "./useUserContext";

export const useLoginMutation = () => {
  const { login } = useUser();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get("returnUrl");

  return useMutation({
    mutationFn: Login,
    onSuccess: (data) => {
      toast.success("Login successful");
      login(data.token);
      setTimeout(() => {
        const loading = toast.loading("Redirecting to dashboard...");
        setTimeout(() => {
          toast.dismiss(loading);
          navigate(returnUrl || "/dashboard/overview");
        }, 2000);
      }, 1500);
    },
    onError: (error) => {
      const errMsg = getErrorMessage(error, "Failed to Login");
      toast.error(errMsg);
      if (errMsg === "Please verify your account before you login") {
        navigate(error.response.data.verification_path || "/");
      }
    },
  });
};

export const useLogoutMutation = () => {
  return useMutation({
    mutationFn: Logout,
  });
};

export const useRefreshUserQuery = (token) => {
  return useQuery({
    queryKey: ["refresh-user"],
    queryFn: () => RefreshUser(token),
    enabled: token ? true : false,
  });
};
