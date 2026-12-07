import { Router } from "express";
import * as ctrl from "./public.controller";

const router = Router();
router.get("/events/:slug", ctrl.getEventBySlug);
export default router;
