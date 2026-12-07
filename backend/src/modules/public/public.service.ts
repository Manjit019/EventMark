import { db } from "../../prisma/db";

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
