const fs = require('fs');
const path = require('path');

const targetPath = path.join(__dirname, '..', 'frontend', 'src', 'pages', 'MarketIntelligencePage.jsx');
let code = fs.readFileSync(targetPath, 'utf8');

code = code.replace(
  'className="px-8 py-3.5 text-[11px] font-semibold tracking-[0.25em] uppercase border border-copper/50 text-copper bg-burgundy/20 hover:bg-burgundy/40 hover:border-copper transition-all duration-300 rounded-[4px]"',
  'className="btn-outline text-xs"'
);

code = code.replace(
  'activeFilter === f.key\n                      ? "border-copper text-copper bg-burgundy/40"\n                      : "border-[#E8DED2] text-[#5F5F5F] hover:border-copper/40 hover:text-ivory"',
  'activeFilter === f.key\n                      ? "border-[#B87333] text-[#B87333] bg-[#B87333]/15 font-semibold rounded-md shadow-xs"\n                      : "border-[#E8DED2] text-[#5F5F5F] bg-white hover:border-[#B87333] hover:text-[#1C1C1C] rounded-md"'
);

code = code.replace(
  'className="bg-white border border-[#E8DED2] p-8 sm:p-10"',
  'className="bg-white rounded-xl border border-[#E8DED2] p-8 sm:p-10 shadow-xs"'
);

code = code.replace(
  'className="luxury-card p-7 sm:p-8 group hover:bg-burgundy/15"',
  'className="luxury-card rounded-xl p-7 sm:p-8 group hover:border-[#B87333]"'
);

code = code.replace(
  'className="bg-white border border-[#E8DED2] p-7 sm:p-8 group"',
  'className="bg-white rounded-xl border border-[#E8DED2] p-7 sm:p-8 group shadow-xs hover:border-[#B87333]"'
);

code = code.replace(
  'className="bg-white border border-[#E8DED2] p-10 sm:p-12 text-center"',
  'className="bg-white rounded-xl border border-[#E8DED2] p-10 sm:p-12 text-center shadow-xs"'
);

fs.writeFileSync(targetPath, code, 'utf8');
console.log('MarketIntelligencePage.jsx updated successfully');

