const https = require('https');
const crypto = require('crypto');

// X API credentials
const API_KEY = 'nnlpUO7R66OlXq3X0ZT1Xd9ig';
const API_SECRET = 'QitvLLJBnUv5X4SJDZEOMBCBLdQTmwrWX2kTZFqDiWXodHWjMT';
const ACCESS_TOKEN = '2037903530879533058-QLwaZD8MWHyGkK8MJxR4tkM3fLtgUw';
const ACCESS_SECRET = 'cYeIfXjMH6G0Fn7w79Hju3dqNwI0i7Wg6FX8kzrGqkZlh';

function percentEncode(str) {
  return encodeURIComponent(str).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
}

function buildOAuthHeader(method, url, params) {
  const oauthParams = {
    oauth_consumer_key: API_KEY,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: ACCESS_TOKEN,
    oauth_version: '1.0'
  };

  const allParams = { ...params, ...oauthParams };
  const sortedParams = Object.keys(allParams).sort().map(k =>
    `${percentEncode(k)}=${percentEncode(allParams[k])}`
  ).join('&');

  const sigBase = `${method}&${percentEncode(url)}&${percentEncode(sortedParams)}`;
  const sigKey = `${percentEncode(API_SECRET)}&${percentEncode(ACCESS_SECRET)}`;
  const signature = crypto.createHmac('sha1', sigKey).update(sigBase).digest('base64');

  oauthParams.oauth_signature = signature;

  const headerStr = 'OAuth ' + Object.keys(oauthParams).sort().map(k =>
    `${percentEncode(k)}="${percentEncode(oauthParams[k])}"`
  ).join(', ');

  return headerStr;
}

function postTweet(text) {
  return new Promise((resolve, reject) => {
    const url = 'https://api.twitter.com/2/tweets';
    const body = JSON.stringify({ text });
    const oauthHeader = buildOAuthHeader('POST', url, {});

    const options = {
      hostname: 'api.twitter.com',
      path: '/2/tweets',
      method: 'POST',
      headers: {
        'Authorization': oauthHeader,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        'User-Agent': 'MicroSIS-Bot'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        console.log('Status:', res.statusCode);
        try { resolve(JSON.parse(data)); } catch(e) { resolve(data); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

const tweets = [
  `The future of AI isn't one model. It's a TEAM of agents working together. 🤖⚡

CrewAI just hit 100K+ GitHub stars. Here's why it's the #1 multi-agent framework in 2026 👇`,

  `🎯 Role-based agents — each has a job, tools & expertise
🔗 Sequential & parallel workflows — automatic handoffs
🧠 Shared memory — agents learn from each other
⚡ Works with ANY LLM — GPT-4o, Claude, Gemini, Llama
🛠️ 500+ tool integrations
🚀 Production-ready in minutes

#CrewAI #AI #MultiAgent`,

  `The companies building multi-agent AI RIGHT NOW will own the next decade.

Are you building with CrewAI? 🤖

We built our entire MicroSIS AI Council on multi-agent architecture — 7 specialized agents, each with a unique superpower.

🔗 microsis.ai

#AI #CrewAI #ArtificialIntelligence #MicroSIS`
];

async function main() {
  console.log('🐦 Posting to X (Twitter)...\n');

  for (let i = 0; i < tweets.length; i++) {
    console.log(`Tweet ${i + 1}/${tweets.length}:`);
    console.log(tweets[i].substring(0, 60) + '...');
    const result = await postTweet(tweets[i]);

    if (result.data) {
      console.log(`✅ Posted! ID: ${result.data.id}`);
      console.log(`   https://x.com/i/web/status/${result.data.id}\n`);
    } else {
      console.log('❌ Error:', JSON.stringify(result));
      break;
    }

    if (i < tweets.length - 1) {
      console.log('⏳ Waiting 3s...');
      await new Promise(r => setTimeout(r, 3000));
    }
  }
  console.log('\n🎉 Done! Check your X profile.');
}

main().catch(err => console.error('Error:', err.message));
