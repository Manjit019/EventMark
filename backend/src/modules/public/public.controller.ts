import { Request, Response, NextFunction } from "express";
import * as svc from "./public.service";

export async function getEventBySlug(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const event = await svc.getPublicEventBySlug(req.params.slug as string);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) {
    next(err);
  }
}


export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const result = await svc.publicRegister(req.params.slug as string, req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}