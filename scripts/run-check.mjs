import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "verify";
const runner = fileURLToPath(new URL("../../directory-sites-docs/shared/site-verify-runner.mjs", import.meta.url));
const pw = fileURLToPath(new URL("../node_modules/playwright-core", import.meta.url));
const origin = process.env.SITE_ORIGIN || "https://fleetcormorant.windseed.app";

const opts =
  mode === "integration"
    ? [
        "--search-term", "Tailscale",
        "--card-selector", "article.fc-card",
        "--compare-btn", "Compare",
        "--compare-bar", "Open comparison",
        "--extra-route", "/tools/tailscale",
        "--notfound-link", "Return to directory",
        "--playwright-path", pw,
      ]
    : [
        "--product-id", "fleet-cormorant-dir",
        "--brand", "FleetCormorant",
        "--routes", "/,/zh,/ja,/de,/compare,/compare/jamf-pro-vs-hexnode,/budget,/budget/mdm-50devices-3techs-annual,/guides,/guides/mdm-and-rmm-per-device-vs-per-tech-pricing-2026,/pricing,/export,/submit,/account,/privacy,/terms,/refund,/media-credits,/tools/tailscale,/tools/splashtop,/tools/hexnode,/tools/bitwarden-biz",
      ];

const result = spawnSync(process.execPath, [runner, mode, "--origin", origin, ...opts, ...process.argv.slice(3)], { stdio: "inherit" });
process.exit(result.status ?? 1);
