const fs = require('fs');
const path = require('path');

const expRoadmap = path.join(__dirname, '..', 'frontend', 'src', 'components', 'ExpansionRoadmap.jsx');
let code1 = fs.readFileSync(expRoadmap, 'utf8');
code1 = code1.replace('text-ivory text-lg max-w-[180px]', 'text-[#1C1C1C] text-lg max-w-[180px]');
fs.writeFileSync(expRoadmap, code1, 'utf8');

const safeImg = path.join(__dirname, '..', 'frontend', 'src', 'components', 'SafeImage.jsx');
let code2 = fs.readFileSync(safeImg, 'utf8');
code2 = code2.replace('bg-charcoal-2/80 text-copper/60 p-4 border border-copper/15', 'bg-[#F5F1EC] text-[#B87333]/60 p-4 border border-[#E8DED2]');
code2 = code2.replace('text-ivory/50 text-center', 'text-[#5F5F5F] text-center');
fs.writeFileSync(safeImg, code2, 'utf8');

const errBoundary = path.join(__dirname, '..', 'frontend', 'src', 'components', 'ErrorBoundary.jsx');
let code3 = fs.readFileSync(errBoundary, 'utf8');
code3 = code3.replace('min-h-screen bg-charcoal text-ivory', 'min-h-screen bg-[#FAF8F5] text-[#1C1C1C]');
code3 = code3.replace('border border-copper/30 bg-charcoal-2/95 p-8 text-center space-y-6 shadow-2xl rounded-[8px]', 'border border-[#E8DED2] bg-white p-8 text-center space-y-6 shadow-2xl rounded-xl');
code3 = code3.replace('font-display font-light text-2xl text-ivory mb-2', 'font-serif-display font-medium text-2xl text-[#1C1C1C] mb-2');
code3 = code3.replace('text-xs text-ivory/60 font-light', 'text-xs text-[#5F5F5F] font-light');
code3 = code3.replace('text-[11px] text-ivory/60', 'text-[11px] text-[#5F5F5F]');
code3 = code3.replace('text-[11px] text-ivory/50', 'text-[11px] text-[#8C827A]');
fs.writeFileSync(errBoundary, code3, 'utf8');

console.log('Components updated successfully');

