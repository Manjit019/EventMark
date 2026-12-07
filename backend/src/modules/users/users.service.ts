import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { db } from "../../prisma/db";
import { AppError } from "../../middleware/errorHandler";

export async function getAllUsers() {
  const users = await db.orm.public.User.where({}).all();
  return users.map(({ password: _, ...u }) => u);
}

export async function getUserById(id: string) {
  const user = await db.orm.public.User.where({ id }).first();
  if (!user) throw new AppError(404, "User not found");

  const { password: _, ...safeUser } = user;
  return safeUser;
}

export async function createUser(data: {
  name: string;
  email: string;
  password: string;
  role: string;
}) {
  const existing = await db.orm.public.User.where({
    email: data.email,
  }).first();
  if (existing)
    throw new AppError(409, "A user with this email already exists");

  const hashed = await bcrypt.hash(data.password, 10);

  const user = await db.orm.public.User.create({
    id: uuidv4(),
    name: data.name,
    email: data.email,
    password: hashed,
    role: data.role as "SUPER_ADMIN" | "ADMIN" | "STAFF",
  });

  const { password: _, ...safeUser } = user;
  return safeUser;
}

export async function updateUser(
  id: string,
  data: {
    name?: string;
    email?: string;
    role?: string;
    password?: string;
  },
) {
  const user = await db.orm.public.User.where({ id }).first();
  if (!user) throw new AppError(404, "User not found");

  if (data.email && data.email !== user.email) {
    const existing = await db.orm.public.User.where({
      email: data.email,
    }).first();
    if (existing) throw new AppError(409, "Email already in use");
  }

  const updatePayload: Record<string, unknown> = {};
  if (data.name) updatePayload.name = data.name;
  if (data.email) updatePayload.email = data.email;
  if (data.role) updatePayload.role = data.role;
  if (data.password)
    updatePayload.password = await bcrypt.hash(data.password, 10);

  const updated = await db.orm.public.User.where({ id }).update(updatePayload);
  const { password: _, ...safeUser } = updated as typeof user;
  return safeUser;
}

export async function deleteUser(id: string, requestingUserId: string) {
  if (id === requestingUserId) {
    throw new AppError(400, "You cannot delete your own account");
  }

  const user = await db.orm.public.User.where({ id }).first();
  if (!user) throw new AppError(404, "User not found");

  await db.orm.public.User.where({ id }).delete();
}
