import axios from "axios";
import type { Event, CustomField } from "../types";

const publicApi = axios.create({ baseURL: "/api/public" });

export type PublicEvent = Event & {
  customFields: CustomField[];
};

export type PublicRegistrationResult = {
  registrationId: string;
  token: string;
  qrDataURL: string;
  participant: { name: string; email: string };
  event: { title: string; date: string; location: string };
};

export const getPublicEvent = (slug: string) =>
  publicApi.get<PublicEvent>(`/events/${slug}`).then((r) => r.data);

export const publicRegister = (
  slug: string,
  data: {
    name: string;
    email: string;
    phone?: string;
    organization?: string;
    fieldResponses?: { customFieldId: string; value: string }[];
  },
) =>
  publicApi
    .post<PublicRegistrationResult>(`/events/${slug}/register`, data)
    .then((r) => r.data);
