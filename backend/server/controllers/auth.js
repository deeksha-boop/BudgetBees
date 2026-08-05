import jwt from "jsonwebtoken";
import { validationResult } from "express-validator";
import bcrypt from "bcrypt";
import { prisma } from "../config/db.js";

const SALT_ROUNDS = 12;

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// POST /api/auth/register
export async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { name, email, password } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await prisma.user.create({ 
      data: { 
        name, 
        email, 
        password: hashedPassword 
      } 
    });

    // Bootstrap a progress document for the new user
    await prisma.progress.create({ data: { userId: user.id } });

    const token = signToken(user.id);
    
    // Omit password from response
    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json({ token, user: userWithoutPassword });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Update streak
    const progress = await prisma.progress.findUnique({ where: { userId: user.id } });
    if (progress) {
      const now = new Date();
      const lastLogin = new Date(progress.lastLogin);
      const daysSince = Math.floor((now - lastLogin) / 86_400_000);

      let newStreak = progress.streak;
      if (daysSince === 1) {
        newStreak += 1;
      } else if (daysSince > 1) {
        newStreak = 1;
      }

      await prisma.progress.update({
        where: { userId: user.id },
        data: {
          streak: newStreak,
          lastLogin: now,
        }
      });
    }

    const token = signToken(user.id);
    
    // Omit password from response
    const { password: _, ...userWithoutPassword } = user;
    res.json({ token, user: userWithoutPassword });
  } catch (err) {
    next(err);
  }
}
