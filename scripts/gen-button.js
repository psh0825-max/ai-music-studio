const fs = require('fs');
const { execSync } = require('child_process');
const sharp = require('sharp');
const path = require('path');
const dir = path.join(__dirname, '..', 'public');

const buttons = [
  { id: 'btn-generate', prompt: 'Magical purple aurora borealis with sparkling stars and musical notes floating, cosmic music creation, vibrant gradient from deep purple to electric blue, cinematic wide panoramic, abstract digital art, high quality' },
  { id: 'btn-generate-disabled', prompt: 'Dark misty cosmic space with faint distant stars, subtle purple and grey tones, mysterious sleeping universe, muted colors, cinematic wide panoramic, abstract digital art, high quality' },
];

const PROJECT = 'momoi-486213';
const LOCATION = 'us-central1';

async function main() {
  const token = execSync('gcloud auth print-access-token', { encoding: 'utf-8' }).trim();
  const url = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT}/locations/${LOCATION}/publishers/google/models/imagen-3.0-generate-002:predict`;

  for (const btn of buttons) {
    const outPath = path.join(dir, `${btn.id}.webp`);
    if (fs.existsSync(outPath)) { console.log(`[SKIP] ${btn.id}`); continue; }

    const body = JSON.stringify({
      instances: [{ prompt: btn.prompt }],
      parameters: { sampleCount: 1, aspectRatio: '16:9', outputOptions: { mimeType: 'image/png' } }
    });

    const tmpJson = path.join(dir, `_tmp_${btn.id}.json`);
    fs.writeFileSync(tmpJson, body);

    try {
      const result = execSync(
        `curl.exe -s -X POST "${url}" -H "Authorization: Bearer ${token}" -H "Content-Type: application/json" -d @${tmpJson}`,
        { encoding: 'utf-8', maxBuffer: 50 * 1024 * 1024, timeout: 60000 }
      );
      const json = JSON.parse(result);
      if (json.predictions?.[0]?.bytesBase64Encoded) {
        const buffer = Buffer.from(json.predictions[0].bytesBase64Encoded, 'base64');
        await sharp(buffer).resize(800, 200, { fit: 'cover' }).webp({ quality: 80 }).toFile(outPath);
        console.log(`[OK] ${btn.id}`);
      } else {
        console.error(`[FAIL] ${btn.id}:`, json.error?.message || 'no prediction');
      }
    } catch (e) {
      console.error(`[ERROR] ${btn.id}:`, e.message?.substring(0, 100));
    } finally {
      if (fs.existsSync(tmpJson)) fs.unlinkSync(tmpJson);
    }
    await new Promise(r => setTimeout(r, 2000));
  }
  console.log('Done');
}
main();
