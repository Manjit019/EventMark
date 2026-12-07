import { db } from "../../prisma/db";
import { AppError } from "../../middleware/errorHandler";

export async function getAllEvents() {
  const events = await db.orm.public.Event.where({})
    .all();

  const enriched = await Promise.all(
    events.map(async (e) => {
      const registrations = await db.orm.public.Registration.where({
        eventId: e.id,
      }).all();

      const regIds = new Set(registrations.map((r) => r.id));
      const attendanceList = await db.orm.public.Attendance.where({}).all();
      const attendanceCount = attendanceList.filter((a) =>
        regIds.has(a.registrationId),
      ).length;

      const creator = await db.orm.public.User.where({
        id: e.createdById,
      }).first();

      return {
        ...e,
        registrationCount: registrations.length,
        attendanceCount,
        createdBy: creator
          ? { id: creator.id, name: creator.name, email: creator.email }
          : null,
      };
    }),
  );

  return enriched;
}

export async function getEventById(id: string) {
  const event = await db.orm.public.Event.where({ id }).first();
  if (!event) throw new AppError(404, "Event not found");

  const registrations = await db.orm.public.Registration.where({ eventId: id })
    .all();

  const participants = await db.orm.public.Participant.where({}).all();
  const attendanceList = await db.orm.public.Attendance.where({}).all();

  const enrichedRegistrations = registrations.map((reg) => {
    const participant = participants.find((p) => p.id === reg.participantId);
    const attendance =
      attendanceList.find((a) => a.registrationId === reg.id) ?? null;
    return { ...reg, participant, attendance };
  });

  const creator = await db.orm.public.User.where({
    id: event.createdById,
  }).first();

  return {
    ...event,
    registrationCount: registrations.length,
    attendanceCount: enrichedRegistrations.filter((r) => r.attendance !== null)
      .length,
    createdBy: creator
      ? { id: creator.id, name: creator.name, email: creator.email }
      : null,
    registrations: enrichedRegistrations,
  };
}

export async function createEvent(
  data: {
    title: string;
    description?: string;
    location: string;
    date: string;
    startTime: string;
    endTime: string;
    capacity: number;
  },
  userId: string,
) {
  return db.orm.public.Event.create({
    title: data.title,
    description: data.description ?? null,
    location: data.location,
    date: new Date(data.date),
    startTime: data.startTime,
    endTime: data.endTime,
    capacity: data.capacity,
    createdById: userId,
  });
}

export async function updateEvent(
  id: string,
  data: {
    title?: string;
    description?: string;
    location?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    capacity?: number;
  },
) {
  const event = await db.orm.public.Event.where({ id }).first();
  if (!event) throw new AppError(404, "Event not found");

  return db.orm.public.Event.where({ id }).update({
    ...(data.title && { title: data.title }),
    ...(data.description !== undefined && { description: data.description }),
    ...(data.location && { location: data.location }),
    ...(data.date && { date: new Date(data.date) }),
    ...(data.startTime && { startTime: data.startTime }),
    ...(data.endTime && { endTime: data.endTime }),
    ...(data.capacity !== undefined && { capacity: data.capacity }),
  });
}

export async function deleteEvent(id: string) {
  const event = await db.orm.public.Event.where({ id }).first();
  if (!event) throw new AppError(404, "Event not found");

  await db.orm.public.Event.where({ id }).delete();
}
