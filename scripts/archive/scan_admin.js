const fs = require('fs');
const path = require('path');

function scan(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      scan(p);
    } else if (f.endsWith('.jsx')) {
      const c = fs.readFileSync(p, 'utf8');
      const mCharcoal = (c.match(/bg-charcoal/g) || []).length;
      const mIvory = (c.match(/text-ivory/g) || []).length;
      const mHex = (c.match(/#180509|#160408|#0E0305|#120306/g) || []).length;
      if (mCharcoal || mIvory || mHex) {
        console.log(p + ': charcoal=' + mCharcoal + ', ivory=' + mIvory + ', hexBurgundy=' + mHex);
      }
    }
  }
}

scan('frontend/src/pages/admin');
scan('frontend/src/components/admin');
scan('frontend/src/layouts');

