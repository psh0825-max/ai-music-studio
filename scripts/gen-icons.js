const fs = require('fs');
const path = require('path');

function createSvgIcon(size) {
  const rx = Math.round(size * 0.22);
  const scale = size / 192;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B5CF6"/>
      <stop offset="100%" stop-color="#EC4899"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${rx}" fill="url(#bg)"/>
  <g transform="translate(${size*0.135},${size*0.115}) scale(${(scale*3.3).toFixed(2)})">
    <path d="M9 18V5l12-2v13" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="6" cy="18" r="3" fill="none" stroke="white" stroke-width="1.8"/>
    <circle cx="18" cy="16" r="3" fill="none" stroke="white" stroke-width="1.8"/>
  </g>
</svg>`;
}

const publicDir = path.join(__dirname, '..', 'public');

// Generate SVG icons
fs.writeFileSync(path.join(publicDir, 'icon-192.svg'), createSvgIcon(192));
fs.writeFileSync(path.join(publicDir, 'icon-512.svg'), createSvgIcon(512));

// Create a favicon.svg
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B5CF6"/>
      <stop offset="100%" stop-color="#EC4899"/>
    </linearGradient>
  </defs>
  <rect width="32" height="32" rx="7" fill="url(#bg)"/>
  <g transform="translate(4,3) scale(1)">
    <path d="M9 18V5l12-2v13" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="6" cy="18" r="3" fill="none" stroke="white" stroke-width="2"/>
    <circle cx="18" cy="16" r="3" fill="none" stroke="white" stroke-width="2"/>
  </g>
</svg>`;
fs.writeFileSync(path.join(publicDir, 'favicon.svg'), favicon);

console.log('Icons generated: icon-192.svg, icon-512.svg, favicon.svg');
