import { v4 as uuidv4 } from "uuid";
import { db } from "../../prisma/db";
import { AppError } from "../../middleware/errorHandler";
import { generateQRDataURL } from "../../utils/qr";
import { sendRegistrationEmail } from "../../utils/email";
import { format } from "date-fns";

export async function getRegistrationsByEvent(eventId: string) {
  const event = await db.orm.public.Event.where({ id: eventId }).first();
  if (!event) throw new AppError(404, "Event not found");

  const registrations = await db.orm.public.Registration.where({
    eventId,
  }).all();

  const participants = await db.orm.public.Participant.where({}).all();
  const attendanceList = await db.orm.public.Attendance.where({}).all();

  return registrations.map((reg) => {
    const participant = participants.find((p) => p.id === reg.participantId);
    const attendance =
      attendanceList.find((a) => a.registrationId === reg.id) ?? null;
    return { ...reg, participant, attendance };
  });
}

export async function createRegistration(
  eventId: string,
  participantId: string,
  userId: string,
) {
  const event = await db.orm.public.Event.where({ id: eventId }).first();
  if (!event) throw new AppError(404, "Event not found");

  if (!event.registrationOpen)
    throw new AppError(400, "Registration is closed for this event");

  const participant = await db.orm.public.Participant.where({
    id: participantId,
  }).first();
  if (!participant) throw new AppError(404, "Participant not found");

  const existing = await db.orm.public.Registration.where({
    eventId,
    participantId,
  }).first();

  if (existing) {
    throw new AppError(409, "Participant is already registered for this event");
  }

  const allRegs = await db.orm.public.Registration.where({ eventId }).all();
  if (allRegs.length >= event.capacity) {
    throw new AppError(409, "Event has reached its capacity");
  }

  const registration = await db.orm.public.Registration.create({
    id: uuidv4(),
    eventId,
    participantId,
    registeredById: userId,
    token: uuidv4(),
  });

  const qrDataURL = await generateQRDataURL(registration.token);
  const eventDate = format(new Date(event.date), "MMMM d, yyyy");

  await sendRegistrationEmail({
    to: participant.email,
    participantName: participant.name,
    eventTitle: event.title,
    eventDate: `${eventDate} · ${event.startTime} – ${event.endTime}`,
    eventLocation: event.location,
    qrDataURL,
    token: registration.token,
  }).catch((err) => console.error("Email failed:", err));

  if (allRegs.length + 1 >= event.capacity) {
    await db.orm.public.Event.where({ id: eventId }).update({
      registrationOpen: false,
    });
  }

  return registration;
}

export async function getRegistrationQR(registrationId: string) {
  const registration = await db.orm.public.Registration.where({
    id: registrationId,
  }).first();
  if (!registration) throw new AppError(404, "Registration not found");

  const participant = await db.orm.public.Participant.where({
    id: registration.participantId,
  }).first();

  const event = await db.orm.public.Event.where({
    id: registration.eventId,
  }).first();

  const attendance = await db.orm.public.Attendance.where({
    registrationId,
  }).first();

  const qrDataURL = await generateQRDataURL(registration.token);

  return {
    qrDataURL,
    participant: participant
      ? { name: participant.name, email: participant.email }
      : null,
    event: event
      ? {
          id: event.id,
          title: event.title,
          date: event.date,
          location: event.location,
        }
      : null,
    attended: attendance !== null && attendance !== undefined,
    registrationId: registration.id,
  };
}

export async function deleteRegistration(id: string) {
  const registration = await db.orm.public.Registration.where({ id }).first();
  if (!registration) throw new AppError(404, "Registration not found");

  const attendance = await db.orm.public.Attendance.where({
    registrationId: id,
  }).first();

  if (attendance) {
    throw new AppError(
      409,
      "Cannot remove a registration that already has attendance marked",
    );
  }

  await db.orm.public.Registration.where({ id }).delete();
}
