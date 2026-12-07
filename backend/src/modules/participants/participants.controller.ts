import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../../middleware/auth";
import * as participantsService from "./participants.service";

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const search = req.query.search as string | undefined;
    const participants = await participantsService.getAllParticipants(search);
    res.json(participants);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const participant = await participantsService.getParticipantById(
      req.params.id as any,
    );
    res.json(participant);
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
    const participant = await participantsService.createParticipant(req.body);
    res.status(201).json(participant);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const participant = await participantsService.updateParticipant(
      req.params.id as any,
      req.body,
    );
    res.json(participant);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await participantsService.deleteParticipant(req.params.id as any);
    res.json({ message: "Participant deleted" });
  } catch (err) {
    next(err);
  }
}
