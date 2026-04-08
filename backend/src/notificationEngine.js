import { pool } from "./db.js";

let ioInstance = null;

export function setNotificationIO(io) {
  ioInstance = io;
}

function computeMetrics(campaign) {
  const impressions = Number(campaign.impressions || 0);
  const clicks = Number(campaign.clicks || 0);
  const budget = Number(campaign.budget || 0);
  const spend = Number(campaign.spend || 0);

  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
  const budgetSpendPct = budget > 0 ? (spend / budget) * 100 : 0;

  return { ctr, budgetSpendPct };
}

async function fetchRule(campaignId) {
  const result = await pool.query(
    `SELECT id, campaign_id, ctr_min_threshold, budget_spend_threshold_pct, enabled
     FROM alert_rules
     WHERE campaign_id = $1`,
    [campaignId]
  );

  if (result.rowCount > 0) {
    return result.rows[0];
  }

  const inserted = await pool.query(
    `INSERT INTO alert_rules (campaign_id)
     VALUES ($1)
     RETURNING id, campaign_id, ctr_min_threshold, budget_spend_threshold_pct, enabled`,
    [campaignId]
  );

  return inserted.rows[0];
}

async function hasRecentAlert(campaignId, alertType) {
  const result = await pool.query(
    `SELECT id
     FROM alert_history
     WHERE campaign_id = $1
       AND alert_type = $2
       AND created_at >= NOW() - INTERVAL '30 minutes'
     LIMIT 1`,
    [campaignId, alertType]
  );

  return result.rowCount > 0;
}

async function insertAlert({ campaignId, userId, alertType, message, metricValue, thresholdValue }) {
  const result = await pool.query(
    `INSERT INTO alert_history (campaign_id, user_id, alert_type, message, metric_value, threshold_value)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, campaign_id, user_id, alert_type, message, metric_value, threshold_value, is_read, created_at`,
    [campaignId, userId, alertType, message, metricValue, thresholdValue]
  );

  return result.rows[0];
}

function emitNotification(userId, alert) {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId}`).emit("notification:new", alert);
}

export async function evaluateCampaignAlerts(campaign, userId) {
  const campaignId = campaign.id;
  if (!campaignId) return;

  const rule = await fetchRule(campaignId);
  if (!rule.enabled) return;

  const metrics = computeMetrics(campaign);

  if (metrics.ctr < Number(rule.ctr_min_threshold)) {
    const exists = await hasRecentAlert(campaignId, "ctr_low");
    if (!exists) {
      const alert = await insertAlert({
        campaignId,
        userId,
        alertType: "ctr_low",
        message: `CTR dropped to ${metrics.ctr.toFixed(2)}% (threshold ${Number(
          rule.ctr_min_threshold
        ).toFixed(2)}%)`,
        metricValue: metrics.ctr,
        thresholdValue: Number(rule.ctr_min_threshold),
      });
      emitNotification(userId, alert);
    }
  }

  if (metrics.budgetSpendPct > Number(rule.budget_spend_threshold_pct)) {
    const exists = await hasRecentAlert(campaignId, "budget_spend_high");
    if (!exists) {
      const alert = await insertAlert({
        campaignId,
        userId,
        alertType: "budget_spend_high",
        message: `Budget spend reached ${metrics.budgetSpendPct.toFixed(2)}% (threshold ${Number(
          rule.budget_spend_threshold_pct
        ).toFixed(2)}%)`,
        metricValue: metrics.budgetSpendPct,
        thresholdValue: Number(rule.budget_spend_threshold_pct),
      });
      emitNotification(userId, alert);
    }
  }
}
