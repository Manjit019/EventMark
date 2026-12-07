import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { registrationsApi } from "../api/registrations";

export const registrationKeys = {
  byEvent: (eventId: string) => ["registrations", eventId] as const,
  qr: (id: string) => ["registrations", "qr", id] as const,
};

export function useRegistrationsByEvent(eventId: string) {
  return useQuery({
    queryKey: registrationKeys.byEvent(eventId),
    queryFn: () => registrationsApi.getByEvent(eventId).then((r) => r.data),
  });
}

export function useRegistrationQR(id: string) {
  return useQuery({
    queryKey: registrationKeys.qr(id),
    queryFn: () => registrationsApi.getQR(id).then((r) => r.data),
    enabled: !!id,
  });
}

export function useCreateRegistration(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (participantId: string) =>
      registrationsApi.create(eventId, participantId).then((r) => r.data),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: registrationKeys.byEvent(eventId) }),
  });
}

export function useDeleteRegistration(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => registrationsApi.delete(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: registrationKeys.byEvent(eventId) }),
  });
}
