import type { Participant, ParticipantDetail } from "../types";
import api from "./axios";

export const participantsApi = {
  getAll: (search?: string) =>
    api.get<Participant[]>("/participants", {
      params: search ? { search } : {},
    }),

  getById: (id: string) => api.get<ParticipantDetail>(`/participants/${id}`),

  create: (data: Partial<Participant>) =>
    api.post<Participant>("/participants", data),

  update: (id: string, data: Partial<Participant>) =>
    api.patch<Participant>(`/participants/${id}`, data),

  delete: (id: string) => api.delete(`/participants/${id}`),
};
