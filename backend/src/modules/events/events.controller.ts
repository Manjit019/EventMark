import { Response, NextFunction } from "express";
import { AuthRequest } from "../../middleware/auth";
import * as eventsService from "./events.service";

export async function getAll(
  _req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(await eventsService.getAllEvents());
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
    res.json(await eventsService.getEventById(req.params.id as string));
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
    const coverImage = req.file ? `/uploads/${req.file.filename}` : undefined;
    const categoryIds = req.body.categoryIds
      ? JSON.parse(req.body.categoryIds)
      : undefined;
    const event = await eventsService.createEvent(
      {
        ...req.body,
        ...(coverImage && { coverImage }),
        ...(categoryIds && { categoryIds }),
      },
      req.user!.userId,
    );
    res.status(201).json(event);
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
    const coverImage = req.file ? `/uploads/${req.file.filename}` : undefined;
    const categoryIds = req.body.categoryIds
      ? JSON.parse(req.body.categoryIds)
      : undefined;
    res.json(
      await eventsService.updateEvent(req.params.id as string, {
        ...req.body,
        ...(coverImage && { coverImage }),
        ...(categoryIds !== undefined && { categoryIds }),
      }),
    );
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
    await eventsService.deleteEvent(req.params.id as string );
    res.json({ message: "Event deleted" });
  } catch (err) {
    next(err);
  }
}
