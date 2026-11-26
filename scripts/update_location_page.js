const fs = require('fs');
const path = require('path');

const targetPath = path.join(__dirname, '..', 'frontend', 'src', 'pages', 'LocationDetailPage.jsx');
let code = fs.readFileSync(targetPath, 'utf8');

code = code.replace(
  'className="lg:col-span-5 bg-white border border-[#E8DED2] p-8 sm:p-10 shadow-sm"',
  'className="lg:col-span-5 bg-white rounded-xl border border-[#E8DED2] p-8 sm:p-10 shadow-xs"'
);
code = code.replace(
  'className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1C1C1C] hover:bg-copper text-white text-xs tracking-[0.25em] uppercase font-semibold transition-colors duration-300"',
  'className="btn-primary w-full inline-flex items-center justify-center gap-2"'
);
code = code.replace(
  'className="bg-white border border-[#E8DED2] p-7 sm:p-8 hover:border-copper transition-colors duration-300 shadow-sm"',
  'className="bg-white rounded-xl border border-[#E8DED2] p-7 sm:p-8 hover:border-copper transition-all shadow-xs"'
);
code = code.replace(
  /className="bg-white border border-\[#E8DED2\] p-7 shadow-sm"/g,
  'className="bg-white rounded-xl border border-[#E8DED2] p-7 shadow-xs"'
);
code = code.replace(
  'className="bg-white border border-[#E8DED2] transition-colors"',
  'className="bg-white rounded-xl border border-[#E8DED2] overflow-hidden shadow-xs transition-colors"'
);
code = code.replace(
  'className="p-3.5 bg-[#FAF8F5] border border-[#E8DED2] hover:border-copper text-xs text-[#2A2A2A] hover:text-copper transition flex items-center justify-between group"',
  'className="p-3.5 bg-[#FAF8F5] border border-[#E8DED2] rounded-lg hover:border-copper text-xs text-[#2A2A2A] hover:text-copper transition flex items-center justify-between group"'
);
code = code.replace(
  'className="inline-flex items-center gap-2 px-8 py-3.5 text-xs tracking-wider uppercase font-semibold text-[#1C1C1C] bg-white border border-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white transition"',
  'className="btn-outline inline-flex items-center gap-2 px-8 py-3.5"'
);

fs.writeFileSync(targetPath, code, 'utf8');
console.log('LocationDetailPage.jsx updated successfully');

