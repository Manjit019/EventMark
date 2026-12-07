import type { Event } from "../types";
import api from "./axios";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toFormData = (data: Record<string, any>): FormData => {
  const fd = new FormData();
  Object.entries(data).forEach(([key, val]) => {
    if (val === undefined || val === null) return;
    if (key === "categoryIds") fd.append(key, JSON.stringify(val));
    else if (key === "coverImage" && val instanceof File) fd.append(key, val);
    else if (typeof val === "boolean") fd.append(key, val ? "true" : "false");
    else fd.append(key, String(val));
  });
  return fd;
};

export const eventsApi = {
  getAll: () => api.get<Event[]>("/events"),

  getById: (id: string) => api.get<Event>(`/events/${id}`),

  create: (data: Partial<Event>) => api.post<Event>("/events", toFormData(data)),

  update: (id: string, data: Partial<Event>) =>
    api.patch<Event>(`/events/${id}`, toFormData(data)),

  delete: (id: string) => api.delete(`/events/${id}`),
};
