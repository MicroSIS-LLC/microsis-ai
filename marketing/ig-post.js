const https = require('https');
const TOKEN = process.env.IG_TOKEN;
const IG_USER_ID = '34545261891786172';

function igAPI(method, endpoint, params) {
  return new Promise((resolve, reject) => {
    const url = new URL(`https://graph.instagram.com/v21.0${endpoint}`);
    let postData = null;

    if (method === 'GET') {
      Object.entries(params || {}).forEach(([k, v]) => url.searchParams.set(k, v));
      url.searchParams.set('access_token', TOKEN);
    }

    if (method === 'POST') {
      postData = new URLSearchParams(params || {});
      postData.set('access_token', TOKEN);
      postData = postData.toString();
    }

    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method,
      headers: method === 'POST' ? {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      } : {}
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`  [${res.statusCode}] ${method} ${endpoint}`);
        try { resolve(JSON.parse(data)); } catch(e) { resolve(data); }
      });
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function postImage(imageUrl, caption) {
  console.log(`\n📸 Creating media container...`);
  const container = await igAPI('POST', `/${IG_USER_ID}/media`, {
    image_url: imageUrl,
    caption: caption
  });

  if (container.error) {
    console.error('❌ Container error:', JSON.stringify(container.error));
    return null;
  }

  console.log(`  Container ID: ${container.id}`);

  // Wait a moment for processing
  console.log('  ⏳ Waiting for processing...');
  await new Promise(r => setTimeout(r, 5000));

  console.log(`📤 Publishing...`);
  const publish = await igAPI('POST', `/${IG_USER_ID}/media_publish`, {
    creation_id: container.id
  });

  if (publish.error) {
    console.error('❌ Publish error:', JSON.stringify(publish.error));
    return null;
  }

  console.log(`  ✅ Published! Media ID: ${publish.id}`);
  return publish.id;
}

async function main() {
  const imageUrl = process.argv[2];
  const caption = process.argv[3];

  if (!imageUrl || !caption) {
    console.log('Usage: node ig-post.js <image_url> <caption>');
    process.exit(1);
  }

  await postImage(imageUrl, caption);
}

main().catch(err => console.error('Error:', err.message));
