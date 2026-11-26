const fs = require('fs');
const path = require('path');

// 1. MarketIntelligencePage.jsx
const miPath = path.join(__dirname, '..', 'frontend', 'src', 'pages', 'MarketIntelligencePage.jsx');
let mi = fs.readFileSync(miPath, 'utf8');
mi = mi.replace('text-ivory leading-[1.3]', 'text-[#1C1C1C] leading-[1.3]');
mi = mi.replace('className="relative text-ivory"', 'className="relative text-[#1C1C1C]"');
mi = mi.replace('hover:text-ivory', 'hover:text-[#1C1C1C]');
mi = mi.replace(/bg-charcoal-2/g, 'bg-[#F5F1EC]');
mi = mi.replace('sm:text-2xl text-ivory mb-4', 'sm:text-2xl text-[#1C1C1C] mb-4');
mi = mi.replace('text-2xl text-ivory mb-2', 'text-2xl text-[#1C1C1C] mb-2');
mi = mi.replace('className="text-ivory font-light">{o.horizon}', 'className="text-[#1C1C1C] font-light">{o.horizon}');
mi = mi.replace('text-xl text-ivory mb-2', 'text-xl text-[#1C1C1C] mb-2');
mi = mi.replace('sm:text-3xl text-ivory leading-tight', 'sm:text-3xl text-[#1C1C1C] leading-tight');
fs.writeFileSync(miPath, mi, 'utf8');

// 2. PropertyDetailPage.jsx
const pdPath = path.join(__dirname, '..', 'frontend', 'src', 'pages', 'PropertyDetailPage.jsx');
let pd = fs.readFileSync(pdPath, 'utf8');
pd = pd.replace('text-ivory/50 tracking-[0.3em]', 'text-[#5F5F5F] tracking-[0.3em]');
pd = pd.replace('text-3xl text-ivory mb-4', 'text-3xl text-[#1C1C1C] mb-4');
pd = pd.replace('text-ivory/40 p-8 text-center bg-charcoal/50', 'text-[#8C827A] p-8 text-center bg-[#FAF8F5]');
pd = pd.replace('text-xs text-ivory/40', 'text-xs text-[#8C827A]');
pd = pd.replace('text-xs text-ivory/50', 'text-xs text-[#5F5F5F]');
fs.writeFileSync(pdPath, pd, 'utf8');

// 3. ErrorBoundary.jsx
const ebPath = path.join(__dirname, '..', 'frontend', 'src', 'components', 'ErrorBoundary.jsx');
let eb = fs.readFileSync(ebPath, 'utf8');
eb = eb.replace('text-2xl font-display font-light text-ivory mb-2', 'text-2xl font-serif-display font-medium text-[#1C1C1C] mb-2');
fs.writeFileSync(ebPath, eb, 'utf8');

// 4. ProtectedRoute.jsx
const prPath = path.join(__dirname, '..', 'frontend', 'src', 'components', 'ProtectedRoute.jsx');
let pr = fs.readFileSync(prPath, 'utf8');
pr = pr.replace('bg-charcoal', 'bg-[#FAF8F5]');
fs.writeFileSync(prPath, pr, 'utf8');

// 5. PublicLayout.jsx
const plPath = path.join(__dirname, '..', 'frontend', 'src', 'layouts', 'PublicLayout.jsx');
let pl = fs.readFileSync(plPath, 'utf8');
pl = pl.replace('className="relative bg-charcoal text-ivory min-h-screen overflow-x-hidden"', 'className="relative bg-[#FAF8F5] text-[#1C1C1C] min-h-screen overflow-x-hidden"');
fs.writeFileSync(plPath, pl, 'utf8');

console.log('Final legacy occurrences replaced!');

