const fs = require('fs');
const path = require('path');

const targetPath = path.join(__dirname, '..', 'frontend', 'src', 'pages', 'PropertiesPage.jsx');
let code = fs.readFileSync(targetPath, 'utf8');

code = code.replace(
  'className="w-full bg-charcoal-2/60 border border-copper/15 hover:border-copper/35 focus:border-copper/60 focus:outline-none text-ivory text-sm px-3.5 py-2.5 tracking-wide font-light transition-colors cursor-pointer appearance-none',
  'className="w-full bg-white border border-[#E8DED2] rounded-lg hover:border-[#B87333]/50 focus:border-[#B87333] focus:outline-none text-[#1C1C1C] text-sm px-3.5 py-2.5 tracking-wide font-normal transition-colors cursor-pointer appearance-none'
);

code = code.replace(
  'className="relative pt-28 pb-16 sm:pt-32 sm:pb-24 text-ivory"',
  'className="relative pt-28 pb-16 sm:pt-32 sm:pb-24 text-[#1C1C1C]"'
);

code = code.replace(
  'className="font-display font-light text-3xl sm:text-5xl lg:text-6xl text-ivory tracking-tight"',
  'className="font-serif-display font-medium text-3xl sm:text-5xl lg:text-6xl text-[#1C1C1C] tracking-tight"'
);

code = code.replace(
  'className="text-ivory/55 font-light mt-4 max-w-2xl text-sm sm:text-base"',
  'className="text-[#5F5F5F] font-light mt-4 max-w-2xl text-sm sm:text-base"'
);

fs.writeFileSync(targetPath, code, 'utf8');
console.log('PropertiesPage.jsx updated successfully');

