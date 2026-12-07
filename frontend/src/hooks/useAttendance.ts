import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { attendanceApi } from "../api/attandance";


export const attendanceKeys = {
  dashboard: ["attendance", "stats"] as const,
  byEvent: (eventId: string, params?: object) =>
    ["attendance", eventId, params] as const,
  eventStats: (eventId: string) => ["attendance", "stats", eventId] as const,
};

export function useDashboardStats() {
  return useQuery({
    queryKey: attendanceKeys.dashboard,
    queryFn: () => attendanceApi.getDashboardStats().then((r) => r.data),
  });
}

export function useAttendanceByEvent(
  eventId: string,
  params?: { method?: string; search?: string },
) {
  return useQuery({
    queryKey: attendanceKeys.byEvent(eventId, params),
    queryFn: () =>
      attendanceApi.getByEvent(eventId, params).then((r) => r.data),
    enabled: !!eventId,
  });
}

export function useEventStats(eventId: string) {
  return useQuery({
    queryKey: attendanceKeys.eventStats(eventId),
    queryFn: () => attendanceApi.getEventStats(eventId).then((r) => r.data),
    enabled: !!eventId,
  });
}

export function useScanAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (token: string) =>
      attendanceApi.scan(token).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance"] }),
  });
}

export function useMarkManual(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (registrationId: string) =>
      attendanceApi.markManual(registrationId).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["attendance"] });
      qc.invalidateQueries({ queryKey: ["registrations", eventId] });
    },
  });
}

export function useDeleteAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => attendanceApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["attendance"] }),
  });
}
