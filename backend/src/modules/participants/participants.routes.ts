import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../../middleware/auth";
import { authorize } from "../../middleware/rbac";
import { validate } from "../../middleware/validate";
import * as participantsController from "./participants.controller";

const router = Router();

const createParticipantSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  organization: z.string().optional(),
});

const updateParticipantSchema = createParticipantSchema.partial();

router.get("/", authenticate, participantsController.getAll);
router.get("/:id", authenticate, participantsController.getById);
router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  validate(createParticipantSchema),
  participantsController.create,
);
router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  validate(updateParticipantSchema),
  participantsController.update,
);
router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  participantsController.remove,
);

export default router;
