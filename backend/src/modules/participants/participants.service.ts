import { db } from "../../prisma/db";
import { AppError } from "../../middleware/errorHandler";

export async function getAllParticipants(search?: string) {
  const participants = await db.orm.public.Participant.where({})
    .all();

  const filtered = search
    ? participants.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.email.toLowerCase().includes(search.toLowerCase()) ||
          (p.organization ?? "").toLowerCase().includes(search.toLowerCase()),
      )
    : participants;

  const enriched = await Promise.all(
    filtered.map(async (p) => {
      const registrations = await db.orm.public.Registration.where({
        participantId: p.id,
      }).all();
      return { ...p, registrationCount: registrations.length };
    }),
  );

  return enriched;
}

export async function getParticipantById(id: string) {
  const participant = await db.orm.public.Participant.where({ id }).first();
  if (!participant) throw new AppError(404, "Participant not found");

  const registrations = await db.orm.public.Registration.where({
    participantId: id,
  })
    .all();

  const events = await db.orm.public.Event.where({}).all();
  const attendanceList = await db.orm.public.Attendance.where({}).all();

  const enrichedRegistrations = registrations.map((reg) => {
    const event = events.find((e) => e.id === reg.eventId);
    const attendance =
      attendanceList.find((a) => a.registrationId === reg.id) ?? null;
    return { ...reg, event, attendance };
  });

  return { ...participant, registrations: enrichedRegistrations };
}

export async function createParticipant(data: {
  name: string;
  email: string;
  phone?: string;
  organization?: string;
}) {
  const existing = await db.orm.public.Participant.where({
    email: data.email,
  }).first();

  if (existing)
    throw new AppError(409, "A participant with this email already exists");

  return db.orm.public.Participant.create({
    name: data.name,
    email: data.email,
    phone: data.phone ?? null,
    organization: data.organization ?? null,
  });
}

export async function updateParticipant(
  id: string,
  data: {
    name?: string;
    email?: string;
    phone?: string;
    organization?: string;
  },
) {
  const participant = await db.orm.public.Participant.where({ id }).first();
  if (!participant) throw new AppError(404, "Participant not found");

  if (data.email && data.email !== participant.email) {
    const existing = await db.orm.public.Participant.where({
      email: data.email,
    }).first();
    if (existing) throw new AppError(409, "Email already in use");
  }

  return db.orm.public.Participant.where({ id }).update({
    ...(data.name && { name: data.name }),
    ...(data.email && { email: data.email }),
    ...(data.phone !== undefined && { phone: data.phone }),
    ...(data.organization !== undefined && { organization: data.organization }),
  });
}

export async function deleteParticipant(id: string) {
  const participant = await db.orm.public.Participant.where({ id }).first();
  if (!participant) throw new AppError(404, "Participant not found");

  await db.orm.public.Participant.where({ id }).delete();
}
