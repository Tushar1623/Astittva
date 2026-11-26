const fs = require('fs');
const path = require('path');

const targetPath = path.join(__dirname, '..', 'frontend', 'src', 'pages', 'PropertyDetailPage.jsx');
let code = fs.readFileSync(targetPath, 'utf8');

code = code.replace(
  'className="font-display font-light text-4xl sm:text-5xl text-ivory"',
  'className="font-serif-display font-medium text-4xl sm:text-5xl text-[#1C1C1C]"'
);
code = code.replace(
  'className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-ivory/60 text-sm"',
  'className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[#5F5F5F] text-sm"'
);
code = code.replace(
  'className="text-ivory/75 leading-relaxed font-light whitespace-pre-line text-base"',
  'className="text-[#4A4A4A] leading-relaxed font-light whitespace-pre-line text-base"'
);
code = code.replace(
  'className="text-ivory font-display text-sm font-light"',
  'className="text-[#1C1C1C] font-serif-display text-base font-medium"'
);
code = code.replace(/text-ivory\/60 text-xs/g, 'text-[#5F5F5F] text-xs font-light');
code = code.replace('text-xs text-ivory/50', 'text-xs text-[#5F5F5F]');
code = code.replace('text-xs text-ivory/70 leading-relaxed', 'text-xs text-[#5F5F5F] leading-relaxed font-light');

fs.writeFileSync(targetPath, code, 'utf8');
console.log('PropertyDetailPage.jsx updated successfully');

