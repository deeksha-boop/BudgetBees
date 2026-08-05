import { Router } from "express";
import { body } from "express-validator";
import { protect } from "../middleware/auth.js";
import { getProgress, updateProgress } from "../controllers/progress.js";

const router = Router();

router.use(protect);

router.get("/", getProgress);

router.put(
  "/",
  [
    body("xpDelta").optional().isNumeric().withMessage("xpDelta must be a number."),
    body("coinsDelta").optional().isNumeric().withMessage("coinsDelta must be a number."),
  ],
  updateProgress
);

export default router;
