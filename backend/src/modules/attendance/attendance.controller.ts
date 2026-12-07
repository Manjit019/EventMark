import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../../middleware/auth";
import * as attendanceService from "./attendance.service";

export async function scan(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const { token } = req.body;
    const result = await attendanceService.scanAttendance(
      token,
      req.user!.userId,
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function markManual(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const { registrationId } = req.body;
    const result = await attendanceService.markManual(
      registrationId,
      req.user!.userId,
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await attendanceService.removeAttendance(req.params.id as string);
    res.json({ message: "Attendance record removed" });
  } catch (err) {
    next(err);
  }
}

export async function getByEvent(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { method, search } = req.query as {
      method?: string;
      search?: string;
    };
    const records = await attendanceService.getAttendanceByEvent(
      req.params.eventId as string,
      { method, search },
    );
    res.json(records);
  } catch (err) {
    next(err);
  }
}

export async function getEventStats(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const stats = await attendanceService.getEventStats(req.params.eventId as string);
    res.json(stats);
  } catch (err) {
    next(err);
  }
}

export async function getDashboardStats(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const stats = await attendanceService.getDashboardStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
}

export async function exportCSV(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const csv = await attendanceService.exportAttendanceCSV(req.params.eventId as string);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="attendance-${req.params.eventId}.csv"`,
    );
    res.send(csv);
  } catch (err) {
    next(err);
  }
}
