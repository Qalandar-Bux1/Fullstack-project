import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import { pool } from "../db.js";
import {
  alertRuleSchema,
  campaignBodySchema,
  campaignQuerySchema,
  idParamSchema,
  parseSchema,
} from "../validation/schemas.js";
import { evaluateCampaignAlerts } from "../notificationEngine.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", async (req, res, next) => {
  try {
    const query = parseSchema(campaignQuerySchema, req.query);
    const offset = (query.page - 1) * query.limit;

    const filters = ["deleted_at IS NULL"];
    const values = [];

    if (query.status) {
      values.push(query.status);
      filters.push(`status = $${values.length}`);
    }

    if (query.client) {
      values.push(query.client);
      filters.push(`client ILIKE $${values.length}`);
      values[values.length - 1] = `%${query.client}%`;
    }

    if (query.search) {
      values.push(`%${query.search}%`);
      filters.push(`(name ILIKE $${values.length} OR client ILIKE $${values.length})`);
    }

    const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

    const totalResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM campaigns ${whereClause}`,
      values
    );

    values.push(query.limit);
    values.push(offset);

    const campaignsResult = await pool.query(
      `SELECT id, name, client, status, budget, spend, impressions, clicks,
              conversions, revenue, start_date, end_date, created_at, updated_at
       FROM campaigns
       ${whereClause}
       ORDER BY ${query.sort_by} ${query.sort_order}
       LIMIT $${values.length - 1}
       OFFSET $${values.length}`,
      values
    );

    return res.json({
      data: campaignsResult.rows,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: totalResult.rows[0].total,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const body = parseSchema(campaignBodySchema, req.body);

    const result = await pool.query(
      `INSERT INTO campaigns
        (name, client, status, budget, spend, impressions, clicks, conversions, revenue, start_date, end_date)
       VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        body.name,
        body.client,
        body.status,
        body.budget,
        body.spend,
        body.impressions,
        body.clicks,
        body.conversions,
        body.revenue,
        body.start_date,
        body.end_date ?? null,
      ]
    );

    await evaluateCampaignAlerts(result.rows[0], req.user.sub);

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const params = parseSchema(idParamSchema, req.params);

    const result = await pool.query(
      `SELECT id, name, client, status, budget, spend, impressions, clicks,
              conversions, revenue, start_date, end_date, created_at, updated_at, deleted_at
       FROM campaigns
       WHERE id = $1 AND deleted_at IS NULL`,
      [params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const params = parseSchema(idParamSchema, req.params);
    const body = parseSchema(campaignBodySchema, req.body);

    const result = await pool.query(
      `UPDATE campaigns
       SET name = $1,
           client = $2,
           status = $3,
           budget = $4,
           spend = $5,
           impressions = $6,
           clicks = $7,
           conversions = $8,
           revenue = $9,
           start_date = $10,
           end_date = $11
       WHERE id = $12 AND deleted_at IS NULL
       RETURNING *`,
      [
        body.name,
        body.client,
        body.status,
        body.budget,
        body.spend,
        body.impressions,
        body.clicks,
        body.conversions,
        body.revenue,
        body.start_date,
        body.end_date ?? null,
        params.id,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    await evaluateCampaignAlerts(result.rows[0], req.user.sub);

    return res.json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.get("/:id/alert-rules", async (req, res, next) => {
  try {
    const params = parseSchema(idParamSchema, req.params);

    const campaignResult = await pool.query(
      `SELECT id FROM campaigns WHERE id = $1 AND deleted_at IS NULL`,
      [params.id]
    );

    if (campaignResult.rowCount === 0) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    const existingRule = await pool.query(
      `SELECT id, campaign_id, ctr_min_threshold, budget_spend_threshold_pct, enabled
       FROM alert_rules
       WHERE campaign_id = $1`,
      [params.id]
    );

    if (existingRule.rowCount > 0) {
      return res.json(existingRule.rows[0]);
    }

    const created = await pool.query(
      `INSERT INTO alert_rules (campaign_id)
       VALUES ($1)
       RETURNING id, campaign_id, ctr_min_threshold, budget_spend_threshold_pct, enabled`,
      [params.id]
    );

    return res.json(created.rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.put("/:id/alert-rules", async (req, res, next) => {
  try {
    const params = parseSchema(idParamSchema, req.params);
    const body = parseSchema(alertRuleSchema, req.body);

    const campaignResult = await pool.query(
      `SELECT * FROM campaigns WHERE id = $1 AND deleted_at IS NULL`,
      [params.id]
    );

    if (campaignResult.rowCount === 0) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    const result = await pool.query(
      `INSERT INTO alert_rules (campaign_id, ctr_min_threshold, budget_spend_threshold_pct, enabled)
       VALUES ($1, $2, $3, COALESCE($4, TRUE))
       ON CONFLICT (campaign_id)
       DO UPDATE SET
         ctr_min_threshold = EXCLUDED.ctr_min_threshold,
         budget_spend_threshold_pct = EXCLUDED.budget_spend_threshold_pct,
         enabled = EXCLUDED.enabled
       RETURNING id, campaign_id, ctr_min_threshold, budget_spend_threshold_pct, enabled, updated_at`,
      [
        params.id,
        body.ctr_min_threshold,
        body.budget_spend_threshold_pct,
        body.enabled ?? true,
      ]
    );

    await evaluateCampaignAlerts(campaignResult.rows[0], req.user.sub);

    return res.json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
});

router.get("/analytics/top-roas", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT 
        id,
        name,
        client,
        status,
        budget,
        spend,
        impressions,
        clicks,
        conversions,
        revenue,
        start_date,
        end_date,
        created_at,
        updated_at,
        CASE 
          WHEN spend > 0 THEN ROUND((revenue / spend)::numeric, 2)
          ELSE 0
        END as roas
       FROM campaigns
       WHERE deleted_at IS NULL
       ORDER BY 
         CASE 
           WHEN spend > 0 THEN (revenue / spend)
           ELSE 0
         END DESC
       LIMIT 10`
    );

    return res.json({
      data: result.rows,
      total: result.rowCount,
    });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const params = parseSchema(idParamSchema, req.params);

    const result = await pool.query(
      `UPDATE campaigns
       SET deleted_at = NOW()
       WHERE id = $1 AND deleted_at IS NULL
       RETURNING id, deleted_at`,
      [params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    return res.json({
      message: "Campaign soft deleted",
      campaign: result.rows[0],
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
