import { Router } from "express";
import { z } from "zod";
import { validate } from "../../middleware/validate";
import { authenticate } from "../../middleware/auth";
import * as authController from "./auth.controller";

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

router.post("/login", validate(loginSchema), authController.login);
router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);
router.get("/me", authenticate, authController.getMe);

export default router;
