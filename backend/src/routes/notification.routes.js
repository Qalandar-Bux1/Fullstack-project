import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import { pool } from "../db.js";
import { idParamSchema, notificationReadSchema, parseSchema } from "../validation/schemas.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT ah.id, ah.campaign_id, ah.user_id, ah.alert_type, ah.message,
              ah.metric_value, ah.threshold_value, ah.is_read, ah.created_at,
              c.name AS campaign_name
       FROM alert_history ah
       LEFT JOIN campaigns c ON c.id = ah.campaign_id
       WHERE ah.user_id = $1
       ORDER BY ah.created_at DESC
       LIMIT 100`,
      [req.user.sub]
    );

    const unreadResult = await pool.query(
      `SELECT COUNT(*)::int AS unread_count
       FROM alert_history
       WHERE user_id = $1 AND is_read = FALSE`,
      [req.user.sub]
    );

    return res.json({
      data: result.rows,
      unread_count: unreadResult.rows[0].unread_count,
    });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id/read", async (req, res, next) => {
  try {
    const params = parseSchema(idParamSchema, req.params);
    const body = parseSchema(notificationReadSchema, req.body || {});

    const result = await pool.query(
      `UPDATE alert_history
       SET is_read = $1
       WHERE id = $2 AND user_id = $3
       RETURNING id, is_read, created_at`,
      [body.is_read, params.id, req.user.sub]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Notification not found" });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
});

export default router;
