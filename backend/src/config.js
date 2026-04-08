import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
};

if (!config.databaseUrl) {
  throw new Error("Missing DATABASE_URL in environment variables.");
}

if (!config.jwtSecret) {
  throw new Error("Missing JWT_SECRET in environment variables.");
}
