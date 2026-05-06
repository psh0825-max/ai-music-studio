const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'chips');

// Ensure output dir exists
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const PROJECT = 'momoi-486213';
const LOCATION = 'us-central1';

const chips = [
  // Genres
  { id: 'kpop', prompt: 'Neon lit concert stage with colorful LED lights, K-pop dance performance atmosphere, vibrant pink and purple stage lighting, abstract' },
  { id: 'ballad', prompt: 'Soft piano keys with candlelight, romantic evening atmosphere, warm golden bokeh lights, intimate mood, abstract musical' },
  { id: 'hiphop', prompt: 'Urban street art graffiti wall with boombox and gold chain, hip hop culture, bold colors, night city vibe, abstract' },
  { id: 'rnb', prompt: 'Smooth purple velvet texture with golden microphone, R&B soul music aesthetic, city lights reflection, luxurious mood, abstract' },
  { id: 'rock', prompt: 'Electric guitar with fire sparks and smoke, rock concert energy, red and orange dramatic lighting, abstract' },
  { id: 'pop', prompt: 'Colorful confetti and balloons with sparkles, pop music celebration, bright pink and blue pastel colors, fun party, abstract' },
  { id: 'edm', prompt: 'Neon laser beams in dark club, electronic music festival, cyan and purple lights, DJ turntable silhouette, abstract' },
  { id: 'jazz', prompt: 'Vintage jazz club with saxophone silhouette, warm amber lighting, wooden bar counter, smoky atmosphere, abstract' },
  { id: 'folk', prompt: 'Acoustic guitar on autumn leaves, warm forest sunlight, wooden cabin porch, cozy folk music setting, abstract' },
  { id: 'indie', prompt: 'Vintage film camera with vinyl record, indie aesthetic, polaroid photos, warm retro filter, dreamy bokeh, abstract' },
  { id: 'classical', prompt: 'Grand concert hall with chandelier, violin and orchestra sheet music, elegant golden interior, classical music atmosphere, abstract' },
  { id: 'lofi', prompt: 'Cozy desk setup with coffee cup and headphones, rainy window, lo-fi study beats aesthetic, warm lamp light, pixelated plants, abstract' },
  { id: 'city-pop', prompt: 'Japanese 80s sunset cityscape, neon signs, palm trees, retro car, city pop aesthetic, pink and orange sky, abstract' },
  { id: 'ccm', prompt: 'Stained glass window with sunlight rays, cross silhouette, peaceful worship atmosphere, blue and gold light, abstract' },
  { id: 'gospel', prompt: 'Golden choir robes with heavenly light beams, church interior, spiritual worship atmosphere, warm divine glow, abstract' },
  { id: 'trot', prompt: 'Korean traditional hanbok pattern with modern microphone, cherry blossoms, vibrant red and gold colors, retro Korean style, abstract' },
  { id: 'reggae', prompt: 'Tropical beach sunset with palm trees and steel drums, reggae island vibes, green yellow red colors, relaxed atmosphere, abstract' },
  { id: 'country', prompt: 'Cowboy boots and acoustic guitar on barn wood, country ranch sunset, warm amber tones, rustic Western style, abstract' },
  { id: 'metal', prompt: 'Dark skull with lightning and chains, heavy metal aesthetic, chrome and black, intense dramatic atmosphere, abstract' },
  { id: 'latin', prompt: 'Salsa dance shoes on colorful tiles, tropical flowers, Latin music fiesta, red and orange warm tones, abstract' },
  { id: 'disco', prompt: 'Glittering disco ball with colorful dance floor, 70s retro party, sparkly mirror reflections, funky atmosphere, abstract' },
  { id: 'acoustic', prompt: 'Wooden acoustic guitar close-up with warm sunlight, simple café setting, natural wood tones, peaceful unplugged mood, abstract' },
  { id: 'punk', prompt: 'Safety pins and leather jacket with anarchist patches, punk rock aesthetic, grungy texture, red and yellow spray paint, abstract' },
  { id: 'soul', prompt: 'Vintage microphone with warm stage spotlight, soul music performance, rich purple and gold tones, emotional atmosphere, abstract' },
  { id: 'blues', prompt: 'Worn blues guitar on Mississippi porch, rainy evening, blue moonlight, melancholic Southern atmosphere, abstract' },
  { id: 'lullaby', prompt: 'Moonlit nursery with stars mobile, soft pastel colors, peaceful night sky through window, gentle calming glow, abstract' },
  { id: 'kids', prompt: 'Colorful musical instruments for children, rainbow xylophone and tambourine, playful cartoon style, bright cheerful colors, abstract' },
  { id: 'cinematic', prompt: 'Movie clapperboard with dramatic spotlight beams, film reel, epic cinematic atmosphere, dark blue and gold, abstract' },
  { id: 'ambient', prompt: 'Misty mountain lake at dawn, ethereal fog, soft pastel sky reflection, ambient atmospheric landscape, serene, abstract' },

  // Moods
  { id: 'happy', prompt: 'Bright sunshine through colorful crystal prisms, rainbow light rays, joyful sparkling atmosphere, warm golden yellow, abstract' },
  { id: 'sad', prompt: 'Single raindrop on window glass, blurred city lights behind, melancholic blue tones, lonely evening mood, abstract' },
  { id: 'romantic', prompt: 'Rose petals floating in soft pink light, heart-shaped bokeh, romantic candlelight dinner setting, warm love atmosphere, abstract' },
  { id: 'chill', prompt: 'Ocean waves at sunset with smooth stones, peaceful calm sea, soft blue and turquoise colors, relaxing zen mood, abstract' },
  { id: 'energetic', prompt: 'Lightning bolt with electric sparks, high energy explosion, orange and yellow fire, powerful dynamic movement, abstract' },
  { id: 'dreamy', prompt: 'Purple nebula clouds with floating stars, dreamy ethereal space, soft glowing particles, mystical fantasy atmosphere, abstract' },
  { id: 'dark', prompt: 'Dark forest path with single moonbeam, mysterious shadows, deep navy and black tones, gothic moody atmosphere, abstract' },
  { id: 'hopeful', prompt: 'Golden sunrise breaking through clouds, warm rays of light, hopeful dawn sky, orange and yellow inspiring glow, abstract' },
  { id: 'nostalgic', prompt: 'Old vintage photograph album with sepia tones, dried flowers, antique wooden frame, sentimental retro memories, abstract' },
  { id: 'funky', prompt: 'Retro 70s disco pattern with bold geometric shapes, funky groovy colors, magenta and orange, dynamic dance vibes, abstract' },
  { id: 'emotional', prompt: 'Tears on piano keys reflecting candlelight, deeply emotional moment, soft blue and warm gold contrast, touching, abstract' },
  { id: 'peaceful', prompt: 'White dove flying over calm lake at dawn, peaceful serene landscape, soft green and white, tranquil nature, abstract' },
  { id: 'playful', prompt: 'Colorful bouncing balls and confetti, playful party decorations, bright candy colors, fun lighthearted celebration, abstract' },
  { id: 'epic', prompt: 'Mountain peak above clouds with dramatic sunset, epic grand landscape, cinematic golden hour, majestic atmosphere, abstract' },
  { id: 'cozy', prompt: 'Warm fireplace with knitted blanket and hot cocoa, cozy winter evening, soft warm amber lighting, comfortable home, abstract' },
  { id: 'fierce', prompt: 'Roaring fire flames with sparks flying, fierce intense energy, red and orange dramatic blaze, raw power, abstract' },
  { id: 'lonely', prompt: 'Empty bench in rainy park with fallen leaves, solitary streetlamp glow, lonely autumn evening, grey and blue tones, abstract' },
  { id: 'grateful', prompt: 'Hands holding golden light orb, grateful thankful gesture, warm divine sunshine, peaceful spiritual glow, abstract' },
  { id: 'confident', prompt: 'Crown with gemstones on velvet pillow, confident bold royal aesthetic, rich purple and gold, empowered regal, abstract' },
  { id: 'bittersweet', prompt: 'Autumn maple leaf floating on still water, bittersweet sunset reflection, orange and grey mixed tones, melancholy beauty, abstract' },

  // Themes
  { id: 'love', prompt: 'Intertwined red ribbons forming heart shape, love romance aesthetic, soft pink and red glow, warm passionate, abstract' },
  { id: 'breakup', prompt: 'Shattered mirror pieces with blue light, broken heart concept, cold blue and silver fragments, emotional separation, abstract' },
  { id: 'friendship', prompt: 'Colorful friendship bracelets with warm sunlight, multiple hands together, golden warm tones, joyful bond, abstract' },
  { id: 'travel', prompt: 'Vintage compass on old map with airplane shadow, travel adventure wanderlust, warm sepia and blue sky, exploration, abstract' },
  { id: 'dream', prompt: 'Floating islands in purple starry sky, fantastical dreamscape, magical sparkling particles, surreal beauty, abstract' },
  { id: 'night', prompt: 'City skyline at midnight with neon reflections on water, urban night scene, deep blue and purple lights, abstract' },
  { id: 'season', prompt: 'Four seasons tree in one frame, spring cherry blossoms summer green autumn orange winter snow, circular composition, abstract' },
  { id: 'daily', prompt: 'Morning coffee cup with steam and sunlight through window, warm daily life moment, golden hour, cozy routine, abstract' },
  { id: 'freedom', prompt: 'Butterfly wings in rainbow colors flying toward sky, freedom liberation concept, bright blue sky, soaring upward, abstract' },
  { id: 'growth', prompt: 'Small green sprout growing through concrete crack, growth resilience, fresh green with morning dew, hopeful new beginning, abstract' },
  { id: 'faith', prompt: 'Soft white feather floating in golden light beam, faith and peace, ethereal divine atmosphere, pure serene glow, abstract' },
  { id: 'healing', prompt: 'Crystal clear water drops on green leaf, healing nature therapy, fresh emerald green, purifying rejuvenating energy, abstract' },
  { id: 'family', prompt: 'Warm golden frame with soft light, family home hearth, cozy living room with warm lamp, love and togetherness, abstract' },
  { id: 'youth', prompt: 'Cherry blossoms falling with bicycle on spring path, youthful energy, pink and green fresh colors, carefree days, abstract' },
  { id: 'longing', prompt: 'Crescent moon reflected in calm ocean, longing yearning mood, deep midnight blue, distant horizon, wistful atmosphere, abstract' },
  { id: 'courage', prompt: 'Lion silhouette with sunrise behind, brave courage concept, warm amber and gold, powerful inspiring, abstract' },
  { id: 'nature', prompt: 'Lush green forest canopy with sunlight filtering through, nature wilderness, fresh dewy morning, emerald green paradise, abstract' },
  { id: 'party', prompt: 'Colorful party sparklers and streamers, celebration confetti, vibrant neon colors, exciting festive atmosphere, abstract' },
  { id: 'rain', prompt: 'Raindrops creating ripples in puddle with blurred umbrella, rainy day mood, cool blue and grey tones, contemplative, abstract' },
  { id: 'space', prompt: 'Colorful galaxy nebula with stars and planets, cosmic space exploration, deep purple and blue universe, magnificent, abstract' },
  { id: 'memory', prompt: 'Old polaroid photos scattered on wooden table with dried flowers, nostalgic memories, warm vintage filter, sentimental, abstract' },
  { id: 'confession', prompt: 'Sealed love letter with red wax stamp and roses, confession of love, romantic pink and red, heartfelt intimate, abstract' },
  { id: 'hope', prompt: 'Rainbow after storm with bright clearing sky, hope and new beginning, vibrant colors emerging from grey clouds, uplifting, abstract' },
  { id: 'gratitude', prompt: 'Golden harvest wheat field at sunset, gratitude abundance, warm thankful autumn golden hour, bountiful, abstract' },
];

