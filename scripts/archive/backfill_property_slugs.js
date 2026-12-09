/**
 * One-off backfill script: generates SEO-friendly `slug` values
 * (`project_name` + `location || city`, lowercase ASCII, hyphens only)
 * for all existing documents in `properties` and local `seedProperties.json`.
 *
 * Usage: node scripts/backfill_property_slugs.js
 */
const fs = require("fs");
const path = require("path");
const { connectToDatabase, getDb } = require("../backend/node/db");

function slugify(text) {
  if (!text) return "property";
  const s = String(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s.substring(0, 120) || "property";
}

function buildPropertyBaseSlug(prop) {
  const raw = [prop.project_name, prop.location || prop.city]
    .filter(Boolean)
    .join(" ")
    .trim();
  return slugify(raw || "property");
}

function allocateUniqueSlug(base, usedSet) {
  let candidate = base || "property";
  let n = 2;
  while (usedSet.has(candidate)) {
    candidate = `${base}-${n}`;
    n++;
  }
  usedSet.add(candidate);
  return candidate;
}

async function run() {
  await connectToDatabase();
  const db = getDb();
  const col = db.collection("properties");

  const docs = await col
    .find({}, { sort: { created_at: 1, _id: 1 } })
    .toArray();

  const usedSlugs = new Set();
  for (const d of docs) {
    if (typeof d.slug === "string" && d.slug.trim()) {
      usedSlugs.add(d.slug.trim());
    }
  }

  let updatedCount = 0;
  const idToSlug = new Map();

  for (const d of docs) {
    const idStr = String(d._id);
    let slug = typeof d.slug === "string" ? d.slug.trim() : "";
    if (!slug) {
      const base = buildPropertyBaseSlug(d);
      slug = allocateUniqueSlug(base, usedSlugs);
      await col.updateOne({ _id: d._id }, { $set: { slug } });
      updatedCount++;
      console.log(`Backfilled DB: ${idStr} (${d.project_name}) -> ${slug}`);
    }
    idToSlug.set(idStr, slug);
  }

  console.log(`MongoDB backfill complete: ${updatedCount} updated, ${docs.length} total properties.`);

  // Sync slugs into local seedProperties.json
  const seedPaths = [
    path.resolve(__dirname, "../frontend/src/data/seedProperties.json"),
  ];

  for (const sp of seedPaths) {
    if (!fs.existsSync(sp)) continue;
    const list = JSON.parse(fs.readFileSync(sp, "utf8"));
    const seedUsed = new Set(usedSlugs);
    const updatedList = list.map((item) => {
      const dbSlug = item.id ? idToSlug.get(String(item.id)) : null;
      if (dbSlug) {
        return { ...item, slug: dbSlug };
      }
      if (item.slug && String(item.slug).trim()) {
        return item;
      }
      return {
        ...item,
        slug: allocateUniqueSlug(buildPropertyBaseSlug(item), seedUsed),
      };
    });
    fs.writeFileSync(sp, JSON.stringify(updatedList), "utf8");
    console.log(`Updated seed file: ${sp} (${updatedList.length} records)`);
  }

  // Print Town Square if present for internal link verification
  if (idToSlug.has("6a2bb1d521559a810744d29f")) {
    console.log("Town Square slug:", idToSlug.get("6a2bb1d521559a810744d29f"));
  }
  process.exit(0);
}

run().catch((err) => {
  console.error("Backfill failed:", err);
  process.exit(1);
});
