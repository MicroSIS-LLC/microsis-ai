const https = require('https');

const TOKEN = process.env.IG_TOKEN;

// First get the Instagram user ID and verify token
function igAPI(endpoint) {
  return new Promise((resolve, reject) => {
    const url = new URL(`https://graph.instagram.com${endpoint}`);
    if (!url.searchParams.has('access_token')) {
      url.searchParams.set('access_token', TOKEN);
    }
    https.get(url.toString(), (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`[${res.statusCode}] ${endpoint}`);
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    }).on('error', reject);
  });
}

async function main() {
  console.log('🔍 Verifying Instagram token...\n');
  
  // Get user info
  const me = await igAPI('/me?fields=id,username,account_type,media_count');
  console.log('User:', JSON.stringify(me, null, 2));
  
  if (me.id) {
    console.log(`\n✅ Connected! Username: ${me.username}, ID: ${me.id}`);
    console.log(`   Account type: ${me.account_type}`);
    console.log(`   Media count: ${me.media_count}`);
    
    // Check permissions
    const perms = await igAPI(`/me/accounts?fields=id,name,instagram_business_account`);
    console.log('\nPages/Accounts:', JSON.stringify(perms, null, 2));
  } else {
    console.log('\n❌ Token verification failed:', JSON.stringify(me));
  }
}

main().catch(err => console.error('Error:', err.message));
