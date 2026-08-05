import { Router } from "express";
import { body } from "express-validator";
import { protect } from "../middleware/auth.js";
import { getProfile, updateProfile } from "../controllers/user.js";

const router = Router();

router.use(protect);

router.get("/profile", getProfile);

router.put(
  "/profile",
  [
    body("name").optional().trim().notEmpty().withMessage("Name cannot be empty."),
    body("salary").optional().isNumeric().withMessage("Salary must be a number."),
  ],
  updateProfile
);

export default router;
