import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../../middleware/auth";
import { authorize } from "../../middleware/rbac";
import { validate } from "../../middleware/validate";
import * as usersController from "./users.controller";

const router = Router();

const createUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "STAFF"]),
});

const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "STAFF"]).optional(),
});

router.get("/", authenticate, authorize("SUPER_ADMIN"), usersController.getAll);
router.get(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  usersController.getById,
);
router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN"),
  validate(createUserSchema),
  usersController.create,
);
router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  validate(updateUserSchema),
  usersController.update,
);
router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN"),
  usersController.remove,
);

export default router;
