import type { User } from "../../types";
import api from "../axios";


export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ accessToken: string; user: User }>("/auth/login", {
      email,
      password,
    }),

  logout: () => api.post("/auth/logout"),

  refresh: () => api.post<{ accessToken: string }>("/auth/refresh"),

  me: () => api.get<User>("/auth/me"),
};
