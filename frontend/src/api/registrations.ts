import type { QRData, Registration } from "../types";
import api from "./axios";

export const registrationsApi = {
  getByEvent: (eventId: string) =>
    api.get<Registration[]>(`/registrations/event/${eventId}`),

  create: (eventId: string, participantId: string) =>
    api.post<Registration>("/registrations", { eventId, participantId }),

  getQR: (registrationId: string) =>
    api.get<QRData>(`/registrations/${registrationId}/qr`),

  delete: (id: string) => api.delete(`/registrations/${id}`),
};
