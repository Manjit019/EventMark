import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { participantsApi } from "../api/participants";
import type { Participant } from "../types";


export const participantKeys = {
  all: (search?: string) => ["participants", search] as const,
  detail: (id: string) => ["participants", id] as const,
};

export function useParticipants(search?: string) {
  return useQuery({
    queryKey: participantKeys.all(search),
    queryFn: () => participantsApi.getAll(search).then((r) => r.data),
  });
}

export function useParticipant(id: string) {
  return useQuery({
    queryKey: participantKeys.detail(id),
    queryFn: () => participantsApi.getById(id).then((r) => r.data),
    enabled: !!id,
  });
}

export function useCreateParticipant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Participant>) =>
      participantsApi.create(data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["participants"] }),
  });
}

export function useUpdateParticipant(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Participant>) =>
      participantsApi.update(id, data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["participants"] });
      qc.invalidateQueries({ queryKey: participantKeys.detail(id) });
    },
  });
}

export function useDeleteParticipant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => participantsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["participants"] }),
  });
}
