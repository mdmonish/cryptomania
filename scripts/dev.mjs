// Starts `netlify dev` for local development with this project's .env loaded.
//
// Why not plain `netlify dev`? When the project isn't a Git repo, the Netlify CLI
// walks up the folder tree to find the project root and can pick the wrong one
// (e.g. a stray package.json in your home folder). It then looks for functions
// and .env there. So we load .env ourselves and pass the functions folder
// explicitly, which works no matter where the CLI thinks the root is.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envFile = path.join(root, ".env");

if (existsSync(envFile)) {
  process.loadEnvFile(envFile); // Node 20.12+
} else {
  console.warn("⚠  No .env file found. Copy .env.example to .env and add COINSTATS_API_KEY.");
}

const child = spawn(
  "npx",
  ["--yes", "netlify-cli", "dev", "--functions", "netlify/functions"],
  { cwd: root, stdio: "inherit", env: process.env, shell: process.platform === "win32" }
);

child.on("exit", (code) => process.exit(code ?? 0));
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => child.kill(sig));
}
