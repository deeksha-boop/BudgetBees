import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { getBadges, unlockBadge } from "../controllers/badge.js";

const router = Router();

router.use(protect);

router.get("/", getBadges);
router.post("/unlock", unlockBadge);

export default router;
