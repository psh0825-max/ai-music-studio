// Run: node gen-icons.js
// Generates simple placeholder icons
const fs = require('fs')

function makeSVG(size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#7c3aed"/>
      <stop offset="100%" style="stop-color:#c084fc"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="url(#g)"/>
  <text x="50%" y="55%" text-anchor="middle" dominant-baseline="middle" font-size="${size * 0.4}" fill="white">♪</text>
</svg>`
}

// We'll just write SVGs as placeholder
fs.writeFileSync('public/icon-192.svg', makeSVG(192))
fs.writeFileSync('public/icon-512.svg', makeSVG(512))
console.log('Icons generated (SVG placeholders)')
