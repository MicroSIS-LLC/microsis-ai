const https = require('https');
const TOKEN = process.env.IG_TOKEN;
const IG_USER_ID = '34545261891786172';

function igAPI(method, endpoint, params) {
  return new Promise((resolve, reject) => {
    const url = new URL(`https://graph.instagram.com/v21.0${endpoint}`);
    let postData = null;
    if (method === 'POST') {
      postData = new URLSearchParams(params || {});
      postData.set('access_token', TOKEN);
      postData = postData.toString();
    }
    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method,
      headers: method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(postData) } : {}
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch(e) { resolve(data); } });
    });
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

async function main() {
  const caption = `"We banned AI because of security concerns."

That's like banning electricity because of fire risk.

The real risk? Your competitors are using AI and you're not.

Here's how MicroSIS helps enterprises USE AI while keeping data locked down:

\u{1F512} GuardNet
AI threat detection in 0.3 seconds. Dark web monitoring. Phishing prevention. Your security team that never sleeps.

\u{1F4C4} DocMind
Auto-classifies EVERY document as Public, Internal, Confidential, or Secret. AI only touches what it's allowed to. HIPAA & SOC 2 compliant.

\u{1F6E1}\uFE0F ComplianceAI
Automated compliance guardrails. Monitors 10,000+ regulations. Creates audit trails for every AI interaction. No shadow AI.

\u{1F4CA} PredictFlow
Predict security risks BEFORE they happen. Anomaly detection. Risk scoring. All without exposing sensitive data.

\u{1F399}\uFE0F VoiceForge
Secure AI voice agents. On-premise deployment. Your customer data never leaves your infrastructure.

\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501

The companies winning in 2026 didn't ban AI.

They secured it with MicroSIS.

One platform. Five products. Zero compromises on security.

$79/mo \u2192 microsis.ai

\u{1F4BE} Save this | \u{1F504} Share with your CTO | \u{1F464} Tag your IT team

#Cybersecurity #AI #DataSecurity #CISO #ZeroTrust #ArtificialIntelligence #MicroSIS #Enterprise #SaaS #InfoSec #DataPrivacy #CloudSecurity #ThreatDetection #Productivity #Innovation #TechStartup #Entrepreneur #FutureOfWork`;

  console.log('Caption length:', caption.length, 'chars');

  const image = 'https://images.unsplash.com/photo-1563986768609-322da13575f2?w=1080&q=80';

  console.log('\n\u{1F4F8} Creating post...');
  const container = await igAPI('POST', `/${IG_USER_ID}/media`, {
    image_url: image,
    caption: caption
  });

  if (container.error) {
    console.error('\u274C Error:', container.error.message);
    return;
  }
  console.log('  Container:', container.id);

  console.log('\u23F3 Processing (10s)...');
  await new Promise(r => setTimeout(r, 10000));

  console.log('\u{1F4E4} Publishing...');
  const pub = await igAPI('POST', `/${IG_USER_ID}/media_publish`, { creation_id: container.id });
  if (pub.error) {
    console.error('\u274C Publish error:', pub.error.message);
    return;
  }
  console.log('\n\u{1F389} PUBLISHED! ID:', pub.id);
  console.log('\u{1F517} Check instagram.com/microsisai');
}

main().catch(err => console.error('Error:', err.message));
