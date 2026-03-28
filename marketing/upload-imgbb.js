const https = require('https');
const fs = require('fs');
const path = require('path');

// Upload to imgbb (free image hosting with public URLs)
const IMGBB_KEY = '4b2e2e8a7e3d4a0b5c6f7d8e9a0b1c2d'; // placeholder, need real key

const pngPath = path.join(__dirname, 'crewai-post-image.png');
const imageData = fs.readFileSync(pngPath).toString('base64');

function uploadToImgbb(base64Image, key) {
  return new Promise((resolve, reject) => {
    const params = new URLSearchParams({
      key: key,
      image: base64Image,
      name: 'crewai-microsis'
    });
    const body = params.toString();
    const options = {
      hostname: 'api.imgbb.com',
      path: '/1/upload',
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(body)
      }
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch(e) { resolve(data); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  const key = process.env.IMGBB_KEY;
  if (!key) { console.log('Set IMGBB_KEY env var'); return; }
  console.log('Uploading to imgbb...');
  const result = await uploadToImgbb(imageData, key);
  console.log(JSON.stringify(result, null, 2));
  if (result.data && result.data.url) {
    console.log('\n✅ Image URL:', result.data.url);
    console.log('   Display URL:', result.data.display_url);
  }
}

main().catch(console.error);
