import { Response, NextFunction } from "express";
import { AuthRequest } from "../../middleware/auth";
import * as usersService from "./users.service";

export async function getAll(
  _req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const users = await usersService.getAllUsers();
    res.json(users);
  } catch (err) {
    next(err);
  }
}

export async function getById(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const user = await usersService.getUserById(req.params.id as string);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function create(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const user = await usersService.createUser(req.body);
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
}

export async function update(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const user = await usersService.updateUser(req.params.id as string, req.body);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function remove(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    await usersService.deleteUser(req.params.id as string, req.user!.userId);
    res.json({ message: "User deleted" });
  } catch (err) {
    next(err);
  }
}
