import { validationResult } from "express-validator";
import { prisma } from "../config/db.js";

// GET /api/user/profile
export async function getProfile(req, res, next) {
  try {
    res.json({ user: req.user });
  } catch (err) {
    next(err);
  }
}

// PUT /api/user/profile
export async function updateProfile(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { name, avatar, salary } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (avatar !== undefined) updates.avatar = avatar;
    if (salary !== undefined) updates.salary = Math.max(0, Number(salary) || 0);

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updates
    });

    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  } catch (err) {
    next(err);
  }
}
