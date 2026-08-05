import { Router } from "express";
import { body } from "express-validator";
import { protect } from "../middleware/auth.js";
import {
  survivalStart,
  survivalChoice,
  lifeStart,
  lifeChoice,
  investCalculate,
} from "../controllers/game.js";

const router = Router();

router.use(protect);

// Survival game
router.post("/survival/start", survivalStart);
router.post(
  "/survival/choice",
  [
    body("sessionId").notEmpty().withMessage("sessionId is required."),
    body("choiceId").notEmpty().withMessage("choiceId is required."),
  ],
  survivalChoice
);

// Life Decision game
router.post("/life/start", lifeStart);
router.post(
  "/life/choice",
  [
    body("sessionId").notEmpty().withMessage("sessionId is required."),
    body("choiceId").notEmpty().withMessage("choiceId is required."),
  ],
  lifeChoice
);

// Investment simulator
router.post(
  "/invest/calculate",
  [body("type").notEmpty().withMessage("Investment type is required.")],
  investCalculate
);

export default router;
