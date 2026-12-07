import { v4 as uuidv4 } from "uuid";
import { db } from "../../prisma/db";
import { AppError } from "../../middleware/errorHandler";
import { toSlug } from "../../utils/slug";

type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
type RecurringFrequency = "DAILY" | "WEEKLY" | "MONTHLY";

async function enrichEventList(e: any) {
  const registrations = await db.orm.public.Registration.where({
    eventId: e.id,
  }).all();
  const regIds = new Set(registrations.map((r: any) => r.id));
  const attendanceList = await db.orm.public.Attendance.where({}).all();
  const attendanceCount = attendanceList.filter((a: any) =>
    regIds.has(a.registrationId),
  ).length;
  const creator = await db.orm.public.User.where({ id: e.createdById }).first();
  const eventCategories = await db.orm.public.EventCategory.where({
    eventId: e.id,
  }).all();
  const categories = await Promise.all(
    eventCategories.map((ec: any) =>
      db.orm.public.Category.where({ id: ec.categoryId }).first(),
    ),
  );

  return {
    ...e,
    registrationCount: registrations.length,
    attendanceCount,
    categories,
    createdBy: creator
      ? { id: creator.id, name: creator.name, email: creator.email }
      : null,
  };
}

export async function getAllEvents() {
  const events = await db.orm.public.Event.where({}).all();
  return Promise.all(events.map(enrichEventList));
}

export async function getEventById(id: string) {
  const event = await db.orm.public.Event.where({ id }).first();
  if (!event) throw new AppError(404, "Event not found");

  const registrations = await db.orm.public.Registration.where({
    eventId: id,
  }).all();
  const participants = await db.orm.public.Participant.where({}).all();
  const attendanceList = await db.orm.public.Attendance.where({}).all();

  const enrichedRegistrations = registrations.map((reg: any) => {
    const participant = participants.find(
      (p: any) => p.id === reg.participantId,
    );
    const attendance =
      attendanceList.find((a: any) => a.registrationId === reg.id) ?? null;
    return { ...reg, participant, attendance };
  });

  const creator = await db.orm.public.User.where({
    id: event.createdById,
  }).first();
  const eventCategories = await db.orm.public.EventCategory.where({
    eventId: id,
  }).all();
  const categories = await Promise.all(
    eventCategories.map((ec: any) =>
      db.orm.public.Category.where({ id: ec.categoryId }).first(),
    ),
  );
  const customFields = await db.orm.public.CustomField.where({
    eventId: id,
  }).all();

  return {
    ...event,
    registrationCount: registrations.length,
    attendanceCount: enrichedRegistrations.filter((r) => r.attendance !== null)
      .length,
    categories,
    customFields,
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
    status?: EventStatus;
    registrationOpen?: boolean;
    coverImage?: string;
    publicSlug?: string;
    recurringFrequency?: RecurringFrequency;
    recurringInterval?: number;
    recurringEndDate?: string;
    categoryIds?: string[];
  },
  userId: string,
) {
  const { categoryIds = [], recurringEndDate, ...rest } = data;
  const publicSlug = rest.publicSlug || `${toSlug(rest.title)}-${Date.now()}`;

  const event = await db.orm.public.Event.create({
    ...rest,
    publicSlug,
    date: new Date(rest.date),
    capacity: Number(rest.capacity),
    status: (rest.status ?? "DRAFT") as EventStatus,
    registrationOpen: rest.registrationOpen ?? true,
    createdById: userId,
    ...(recurringEndDate &&
      recurringEndDate !== "" && {
        recurringEndDate: new Date(recurringEndDate),
      }),
  });

  await Promise.all(
    categoryIds.map((categoryId: string) =>
      db.orm.public.EventCategory.create({ eventId: event.id, categoryId }),
    ),
  );

  return getEventById(event.id);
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
    status?: EventStatus;
    registrationOpen?: boolean;
    coverImage?: string;
    publicSlug?: string;
    recurringFrequency?: RecurringFrequency;
    recurringInterval?: number;
    recurringEndDate?: string;
    categoryIds?: string[];
  },
) {
  const event = await db.orm.public.Event.where({ id }).first();
  if (!event) throw new AppError(404, "Event not found");

  const { categoryIds, recurringEndDate, ...rest } = data;

  await db.orm.public.Event.where({ id }).update({
    ...(rest.title !== undefined && { title: rest.title }),
    ...(rest.description !== undefined && { description: rest.description }),
    ...(rest.location !== undefined && { location: rest.location }),
    ...(rest.date !== undefined && { date: new Date(rest.date) }),
    ...(rest.startTime !== undefined && { startTime: rest.startTime }),
    ...(rest.endTime !== undefined && { endTime: rest.endTime }),
    ...(rest.capacity !== undefined && { capacity: Number(rest.capacity) }),
    ...(rest.status !== undefined && { status: rest.status as EventStatus }),
    ...(rest.registrationOpen !== undefined && {
      registrationOpen: rest.registrationOpen,
    }),
    ...(rest.coverImage !== undefined && { coverImage: rest.coverImage }),
    ...(rest.publicSlug !== undefined && { publicSlug: rest.publicSlug }),
    ...(rest.recurringFrequency !== undefined && {
      recurringFrequency: rest.recurringFrequency,
    }),
    ...(rest.recurringInterval !== undefined && {
      recurringInterval: rest.recurringInterval,
    }),
    ...(recurringEndDate &&
      recurringEndDate !== "" && {
        recurringEndDate: new Date(recurringEndDate),
      }),
  });

  if (categoryIds !== undefined) {
    await db.orm.public.EventCategory.where({ eventId: id }).deleteAll();
    await Promise.all(
      categoryIds.map((categoryId: string) =>
        db.orm.public.EventCategory.create({ eventId: id, categoryId }),
      ),
    );
  }

  return getEventById(id);
}
export async function deleteEvent(id: string) {
  const event = await db.orm.public.Event.where({ id }).first();
  if (!event) throw new AppError(404, "Event not found");
  await db.orm.public.Event.where({ id }).delete();
}
