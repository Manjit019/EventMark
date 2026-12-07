import type { Event } from "../types";
import api from "./axios";

export const eventsApi = {
  getAll: () => api.get<Event[]>("/events"),

  getById: (id: string) => api.get<Event>(`/events/${id}`),

  create: (data: Partial<Event>) => api.post<Event>("/events", data),

  update: (id: string, data: Partial<Event>) =>
    api.patch<Event>(`/events/${id}`, data),

  delete: (id: string) => api.delete(`/events/${id}`),
};
