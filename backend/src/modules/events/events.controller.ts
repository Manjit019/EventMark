import { Response, NextFunction } from "express";
import { AuthRequest } from "../../middleware/auth";
import * as eventsService from "./events.service";

export async function getAll(
  _req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const events = await eventsService.getAllEvents();
    res.json(events);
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
    const event = await eventsService.getEventById(req.params.id as any);
    res.json(event);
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
    const event = await eventsService.createEvent(req.body, req.user!.userId);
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
    const event = await eventsService.updateEvent(req.params.id as any, req.body);
    res.json(event);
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
    await eventsService.deleteEvent(req.params.id as any);
    res.json({ message: "Event deleted" });
  } catch (err) {
    next(err);
  }
}
