import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  // Server
  PORT: z.coerce.number().int().positive().default(3000),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  // PostgreSQL
  DATABASE_URL: z.string().min(1),

  // Authentication
  JWT_ACCESS: z.string().min(1),
  JWT_REFRESH: z.string().min(1),

  // Redis
  REDIS_HOST: z.string().min(1).default("127.0.0.1"),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().default(""),

  // CORS
  CORS_ORIGIN: z.string().min(1),

  // Rate Limiting
  RATE_LIMIT_APP_WINDOW_SECONDS: z.coerce.number().int().positive(),
  RATE_LIMIT_APP_MAX_REQUESTS: z.coerce.number().int().positive(),

  RATE_LIMIT_AUTH_WINDOW_SECONDS: z.coerce.number().int().positive(),
  RATE_LIMIT_AUTH_MAX_REQUESTS: z.coerce.number().int().positive(),

  RATE_LIMIT_UPLOAD_WINDOW_SECONDS: z.coerce.number().int().positive(),
  RATE_LIMIT_UPLOAD_MAX_REQUESTS: z.coerce.number().int().positive(),

  RATE_LIMIT_AI_WINDOW_SECONDS: z.coerce.number().int().positive(),
  RATE_LIMIT_AI_MAX_REQUESTS: z.coerce.number().int().positive(),

  RATE_LIMIT_CONVERSATION_WINDOW_SECONDS: z.coerce.number().int().positive(),
  RATE_LIMIT_CONVERSATION_MAX_REQUESTS: z.coerce.number().int().positive(),

  RATE_LIMIT_RETRIEVAL_WINDOW_SECONDS: z.coerce.number().int().positive(),
  RATE_LIMIT_RETRIEVAL_MAX_REQUESTS: z.coerce.number().int().positive(),

  RATE_LIMIT_ANSWER_WINDOW_SECONDS: z.coerce.number().int().positive(),
  RATE_LIMIT_ANSWER_MAX_REQUESTS: z.coerce.number().int().positive(),

  RATE_LIMIT_SHARING_WINDOW_SECONDS: z.coerce.number().int().positive(),
  RATE_LIMIT_SHARING_MAX_REQUESTS: z.coerce.number().int().positive(),

  RATE_LIMIT_PROFILE_WINDOW_SECONDS: z.coerce.number().int().positive(),
  RATE_LIMIT_PROFILE_MAX_REQUESTS: z.coerce.number().int().positive(),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment variables:");

  console.error(z.treeifyError(parsedEnv.error));

  process.exit(1);
}

export type ENV = z.infer<typeof envSchema>;

const env: ENV = parsedEnv.data;

export default env;