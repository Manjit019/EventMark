import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../../middleware/auth";
import { authorize } from "../../middleware/rbac";
import { validate } from "../../middleware/validate";
import * as attendanceController from "./attendance.controller";

const router = Router();

const scanSchema = z.object({
  token: z.string().min(1, "Token is required"),
});

const manualSchema = z.object({
  registrationId: z.string().uuid("Invalid registration ID"),
});

router.get(
  "/stats",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  attendanceController.getDashboardStats,
);
router.get("/event/:eventId", authenticate, attendanceController.getByEvent);
router.get(
  "/event/:eventId/stats",
  authenticate,
  attendanceController.getEventStats,
);
router.get(
  "/event/:eventId/export",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  attendanceController.exportCSV,
);
router.post(
  "/scan",
  authenticate,
  validate(scanSchema),
  attendanceController.scan,
);
router.post(
  "/manual",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  validate(manualSchema),
  attendanceController.markManual,
);
router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  attendanceController.remove,
);

export default router;
