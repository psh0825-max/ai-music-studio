const fs = require('fs');
const { execSync } = require('child_process');
const sharp = require('sharp');
const path = require('path');
const dir = path.join(__dirname, '..', 'public', 'chips');
const outPath = path.join(dir, 'courage.webp');
if (fs.existsSync(outPath)) { console.log('already exists'); process.exit(0); }
const token = execSync('gcloud auth print-access-token', { encoding: 'utf-8' }).trim();
const url = 'https://us-central1-aiplatform.googleapis.com/v1/projects/momoi-486213/locations/us-central1/publishers/google/models/imagen-3.0-generate-002:predict';
const body = JSON.stringify({ instances: [{ prompt: 'Golden lion mane with dramatic sunrise light behind, brave courage concept, warm amber gold, powerful inspiring energy, abstract, square icon, 512x512, high quality, vibrant' }], parameters: { sampleCount: 1, aspectRatio: '1:1', outputOptions: { mimeType: 'image/png' } } });
const tmp = path.join(dir, '_tmp_courage.json');
fs.writeFileSync(tmp, body);
const result = execSync(`curl.exe -s -X POST "${url}" -H "Authorization: Bearer ${token}" -H "Content-Type: application/json" -d @${tmp}`, { encoding: 'utf-8', maxBuffer: 50*1024*1024 });
fs.unlinkSync(tmp);
const json = JSON.parse(result);
if (json.predictions?.[0]?.bytesBase64Encoded) {
  sharp(Buffer.from(json.predictions[0].bytesBase64Encoded, 'base64')).resize(200,200,{fit:'cover'}).webp({quality:75}).toFile(outPath).then(() => console.log('OK courage'));
} else console.log('FAIL', json.error?.message);
