const https = require('https');
const TOKEN = process.env.IG_TOKEN;

function fbAPI(endpoint) {
  return new Promise((resolve, reject) => {
    const url = `https://graph.facebook.com/v21.0${endpoint}${endpoint.includes('?') ? '&' : '?'}access_token=${TOKEN}`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`[${res.statusCode}] ${endpoint}`);
        try { resolve(JSON.parse(data)); } catch(e) { resolve(data); }
      });
    }).on('error', reject);
  });
}

async function main() {
  console.log('Testing via Facebook Graph API...\n');
  
  // Test 1: Debug token
  const debug = await fbAPI(`/debug_token?input_token=${TOKEN}`);
  console.log('Debug:', JSON.stringify(debug, null, 2));
  
  // Test 2: Get me
  const me = await fbAPI('/me?fields=id,name');
  console.log('\nMe:', JSON.stringify(me, null, 2));

  // Test 3: Get pages
  const pages = await fbAPI('/me/accounts?fields=id,name,instagram_business_account');
  console.log('\nPages:', JSON.stringify(pages, null, 2));
}

main().catch(err => console.error('Error:', err.message));
