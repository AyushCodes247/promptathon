import { defineConfig } from "drizzle-kit";
import env from "./src/configs/env.config.js";

export default defineConfig({
    out: "./drizzle",
    schema: "./src/schemas/schema.ts",
    dialect: "postgresql",
    dbCredentials : {
        url: env.DATABASE_URL
    }
});