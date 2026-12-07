import bcrypt from "bcryptjs";
import { db } from "../../prisma/db";
import { AppError } from "../../middleware/errorHandler";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt";

export async function login(email: string, password: string) {
  const user = await db.orm.public.User.where({ email }).first();

  if (!user) throw new AppError(401, "Invalid email or password");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new AppError(401, "Invalid email or password");

  const payload = { userId: user.id, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  const { password: _, ...safeUser } = user;

  return { accessToken, refreshToken, user: safeUser };
}

export async function refresh(token: string) {
  let payload;

  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw new AppError(401, "Invalid or expired refresh token");
  }

  const user = await db.orm.public.User.where({ id: payload.userId }).first();
  if (!user) throw new AppError(401, "User no longer exists");

  const accessToken = signAccessToken({ userId: user.id, role: user.role });
  return { accessToken };
}

export async function getMe(userId: string) {
  const user = await db.orm.public.User.where({ id: userId }).first();
  if (!user) throw new AppError(404, "User not found");

  const { password: _, ...safeUser } = user;
  return safeUser;
}
