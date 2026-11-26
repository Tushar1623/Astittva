const fs = require('fs');
const path = require('path');

const bListPage = path.join(__dirname, '..', 'frontend', 'src', 'pages', 'BlogsListPage.jsx');
let code1 = fs.readFileSync(bListPage, 'utf8');
code1 = code1.replace('text-ivory leading-[1.25]', 'text-[#1C1C1C] leading-[1.25]');
code1 = code1.replace('className="relative text-ivory"', 'className="relative text-[#1C1C1C]"');
fs.writeFileSync(bListPage, code1, 'utf8');

const bDetailPage = path.join(__dirname, '..', 'frontend', 'src', 'pages', 'BlogDetailPage.jsx');
let code2 = fs.readFileSync(bDetailPage, 'utf8');
code2 = code2.replace('text-3xl text-ivory mb-4', 'text-3xl text-[#1C1C1C] mb-4');
code2 = code2.replace('className="relative text-ivory"', 'className="relative text-[#1C1C1C]"');
fs.writeFileSync(bDetailPage, code2, 'utf8');

console.log('Blog pages updated successfully');

