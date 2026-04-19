const https = require('https');
const crypto = require('crypto');

const API_KEY = 'TdXSj6vZZlphDSGrIZpTHJQ6m';
const API_SECRET = 'BMsLoqrKkf05Y6jJNa0yUwpKvQSueEgrESVCpUQ1JkAMzzIyDd';
const ACCESS_TOKEN = '2037903530879533058-QKY5wCL5RsbarQqLKd1hOLxMSPzCrq';
const ACCESS_SECRET = '9ZBz0ItSHXEWqxZa8Im7bxaRkYMOSNGuZErBfPMCiKma6';

function percentEncode(str) {
  return encodeURIComponent(str).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
}

function buildOAuthHeader(method, baseUrl, params) {
  const oauthParams = {
    oauth_consumer_key: API_KEY,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: ACCESS_TOKEN,
    oauth_version: '1.0'
  };
  const allParams = { ...params, ...oauthParams };
  const sortedParams = Object.keys(allParams).sort()
    .map(k => `${percentEncode(k)}=${percentEncode(allParams[k])}`).join('&');
  const sigBase = `${method}&${percentEncode(baseUrl)}&${percentEncode(sortedParams)}`;
  const sigKey = `${percentEncode(API_SECRET)}&${percentEncode(ACCESS_SECRET)}`;
  const signature = crypto.createHmac('sha1', sigKey).update(sigBase).digest('base64');
  oauthParams.oauth_signature = signature;
  return 'OAuth ' + Object.keys(oauthParams).sort()
    .map(k => `${percentEncode(k)}="${percentEncode(oauthParams[k])}"`).join(', ');
}

// Test GET /2/users/me with OAuth 1.0a
function getMe() {
  return new Promise((resolve, reject) => {
    const baseUrl = 'https://api.twitter.com/2/users/me';
    const auth = buildOAuthHeader('GET', baseUrl, {});
    const options = {
      hostname: 'api.twitter.com',
      path: '/2/users/me?user.fields=name,username',
      headers: { 'Authorization': auth, 'User-Agent': 'MicroSIS' }
    };
    https.get(options, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        console.log('GET /users/me status:', res.statusCode);
        try { resolve(JSON.parse(d)); } catch(e) { resolve(d); }
      });
    }).on('error', reject);
  });
}

async function main() {
  console.log('Verifying X credentials...\n');
  const me = await getMe();
  console.log(JSON.stringify(me, null, 2));
}
main().catch(console.error);
