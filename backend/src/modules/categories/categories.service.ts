import { db } from "../../prisma/db";
import { AppError } from "../../middleware/errorHandler";

export async function getAllCategories() {
  return db.orm.public.Category.where({}).all();
}

export async function createCategory(data: {
  name: string;
  slug: string;
  color?: string;
}) {
  return db.orm.public.Category.create({
    name: data.name,
    slug: data.slug,
    color: data.color ?? "#6366f1",
  });
}

export async function updateCategory(
  id: string,
  data: { name?: string; color?: string },
) {
  const category = await db.orm.public.Category.where({ id }).first();
  if (!category) throw new AppError(404, "Category not found");
  return db.orm.public.Category.where({ id }).update({
    ...(data.name !== undefined && { name: data.name }),
    ...(data.color !== undefined && { color: data.color }),
  });
}

export async function deleteCategory(id: string) {
  const category = await db.orm.public.Category.where({ id }).first();
  if (!category) throw new AppError(404, "Category not found");
  await db.orm.public.Category.where({ id }).delete();
}
