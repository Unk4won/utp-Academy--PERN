// Test loadEnvFile
import path from "node:path";
import fs from "node:fs";

// First, clear any existing password
delete process.env.PGPASSWORD;
delete process.env.DB_PASSWORD;

const ENV_PATH = "C:/Users/adrie/Downloads/utp-academia/server/.env";

console.log("Antes de loadEnvFile:");
console.log("PGPASSWORD:", process.env.PGPASSWORD);
console.log("DB_PASSWORD:", process.env.DB_PASSWORD);

try {
  process.loadEnvFile(ENV_PATH);
  console.log("\nDespués de loadEnvFile:");
  console.log("PGPASSWORD:", process.env.PGPASSWORD);
  console.log("DB_PASSWORD:", process.env.DB_PASSWORD);
} catch (error) {
  console.error("Error en loadEnvFile:", error.code, error.message);
}