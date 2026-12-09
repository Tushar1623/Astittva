const fs = require('fs');
const path = require('path');

const adminDir = path.join(__dirname, '..', 'frontend', 'src', 'pages', 'admin');

function replacePatterns(content) {
  let res = content;

  // Replacements for table and container wrappers
  res = res.replace(/bg-charcoal-2\/20/g, 'bg-[#160408]/80');
  res = res.replace(/bg-charcoal-2\/30/g, 'bg-[#160408]/80');
  res = res.replace(/bg-charcoal-2\/40/g, 'bg-[#160408]');
  res = res.replace(/border-copper\/15/g, 'border-[#D4A359]/20');
  res = res.replace(/border-copper\/20/g, 'border-[#D4A359]/25');
  res = res.replace(/border-copper\/25/g, 'border-[#D4A359]/30');
  res = res.replace(/border-copper\/10/g, 'border-[#D4A359]/15');
  res = res.replace(/border-copper\/30/g, 'border-[#D4A359]/35');

  // Thead styling
  res = res.replace(
    /thead className="bg-charcoal text-ivory\/60 text-\[10px\] tracking-\[0.22em\] uppercase border-b border-\[#D4A359\]\/20"/g,
    'thead className="bg-[#140306] text-[#D4A359] text-[10px] tracking-[0.22em] uppercase border-b border-[#D4A359]/20 font-semibold"'
  );
  res = res.replace(
    /thead className="bg-charcoal text-ivory\/60 text-\[10px\] tracking-\[0.22em\] uppercase border-b border-copper\/15"/g,
    'thead className="bg-[#140306] text-[#D4A359] text-[10px] tracking-[0.22em] uppercase border-b border-[#D4A359]/20 font-semibold"'
  );

  // Table row hover
  res = res.replace(/hover:bg-charcoal\/50/g, 'hover:bg-white/[0.04]');
  res = res.replace(/hover:bg-charcoal/g, 'hover:bg-white/[0.04]');

  // Inputs and Selects inside tables/filters/forms
  res = res.replace(
    /bg-charcoal border border-copper\/20 rounded-\[4px\] text-xs text-ivory placeholder:text-ivory\/40 focus:outline-none focus:border-copper/g,
    'bg-[#120306] border border-[#D4A359]/30 rounded-[4px] text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#D4A359]'
  );
  res = res.replace(
    /bg-charcoal border border-copper\/20 rounded-\[4px\] text-xs text-ivory focus:outline-none focus:border-copper/g,
    'bg-[#120306] border border-[#D4A359]/30 rounded-[4px] text-xs text-white focus:outline-none focus:border-[#D4A359]'
  );

  // Primary Action Button styling
  res = res.replace(
    /inline-flex items-center gap-2 px-4 py-2 bg-copper hover:bg-copper-light text-white font-semibold text-xs uppercase tracking-\[0.12em\] rounded-\[4px\] transition-colors shadow-sm/g,
    'btn-admin-primary'
  );

  // General text contrast fixes on dark surfaces:
  // text-ivory -> text-white
  res = res.replace(/text-ivory\/75/g, 'text-white/75');
  res = res.replace(/text-ivory\/70/g, 'text-white/70');
  res = res.replace(/text-ivory\/65/g, 'text-white/65');
  res = res.replace(/text-ivory\/60/g, 'text-white/60');
  res = res.replace(/text-ivory\/50/g, 'text-white/50');
  res = res.replace(/text-ivory\/45/g, 'text-white/45');
  res = res.replace(/text-ivory\/40/g, 'text-white/40');
  res = res.replace(/text-ivory\/30/g, 'text-white/30');

  // Text title highlights
  res = res.replace(/text-ivory font-display/g, 'text-white font-display');
  res = res.replace(/font-medium text-ivory/g, 'font-medium text-white');
  res = res.replace(/text-ivory font-medium/g, 'text-white font-medium');
  res = res.replace(/hover:text-copper hover:bg-copper\/10/g, 'hover:text-[#D4A359] hover:bg-[#D4A359]/15');
  res = res.replace(/hover:text-green-400 hover:bg-green-500\/10/g, 'hover:text-emerald-400 hover:bg-emerald-500/15');
  res = res.replace(/hover:text-amber-400 hover:bg-amber-500\/10/g, 'hover:text-amber-400 hover:bg-amber-500/15');
  res = res.replace(/hover:text-red-400 hover:bg-red-500\/10/g, 'hover:text-rose-400 hover:bg-rose-500/15');

  // Root wrapper text-white
  res = res.replace(/className="space-y-6"/g, 'className="space-y-6 text-white"');
  res = res.replace(/className="space-y-8"/g, 'className="space-y-8 text-white"');

  return res;
}

const files = fs.readdirSync(adminDir).filter(f => f.endsWith('.jsx'));
let updatedCount = 0;

for (const file of files) {
  const filePath = path.join(adminDir, file);
  const original = fs.readFileSync(filePath, 'utf8');
  const transformed = replacePatterns(original);

  if (transformed !== original) {
    fs.writeFileSync(filePath, transformed, 'utf8');
    console.log(`Updated: ${file}`);
    updatedCount++;
  } else {
    console.log(`Unchanged: ${file}`);
  }
}

console.log(`Total files updated: ${updatedCount}`);

