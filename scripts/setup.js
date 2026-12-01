// Local setup that runs automatically after `npm install`.
// 1. Creates .env from .example.env (only if .env doesn't exist yet)
// 2. Fills JWT_SECRET with a random value (only if it's empty)
// 3. Runs database migrations (SQLite by default, no Docker needed)
// Safe to run more than once: `npm run setup`

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const root = path.resolve(__dirname, "..");
const envPath = path.join(root, ".env");
const examplePath = path.join(root, ".example.env");

function ensureEnvFile() {
  if (fs.existsSync(envPath)) {
    console.log("[setup] .env already exists, keeping it");
    return;
  }
  fs.copyFileSync(examplePath, envPath);
  console.log("[setup] created .env from .example.env");
}

function ensureJwtSecret() {
  const content = fs.readFileSync(envPath, "utf8");
  if (/^JWT_SECRET=\S+/m.test(content)) {
    console.log("[setup] JWT_SECRET already set");
    return;
  }
  const secret = crypto.randomBytes(32).toString("hex");
  const updated = /^JWT_SECRET=.*$/m.test(content)
    ? content.replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${secret}`)
    : `${content.trimEnd()}\nJWT_SECRET=${secret}\n`;
  fs.writeFileSync(envPath, updated);
  console.log("[setup] generated a random JWT_SECRET");
}

async function migrate() {
  process.chdir(root);
  const knex = require("knex")(require(path.join(root, "knexfile.js")));
  try {
    const [, applied] = await knex.migrate.latest();
    console.log(`[setup] database ready (${applied.length} new migrations applied)`);
  } finally {
    await knex.destroy();
  }
}

(async () => {
  try {
    ensureEnvFile();
    ensureJwtSecret();
    await migrate();
    console.log("[setup] done. Start the app with: npm run dev  ->  http://localhost:3000");
  } catch (error) {
    console.error("[setup] failed:", error.message);
    console.error("[setup] you can retry with: npm run setup");
    process.exitCode = 1;
  }
})();
