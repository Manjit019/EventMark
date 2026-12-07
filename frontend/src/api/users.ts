import type { User } from "../types";
import api from "./axios";

export const usersApi = {
  getAll: async (): Promise<User[]> => {
    const res = await api.get<User[]>("/users");
    return res.data;
  },

  getById: async (id: string): Promise<User> => {
    const res = await api.get<User>(`/users/${id}`);
    return res.data;
  },

  create: async (data: {
    name: string;
    email: string;
    password: string;
    role: string;
  }): Promise<User> => {
    const res = await api.post<User>("/users", data);
    return res.data;
  },

  update: async(
    id: string,
    data: Partial<{
      name: string;
      email: string;
      role: string;
      password: string;
    }>,
  ): Promise<User> => {
    const res = await api.patch<User>(`/users/${id}`, data);
    return res.data;
  },

  delete: async (id: string) => {
    await api.delete(`/users/${id}`);
  },
};
