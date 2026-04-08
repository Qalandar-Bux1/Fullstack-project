import bcrypt from "bcryptjs";
import express from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { pool } from "../db.js";
import { loginSchema, signupSchema, parseSchema } from "../validation/schemas.js";

const router = express.Router();

router.post("/login", async (req, res, next) => {
  try {
    const body = parseSchema(loginSchema, req.body);

    const result = await pool.query(
      `SELECT id, email, password_hash, full_name
       FROM users
       WHERE email = $1`,
      [body.email]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = result.rows[0];
    const isPasswordValid = await bcrypt.compare(body.password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { sub: user.id, email: user.email, full_name: user.full_name },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    return res.json({
      access_token: token,
      token_type: "Bearer",
      expires_in: config.jwtExpiresIn,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/signup", async (req, res, next) => {
  try {
    const body = parseSchema(signupSchema, req.body);

    // Check if email already exists
    const existingUser = await pool.query(
      `SELECT id FROM users WHERE email = $1 AND deleted_at IS NULL`,
      [body.email]
    );

    if (existingUser.rowCount > 0) {
      return res.status(409).json({ message: "Email already registered" });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(body.password, 10);

    // Create new user
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING id, email, full_name`,
      [body.email, passwordHash, body.full_name]
    );

    const user = result.rows[0];

    // Create JWT token
    const token = jwt.sign(
      { sub: user.id, email: user.email, full_name: user.full_name },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    return res.status(201).json({
      access_token: token,
      token_type: "Bearer",
      expires_in: config.jwtExpiresIn,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
      },
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
