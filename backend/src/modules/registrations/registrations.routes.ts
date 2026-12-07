import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../../middleware/auth";
import { authorize } from "../../middleware/rbac";
import { validate } from "../../middleware/validate";
import * as registrationsController from "./registrations.controller";

const router = Router();

const createRegistrationSchema = z.object({
  eventId: z.string().uuid("Invalid event ID"),
  participantId: z.string().uuid("Invalid participant ID"),
});

router.get("/event/:eventId", authenticate, registrationsController.getByEvent);
router.get("/:id/qr", authenticate, registrationsController.getQR);
router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  validate(createRegistrationSchema),
  registrationsController.create,
);
router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  registrationsController.remove,
);

export default router;
