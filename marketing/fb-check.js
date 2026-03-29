const https = require('https');
const TOKEN = process.env.IG_TOKEN;

function fbAPI(endpoint) {
  return new Promise((resolve, reject) => {
    const url = `https://graph.facebook.com/v21.0${endpoint}${endpoint.includes('?') ? '&' : '?'}access_token=${TOKEN}`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch(e) { resolve(data); } });
    }).on('error', reject);
  });
}

async function main() {
  console.log('Checking Facebook Pages...\n');
  
  // Try to get pages
  const pages = await fbAPI('/me/accounts?fields=id,name,access_token,category');
  console.log('Pages:', JSON.stringify(pages, null, 2));
  
  // Try user info
  const me = await fbAPI('/me?fields=id,name');
  console.log('\nUser:', JSON.stringify(me, null, 2));
}

main().catch(err => console.error('Error:', err.message));
