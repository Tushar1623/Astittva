const fs = require('fs');
const path = require('path');
const ex = new Set(['node_modules', '.git', 'build', 'dist', '.image_cache', 'tmp', '.system_generated']);

function findPatterns(dir) {
  for (const f of fs.readdirSync(dir)) {
    if (ex.has(f)) continue;
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      findPatterns(p);
    } else if (/\.(js|jsx|json|html|py|md|txt)$/i.test(f)) {
      const c = fs.readFileSync(p, 'utf8');
      const m = c.match(/(?:WBRERA|HIRA|RERA)[^\s"'<>,;()]+/gi);
      if (m) {
        const unique = Array.from(new Set(m)).filter(x => x.length > 4);
        if (unique.length > 0) {
          console.log(p + ': ' + unique.join(', '));
        }
      }
    }
  }
}
findPatterns('.');
