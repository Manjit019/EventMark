import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../../middleware/auth";
import * as registrationsService from "./registrations.service";

export async function getByEvent(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const registrations = await registrationsService.getRegistrationsByEvent(
      req.params.eventId as any,
    );
    res.json(registrations);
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
    const { eventId, participantId } = req.body;
    const registration = await registrationsService.createRegistration(
      eventId,
      participantId,
      req.user!.userId,
    );
    res.status(201).json(registration);
  } catch (err) {
    next(err);
  }
}

export async function getQR(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await registrationsService.getRegistrationQR(req.params.id as any  );
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await registrationsService.deleteRegistration(req.params.id as any);
    res.json({ message: "Registration removed" });
  } catch (err) {
    next(err);
  }
}
