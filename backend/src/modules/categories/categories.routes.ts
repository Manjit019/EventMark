import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../../middleware/auth";
import { authorize } from "../../middleware/rbac";
import { validate } from "../../middleware/validate";
import * as ctrl from "./categories.controller";

const router = Router();

const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  color: z.string().optional(),
});

router.get("/", authenticate, ctrl.getAll);
router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  validate(categorySchema),
  ctrl.create,
);
router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "ADMIN"),
  validate(categorySchema.partial()),
  ctrl.update,
);
router.delete("/:id", authenticate, authorize("SUPER_ADMIN"), ctrl.remove);

export default router;
