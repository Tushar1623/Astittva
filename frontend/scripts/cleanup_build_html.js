/**
 * Purpose: Build pre-step removing stale flat `<route>.html` files inside `frontend/build/` that have a matching `<route>/` folder.
 * Inputs: Existing HTML files under `frontend/build/`.
 * Writes to source: No (deletes stale files in `frontend/build/` output directory only).
 * Writes to DB: No.
 */
const fs = require("fs");
const path = require("path");

function cleanupStaleHtml(buildDir) {
  if (!fs.existsSync(buildDir)) return 0;
  let removed = 0;

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (
        entry.name.endsWith(".html") &&
        entry.name !== "index.html" &&
        entry.name !== "404.html" &&
        entry.name !== "admin_auth_bridge.html"
      ) {
        const matchingDir = fullPath.slice(0, -5);
        if (fs.existsSync(matchingDir) && fs.statSync(matchingDir).isDirectory()) {
          fs.unlinkSync(fullPath);
          removed++;
        }
      }
    }
  }

  walk(buildDir);
  return removed;
}

if (require.main === module) {
  const buildDir = path.resolve(__dirname, "../build");
  const count = cleanupStaleHtml(buildDir);
  if (count > 0) {
    console.log(`[Build Cleanup] Removed ${count} stale flat .html file(s) in ${buildDir}`);
  }
}

module.exports = { cleanupStaleHtml };
