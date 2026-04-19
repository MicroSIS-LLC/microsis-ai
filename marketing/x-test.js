const https = require('https');

const BEARER_TOKEN = process.env.X_BEARER;

function xAPI(endpoint) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.twitter.com',
      path: endpoint,
      headers: {
        'Authorization': `Bearer ${BEARER_TOKEN}`,
        'User-Agent': 'MicroSIS-Bot'
      }
    };
    https.get(options, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        console.log('Status:', res.statusCode);
        try { resolve(JSON.parse(data)); } catch(e) { resolve(data); }
      });
    }).on('error', reject);
  });
}

async function main() {
  console.log('Testing X (Twitter) connection...\n');
  const me = await xAPI('/2/users/me?user.fields=name,username,public_metrics');
  console.log(JSON.stringify(me, null, 2));
}

main().catch(err => console.error('Error:', err.message));
