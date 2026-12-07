
import { format } from "date-fns";
import { db } from "../../prisma/db";
import { sendRegistrationEmail } from "../../utils/email";
import { generateQRDataURL } from "../../utils/qr";
import { v4 as  uuidv4 } from "uuid";

const enrichEvent = async (event: any) => {
  const eventCategories = await db.orm.public.EventCategory.where({
    eventId: event.id,
  }).all();
  const categories = await Promise.all(
    eventCategories.map((ec: any) =>
      db.orm.public.Category.where({ id: ec.categoryId }).first(),
    ),
  );
  const customFields = await db.orm.public.CustomField.where({
    eventId: event.id,
  }).all();
  const registrationCount = await db.orm.public.Registration.where({
    eventId: event.id,
  }).count();
  return {
    ...event,
    categories,
    customFields,
    _count: { registrations: registrationCount },
  };
};

export const getPublicEventBySlug = async (slug: string) => {
  const event = await db.orm.public.Event.where({
    publicSlug: slug,
    status: "PUBLISHED",
  }).first();
  if (!event) return null;
  return enrichEvent(event);
};



export async function publicRegister(
  slug: string,
  data: {
    name: string;
    email: string;
    phone?: string;
    organization?: string;
    fieldResponses?: { customFieldId: string; value: string }[];
  },
) {
  const event = await db.orm.public.Event.where({ publicSlug: slug, status: "PUBLISHED" }).first();
  if (!event) throw { status: 404, message: "Event not found" };
  if (!event.registrationOpen) throw { status: 400, message: "Registration is closed for this event" };

  const allRegs = await db.orm.public.Registration.where({ eventId: event.id }).all();
  if (allRegs.length >= event.capacity) {
    await db.orm.public.Event.where({ id: event.id }).update({ registrationOpen: false });
    throw { status: 400, message: "Event has reached its capacity" };
  }

  let participant = await db.orm.public.Participant.where({ email: data.email }).first();
  if (!participant) {
    participant = await db.orm.public.Participant.create({
      id: uuidv4(),
      name: data.name,
      email: data.email,
      ...(data.phone && { phone: data.phone }),
      ...(data.organization && { organization: data.organization }),
    });
  }

  const existing = await db.orm.public.Registration.where({
    eventId: event.id,
    participantId: participant.id,
  }).first();
  if (existing) throw { status: 409, message: "You are already registered for this event" };

  const registration = await db.orm.public.Registration.create({
    id: uuidv4(),
    eventId: event.id,
    participantId: participant.id,
    registeredById: participant.id,
    token: uuidv4(),
  });

  if (data.fieldResponses?.length) {
    await Promise.all(
      data.fieldResponses.map((fr) =>
        db.orm.public.CustomFieldResponse.create({
          id: uuidv4(),
          registrationId: registration.id,
          customFieldId: fr.customFieldId,
          value: fr.value,
        }),
      ),
    );
  }

  if (allRegs.length + 1 >= event.capacity) {
    await db.orm.public.Event.where({ id: event.id }).update({ registrationOpen: false });
  }

  // Generate QR and send email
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
  }).catch((err) => console.error("Email failed:", err)); // non-blocking

  return {
    registrationId: registration.id,
    token: registration.token,
    qrDataURL,
    participant: { name: participant.name, email: participant.email },
    event: { title: event.title, date: eventDate, location: event.location },
  };
}
