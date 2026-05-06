const fs = require('fs');
const { execSync } = require('child_process');
const sharp = require('sharp');
const path = require('path');

const dir = path.join(__dirname, '..', 'public', 'chips');
const PROJECT = 'momoi-486213';
const LOCATION = 'us-central1';

const remaining = [
  { id: 'nature', prompt: 'Lush green forest canopy with sunlight filtering through, nature wilderness, fresh dewy morning, emerald green paradise, abstract' },
  { id: 'party', prompt: 'Colorful party sparklers and streamers, celebration confetti, vibrant neon colors, exciting festive atmosphere, abstract' },
  { id: 'rain', prompt: 'Raindrops creating ripples in puddle with blurred umbrella, rainy day mood, cool blue and grey tones, contemplative, abstract' },
  { id: 'space', prompt: 'Colorful galaxy nebula with stars and planets, cosmic space exploration, deep purple and blue universe, magnificent, abstract' },
  { id: 'memory', prompt: 'Old polaroid photos scattered on wooden table with dried flowers, nostalgic memories, warm vintage filter, sentimental, abstract' },
  { id: 'confession', prompt: 'Sealed love letter with red wax stamp and roses, confession of love, romantic pink and red, heartfelt intimate, abstract' },
  { id: 'hope', prompt: 'Rainbow after storm with bright clearing sky, hope and new beginning, vibrant colors emerging from grey clouds, uplifting, abstract' },
  { id: 'gratitude', prompt: 'Golden harvest wheat field at sunset, gratitude abundance, warm thankful autumn golden hour, bountiful, abstract' },
];

async function main() {
  const token = execSync('gcloud auth print-access-token', { encoding: 'utf-8' }).trim();
  const url = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT}/locations/${LOCATION}/publishers/google/models/imagen-3.0-generate-002:predict`;

  for (const chip of remaining) {
    const outPath = path.join(dir, `${chip.id}.webp`);
    if (fs.existsSync(outPath)) { console.log(`[SKIP] ${chip.id}`); continue; }

    const body = JSON.stringify({
      instances: [{ prompt: chip.prompt + ', square icon, 512x512, high quality, vibrant' }],
      parameters: { sampleCount: 1, aspectRatio: '1:1', outputOptions: { mimeType: 'image/png' } }
    });

    const tmpJson = path.join(dir, `_tmp_${chip.id}.json`);
    fs.writeFileSync(tmpJson, body);

    try {
      const result = execSync(
        `curl.exe -s -X POST "${url}" -H "Authorization: Bearer ${token}" -H "Content-Type: application/json" -d @${tmpJson}`,
        { encoding: 'utf-8', maxBuffer: 50 * 1024 * 1024, timeout: 60000 }
      );
      const json = JSON.parse(result);
      if (json.predictions && json.predictions[0] && json.predictions[0].bytesBase64Encoded) {
        const buffer = Buffer.from(json.predictions[0].bytesBase64Encoded, 'base64');
        await sharp(buffer).resize(200, 200, { fit: 'cover' }).webp({ quality: 75 }).toFile(outPath);
        console.log(`[OK] ${chip.id}`);
      } else {
        console.error(`[FAIL] ${chip.id}:`, json.error?.message || 'no prediction');
      }
    } catch (e) {
      console.error(`[ERROR] ${chip.id}:`, e.message?.substring(0, 100));
    } finally {
      if (fs.existsSync(tmpJson)) fs.unlinkSync(tmpJson);
    }
    await new Promise(r => setTimeout(r, 2500));
  }
  console.log('Total webp files:', fs.readdirSync(dir).filter(f => f.endsWith('.webp')).length);
}
main();
