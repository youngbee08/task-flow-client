import api from "../helpers/api";

export const Login = async (values) => {
  const res = await api.post("/auth/login", values);
  return res.data;
};

export const Logout = async () => {
  const res = await api.put("/auth/logout");
  return res.data;
};

export const RefreshUser = async (token) => {
  const res = await api.get("/user/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(res.data);
  return res.data;
};
