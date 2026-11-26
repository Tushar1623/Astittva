const fs = require('fs');
const path = require('path');

const homePath = path.join(__dirname, '..', 'frontend', 'src', 'pages', 'HomePage.jsx');
let homeCode = fs.readFileSync(homePath, 'utf8');
homeCode = homeCode.replace('text-ivory text-lg max-w-[180px]', 'text-[#1C1C1C] text-lg max-w-[180px]');
homeCode = homeCode.replace('text-2xl text-ivory hover:text-copper', 'text-2xl text-[#1C1C1C] hover:text-copper');
fs.writeFileSync(homePath, homeCode, 'utf8');

const aboutPath = path.join(__dirname, '..', 'frontend', 'src', 'pages', 'AboutPage.jsx');
let aboutCode = fs.readFileSync(aboutPath, 'utf8');
aboutCode = aboutCode.replace(
  'className="font-display font-light text-3xl sm:text-5xl lg:text-6xl text-ivory tracking-tight max-w-3xl leading-[1.1]"',
  'className="font-serif-display font-medium text-3xl sm:text-5xl lg:text-6xl text-[#1C1C1C] tracking-tight max-w-3xl leading-[1.1]"'
);
aboutCode = aboutCode.replace(
  'text-2xl sm:text-3xl text-ivory/80 font-normal mt-2',
  'text-2xl sm:text-3xl text-[#5F5F5F] font-normal mt-2'
);
aboutCode = aboutCode.replace(
  'mt-6 text-ivory/70 font-light text-lg sm:text-xl max-w-3xl leading-relaxed',
  'mt-6 text-[#4A4A4A] font-light text-lg sm:text-xl max-w-3xl leading-relaxed'
);
aboutCode = aboutCode.replace(
  'font-display font-light text-2xl sm:text-3xl text-ivory mb-6">Our Mission',
  'font-serif-display font-medium text-2xl sm:text-3xl text-[#1C1C1C] mb-6">Our Mission'
);
aboutCode = aboutCode.replace(
  'text-ivory/70 leading-relaxed font-light text-lg',
  'text-[#4A4A4A] leading-relaxed font-light text-lg'
);
aboutCode = aboutCode.replace(
  'text-ivory/65 leading-relaxed font-light mt-4',
  'text-[#5F5F5F] leading-relaxed font-light mt-4'
);
aboutCode = aboutCode.replace(
  'font-display font-light text-2xl sm:text-3xl text-ivory mb-6">Our Vision',
  'font-serif-display font-medium text-2xl sm:text-3xl text-[#1C1C1C] mb-6">Our Vision'
);
aboutCode = aboutCode.replace(
  'text-ivory/70 leading-relaxed font-light text-lg',
  'text-[#4A4A4A] leading-relaxed font-light text-lg'
);
aboutCode = aboutCode.replace(
  'text-ivory/65 leading-relaxed font-light mt-4',
  'text-[#5F5F5F] leading-relaxed font-light mt-4'
);
aboutCode = aboutCode.replace(
  'font-display font-light text-3xl sm:text-4xl text-ivory">The four pillars of how we work.',
  'font-serif-display font-medium text-3xl sm:text-4xl text-[#1C1C1C]">The four pillars of how we work.'
);

fs.writeFileSync(aboutPath, aboutCode, 'utf8');
console.log('HomePage and AboutPage updated successfully');

