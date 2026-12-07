import { v4 as uuidv4 } from "uuid";
import { db } from "../../prisma/db";
import { AppError } from "../../middleware/errorHandler";
import { toCSV } from "../../utils/csv";

export async function scanAttendance(token: string, scannedById: string) {
  const registration = await db.orm.public.Registration.where({
    token,
  }).first();

  if (!registration) {
    throw new AppError(404, "Invalid QR code — registration not found");
  }

  const existing = await db.orm.public.Attendance.where({
    registrationId: registration.id,
  }).first();

  if (existing) {
    throw new AppError(409, "Attendance already marked for this participant");
  }

  const event = await db.orm.public.Event.where({
    id: registration.eventId,
  }).first();

  if (!event) {
    throw new AppError(404, "Associated event not found");
  }

  const participant = await db.orm.public.Participant.where({
    id: registration.participantId,
  }).first();

  const attendance = await db.orm.public.Attendance.create({
    id: uuidv4(),
    registrationId: registration.id,
    scannedById,
    method: "SCAN",
  });

  return {
    success: true,
    attendance,
    participant: participant
      ? {
          name: participant.name,
          email: participant.email,
          organization: participant.organization,
        }
      : null,
    event: { title: event.title, location: event.location },
  };
}

export async function markManual(registrationId: string, scannedById: string) {
  const registration = await db.orm.public.Registration.where({
    id: registrationId,
  }).first();

  if (!registration) throw new AppError(404, "Registration not found");

  const existing = await db.orm.public.Attendance.where({
    registrationId,
  }).first();

  if (existing) {
    throw new AppError(409, "Attendance already marked for this participant");
  }

  const attendance = await db.orm.public.Attendance.create({
    id: uuidv4(),
    registrationId,
    scannedById,
    method: "MANUAL",
  });

  return attendance;
}

export async function removeAttendance(attendanceId: string) {
  const attendance = await db.orm.public.Attendance.where({
    id: attendanceId,
  }).first();

  if (!attendance) throw new AppError(404, "Attendance record not found");

  await db.orm.public.Attendance.where({ id: attendanceId }).delete();
}

export async function getAttendanceByEvent(
  eventId: string,
  filters: { method?: string; search?: string },
) {
  const event = await db.orm.public.Event.where({ id: eventId }).first();
  if (!event) throw new AppError(404, "Event not found");

  const registrations = await db.orm.public.Registration.where({
    eventId,
  }).all();
  const regIds = registrations.map((r) => r.id);

  const allAttendance = await db.orm.public.Attendance.where({}).all();
  let attendance = allAttendance.filter((a) =>
    regIds.includes(a.registrationId),
  );

  if (
    filters.method &&
    (filters.method === "SCAN" || filters.method === "MANUAL")
  ) {
    attendance = attendance.filter((a) => a.method === filters.method);
  }

  const participants = await db.orm.public.Participant.where({}).all();
  const users = await db.orm.public.User.where({}).all();

  let enriched = attendance.map((a) => {
    const reg = registrations.find((r) => r.id === a.registrationId);
    const participant = participants.find((p) => p.id === reg?.participantId);
    const scannedBy = users.find((u) => u.id === a.scannedById);

    return {
      ...a,
      participant: participant
        ? {
            name: participant.name,
            email: participant.email,
            organization: participant.organization,
          }
        : null,
      scannedBy: scannedBy ? { name: scannedBy.name } : null,
    };
  });

  if (filters.search) {
    const q = filters.search.toLowerCase();
    enriched = enriched.filter(
      (a) =>
        a.participant?.name.toLowerCase().includes(q) ||
        a.participant?.email.toLowerCase().includes(q) ||
        (a.participant?.organization ?? "").toLowerCase().includes(q),
    );
  }

  return enriched;
}

export async function getEventStats(eventId: string) {
  const event = await db.orm.public.Event.where({ id: eventId }).first();
  if (!event) throw new AppError(404, "Event not found");

  const registrations = await db.orm.public.Registration.where({
    eventId,
  }).all();
  const regIds = registrations.map((r) => r.id);

  const allAttendance = await db.orm.public.Attendance.where({}).all();
  const attendance = allAttendance.filter((a) =>
    regIds.includes(a.registrationId),
  );

  const scanCount = attendance.filter((a) => a.method === "SCAN").length;
  const manualCount = attendance.filter((a) => a.method === "MANUAL").length;

  return {
    eventId,
    title: event.title,
    capacity: event.capacity,
    registered: registrations.length,
    attended: attendance.length,
    absent: registrations.length - attendance.length,
    scanCount,
    manualCount,
    attendanceRate:
      registrations.length > 0
        ? Math.round((attendance.length / registrations.length) * 100)
        : 0,
  };
}

export async function getDashboardStats() {
  const events = await db.orm.public.Event.where({}).all();
  const participants = await db.orm.public.Participant.where({}).all();
  const registrations = await db.orm.public.Registration.where({}).all();
  const attendance = await db.orm.public.Attendance.where({}).all();

  const now = new Date();

  const upcomingEvents = events.filter((e) => new Date(e.date) >= now).length;
  const pastEvents = events.filter((e) => new Date(e.date) < now).length;

  const attendanceRate =
    registrations.length > 0
      ? Math.round((attendance.length / registrations.length) * 100)
      : 0;

  const recentAttendance = attendance
    .sort(
      (a, b) =>
        new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime(),
    )
    .slice(0, 5);

  const recentEnriched = await Promise.all(
    recentAttendance.map(async (a) => {
      const reg = registrations.find((r) => r.id === a.registrationId);
      const participant = reg
        ? await db.orm.public.Participant.where({
            id: reg.participantId,
          }).first()
        : null;
      const event = reg
        ? await db.orm.public.Event.where({ id: reg.eventId }).first()
        : null;

      return {
        ...a,
        participant: participant ? { name: participant.name } : null,
        event: event ? { title: event.title } : null,
      };
    }),
  );

  return {
    totalEvents: events.length,
    upcomingEvents,
    pastEvents,
    totalParticipants: participants.length,
    totalRegistrations: registrations.length,
    totalAttendance: attendance.length,
    attendanceRate,
    recentAttendance: recentEnriched,
  };
}

export async function exportAttendanceCSV(eventId: string) {
  const records = await getAttendanceByEvent(eventId, {});

  const rows = records.map((a) => ({
    Name: a.participant?.name ?? "",
    Email: a.participant?.email ?? "",
    Organization: a.participant?.organization ?? "",
    Method: a.method,
    "Scanned At": new Date(a.scannedAt).toLocaleString(),
    "Scanned By": a.scannedBy?.name ?? "",
  }));

  return toCSV(rows);
}
