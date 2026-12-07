export type Role = "SUPER_ADMIN" | "ADMIN" | "STAFF";
export type AttendanceMethod = "SCAN" | "MANUAL";

export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
export type FieldType = "TEXT" | "NUMBER" | "SELECT" | "CHECKBOX";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  color: string;
}

export interface CustomField {
  id: string;
  eventId: string;
  label: string;
  fieldType: FieldType;
  required: boolean;
  options?: string;
  order: number;
}

export interface CustomFieldResponse {
  id: string;
  registrationId: string;
  customFieldId: string;
  value: string;
  customField?: CustomField;
}

export interface Event {
  id: string;
  title: string;
  description?: string | null;
  location: string;
  date: string;
  startTime: string;
  endTime: string;
  status: EventStatus;
  capacity: number;
  registrationOpen: boolean;
  coverImage?: string;
  publicSlug: string;
  recurringFrequency?: string;
  recurringInterval?: number;
  recurringEndDate?: string;
  createdById: string;
  createdAt: string;
  updatedAt?: string;
  category?: Category | null;
  customFields?: CustomField[];
  registrationCount?: number;
  attendanceCount?: number;
  createdBy?: { id: string; name: string; email: string } | null;
  _count?:{registrations?: number}
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  organization?: string | null;
  createdAt: string;
  updatedAt: string;
  registrationCount?: number;
}

export interface Registration {
  id: string;
  eventId: string;
  participantId: string;
  token: string;
  registeredById: string;
  createdAt: string;
  participant?: Participant;
  event?: Event;
  attendance?: Attendance | null;
}

export interface Attendance {
  id: string;
  registrationId: string;
  scannedById: string;
  method: AttendanceMethod;
  scannedAt: string;
  participant?: {
    name: string;
    email: string;
    organization?: string | null;
  } | null;
  scannedBy?: { name: string } | null;
  event?: { title: string } | null;
}

export interface ParticipantDetail extends Participant {
  registrations: Registration[];
}

export interface DashboardStats {
  totalEvents: number;
  upcomingEvents: number;
  pastEvents: number;
  totalParticipants: number;
  totalRegistrations: number;
  totalAttendance: number;
  attendanceRate: number;
  recentAttendance: Attendance[];
}

export interface EventStats {
  eventId: string;
  title: string;
  capacity: number;
  registered: number;
  attended: number;
  absent: number;
  scanCount: number;
  manualCount: number;
  attendanceRate: number;
}

export interface QRData {
  qrDataURL: string;
  participant: { name: string; email: string } | null;
  event: { id: string; title: string; date: string; location: string } | null;
  attended: boolean;
  registrationId: string;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
