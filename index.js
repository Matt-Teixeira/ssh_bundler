("use strict");
require("dotenv").config();
const db = require("./db/pgPool");
const fs = require("fs/promises");
const path = require("path");

async function bundleSshConfig(where_to_bundle, key_ref) {
  if (!where_to_bundle || !key_ref) {
    throw new Error("Usage: node index.js bundle <bundle_path> <key_ref>");
  }

  console.log(`Bundling SSH config to: ${where_to_bundle}`);

  const rows = await db.any(
    "SELECT system_id, mmb_ip FROM config.acquisition WHERE mmb_ip IS NOT NULL"
  );

  if (!rows.length) {
    console.log("No rows returned; nothing to bundle.");
    return;
  }

  const validRows = rows.filter((row) => row.system_id && row.mmb_ip);
  if (!validRows.length) {
    console.log("No rows contained both system_id and mmb_ip; nothing to bundle.");
    return;
  }

  await fs.mkdir(where_to_bundle, { recursive: true, mode: 0o770 });
  await fs.chmod(where_to_bundle, 0o770);
  const configPath = path.join(where_to_bundle, "config");

  const configBody = validRows
    .map(
      (row) =>
        `Host ${row.system_id} ${row.mmb_ip}\n    User avante\n    IdentityFile ~/.ssh/${key_ref}\n    IdentitiesOnly yes` // \n    StrictHostKeyChecking no
    )
    .join("\n\n")
    .concat("\n");

  await fs.writeFile(configPath, configBody, { encoding: "utf8", mode: 0o640 });
  await fs.chmod(configPath, 0o640);
  console.log(`Wrote SSH config for ${validRows.length} host(s) to ${configPath}`);
}

async function main() {
  const [command, ...args] = process.argv.slice(2);

  try {
    switch (command) {
      case "bundle": {
        const [where_to_bundle, key_ref] = args;
        await bundleSshConfig(where_to_bundle, key_ref);
        break;
      }
      default:
        console.error("Unknown or missing command.");
        console.error("Usage: node index.js bundle <bundle_path> <key_ref>");
        process.exit(1);
    }
  } catch (err) {
    console.error("Failed to build SSH config:", err);
    process.exit(1);
  }
}

main();

module.exports = { bundleSshConfig };
