const fs = require('fs');
const path = 'C:/Users/psh08/.openclaw/workspace/apps/ai-music-studio/app/page.tsx';
let code = fs.readFileSync(path, 'utf-8');

// 1. Fix download: use proxy API instead of direct link
code = code.replace(
  `href={audioUrl}
                    download={\`\${title || 'ai-music'}.mp3\`}`,
  `href={\`/api/download?url=\${encodeURIComponent(audioUrl)}&title=\${encodeURIComponent(title || 'ai-music')}\`}`
);

// 2. Fix duration display - find formatTime function or duration display
// Search for duration formatting
const durationMatch = code.match(/(\d+:\d+.*?duration|duration.*?\d+:\d+|formatTime|Infinity)/);
if (durationMatch) console.log('Found duration pattern:', durationMatch[0]);

// Find the audio player duration display
code = code.replace(
  /(\{Math\.floor\(duration \/ 60\)\}:\{String\(Math\.floor\(duration % 60\)\)\.padStart\(2, '0'\)\})/g,
  '{duration && isFinite(duration) ? `${Math.floor(duration / 60)}:${String(Math.floor(duration % 60)).padStart(2, "0")}` : "--:--"}'
);

// Also try another pattern
code = code.replace(
  /duration \? `\$\{Math\.floor\(duration \/ 60\)\}/g,
  'duration && isFinite(duration) ? `${Math.floor(duration / 60)}'
);

fs.writeFileSync(path, code, 'utf-8');
console.log('Fixed download proxy + duration display');
