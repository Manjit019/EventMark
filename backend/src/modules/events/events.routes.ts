import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../../middleware/auth";
import { authorize } from "../../middleware/rbac";
import { validate } from "../../middleware/validate";
import { upload } from "../../utils/upload";
import * as eventsController from "./events.controller";

const router = Router();

const createEventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  date: z.string().min(1, "Date is required"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Start time must be HH:MM"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "End time must be HH:MM"),
  capacity: z.coerce
    .number()
    .int()
    .positive("Capacity must be a positive number"),
  status: z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"]).optional(),
  registrationOpen: z
    .string()
    .optional()
    .transform((val) => val === "true"),
  publicSlug: z.string().optional(),
  recurringFrequency: z.string().optional(),
  recurringInterval: z.coerce.number().optional(),
  recurringEndDate: z.string().optional(),
  categoryIds: z.string().optional(),
});


const updateEventSchema = createEventSchema.partial();

router.get("/", authenticate, eventsController.getAll);
router.get("/:id", authenticate, eventsController.getById);

router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  upload.single("coverImage"),
  validate(createEventSchema),
  eventsController.create,
);

router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  upload.single("coverImage"),
  validate(updateEventSchema),
  eventsController.update,
);

router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  eventsController.remove,
);

export default router;
