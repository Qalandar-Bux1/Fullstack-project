import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email must be valid"),
  password: z.string().min(1, "Password is required"),
});

export const signupSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters").max(255),
  email: z.string().email("Email must be valid"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const campaignBodySchema = z.object({
  name: z.string().min(2, "Name is required"),
  client: z.string().min(2, "Client is required"),
  status: z.enum(["active", "paused", "ended", "draft"]),
  budget: z.number({ invalid_type_error: "Budget must be a number" }).nonnegative(),
  spend: z.number({ invalid_type_error: "Spend must be a number" }).nonnegative(),
  impressions: z.number({ invalid_type_error: "Impressions must be a number" }).int().nonnegative(),
  clicks: z.number({ invalid_type_error: "Clicks must be a number" }).int().nonnegative(),
  conversions: z.number({ invalid_type_error: "Conversions must be a number" }).int().nonnegative(),
  revenue: z.number({ invalid_type_error: "Revenue must be a number" }).nonnegative(),
  start_date: z.string().date("start_date must be in YYYY-MM-DD format"),
  end_date: z.string().date("end_date must be in YYYY-MM-DD format").nullable().optional(),
});

export const campaignQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: z.enum(["active", "paused", "ended", "draft"]).optional(),
  client: z.string().optional(),
  search: z.string().optional(),
  sort_by: z
    .enum([
      "name",
      "client",
      "status",
      "budget",
      "spend",
      "impressions",
      "clicks",
      "conversions",
      "revenue",
      "start_date",
      "created_at",
      "updated_at",
    ])
    .default("created_at"),
  sort_order: z.enum(["asc", "desc"]).default("desc"),
});

export const idParamSchema = z.object({
  id: z.string().uuid("Campaign id must be a valid UUID"),
});

export const alertRuleSchema = z.object({
  ctr_min_threshold: z
    .number({ invalid_type_error: "ctr_min_threshold must be a number" })
    .min(0)
    .max(100),
  budget_spend_threshold_pct: z
    .number({ invalid_type_error: "budget_spend_threshold_pct must be a number" })
    .min(0)
    .max(1000),
  enabled: z.boolean().optional(),
});

export const notificationReadSchema = z.object({
  is_read: z.boolean().default(true),
});

export function parseSchema(schema, value) {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    const error = new Error("Validation failed");
    error.status = 400;
    error.details = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    throw error;
  }
  return parsed.data;
}