async function getAccessToken() {
  return execSync('gcloud auth print-access-token', { encoding: 'utf-8' }).trim();
}

async function generateImage(chip) {
  const outPath = path.join(OUTPUT_DIR, `${chip.id}.webp`);
  
  // Skip if already exists
  if (fs.existsSync(outPath)) {
    console.log(`[SKIP] ${chip.id} already exists`);
    return true;
  }

  const token = await getAccessToken();
  const url = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT}/locations/${LOCATION}/publishers/google/models/imagen-3.0-generate-002:predict`;
  
  const body = JSON.stringify({
    instances: [{ prompt: chip.prompt + ', square icon, 512x512, high quality, vibrant' }],
    parameters: { sampleCount: 1, aspectRatio: '1:1', outputOptions: { mimeType: 'image/png' } }
  });

  const tmpJson = path.join(OUTPUT_DIR, `_tmp_${chip.id}.json`);
  fs.writeFileSync(tmpJson, body);

  try {
    const result = execSync(
      `curl.exe -s -X POST "${url}" -H "Authorization: Bearer ${token}" -H "Content-Type: application/json" -d @${tmpJson}`,
      { encoding: 'utf-8', maxBuffer: 50 * 1024 * 1024, timeout: 60000 }
    );
    
    const json = JSON.parse(result);
    
    if (json.predictions && json.predictions[0] && json.predictions[0].bytesBase64Encoded) {
      const buffer = Buffer.from(json.predictions[0].bytesBase64Encoded, 'base64');
      // Convert to WebP 200x200 for chips
      await sharp(buffer)
        .resize(200, 200, { fit: 'cover' })
        .webp({ quality: 75 })
        .toFile(outPath);
      
      console.log(`[OK] ${chip.id} -> ${outPath}`);
      return true;
    } else {
      console.error(`[FAIL] ${chip.id}:`, json.error?.message || 'no prediction');
      return false;
    }
  } catch (e) {
    console.error(`[ERROR] ${chip.id}:`, e.message?.substring(0, 100));
    return false;
  } finally {
    if (fs.existsSync(tmpJson)) fs.unlinkSync(tmpJson);
  }
}

async function main() {
  console.log(`Generating ${chips.length} chip images...`);
  let ok = 0, fail = 0;
  
  for (const chip of chips) {
    const success = await generateImage(chip);
    if (success) ok++; else fail++;
    
    // Rate limit: ~2 sec between requests
    if (chips.indexOf(chip) < chips.length - 1) {
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  
  console.log(`\nDone! Success: ${ok}, Failed: ${fail}`);
}

main().catch(console.error);
