import type { Attendance, DashboardStats, EventStats } from "../types";
import api from "./axios";


export const attendanceApi = {
  scan: (token: string) =>
    api.post<{
      success: boolean;
      attendance: Attendance;
      participant: {
        name: string;
        email: string;
        organization?: string | null;
      };
      event: { title: string };
    }>("/attendance/scan", { token }),

  markManual: (registrationId: string) =>
    api.post<Attendance>("/attendance/manual", { registrationId }),

  getByEvent: (
    eventId: string,
    params?: { method?: string; search?: string },
  ) => api.get<Attendance[]>(`/attendance/event/${eventId}`, { params }),

  getEventStats: (eventId: string) =>
    api.get<EventStats>(`/attendance/event/${eventId}/stats`),

  getDashboardStats: () => api.get<DashboardStats>("/attendance/stats"),

  exportCSV: (eventId: string) =>
    api.get(`/attendance/event/${eventId}/export`, { responseType: "blob" }),

  delete: (id: string) => api.delete(`/attendance/${id}`),
};
