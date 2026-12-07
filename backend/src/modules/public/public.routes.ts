import { Router } from "express";
import { z } from "zod";
import { validate } from "../../middleware/validate";
import * as ctrl from "./public.controller";

const router = Router();

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().optional(),
  organization: z.string().optional(),
  fieldResponses: z
    .array(z.object({ customFieldId: z.string(), value: z.string() }))
    .optional(),
});

router.get("/events/:slug", ctrl.getEventBySlug);
router.post("/events/:slug/register", validate(registerSchema), ctrl.register);

export default router;
