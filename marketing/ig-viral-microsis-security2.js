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

// Try multiple image URLs
const images = [
  'https://images.unsplash.com/photo-1510511459019-5dda7724fd87?w=1080&fit=crop&q=80',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1080&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1080&fit=crop&q=80',
  'https://images.pexels.com/photos/5380642/pexels-photo-5380642.jpeg?w=1080',
  'https://images.pexels.com/photos/60504/security-protection-anti-virus-software-60504.jpeg?w=1080'
];

const caption = `"We banned AI because of security concerns."

That's like banning electricity because of fire risk.

The real risk? Your competitors are using AI and you're not.

Here's how MicroSIS helps enterprises USE AI while keeping data locked down:

\u{1F512} GuardNet
AI threat detection in 0.3 seconds. Dark web monitoring. Phishing prevention. Your security team that never sleeps.

\u{1F4C4} DocMind
Auto-classifies EVERY document as Public, Internal, Confidential, or Secret. AI only touches what it's allowed to.

\u{1F6E1}\uFE0F ComplianceAI
Monitors 10,000+ regulations. Creates audit trails for every AI interaction. No shadow AI.

\u{1F4CA} PredictFlow
Predict security risks BEFORE they happen. Anomaly detection. Risk scoring. Zero data exposure.

\u{1F399}\uFE0F VoiceForge
Secure AI voice agents. On-premise option. Your data never leaves your infrastructure.

\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501

The companies winning in 2026 didn't ban AI.
They secured it with MicroSIS.

One platform. Five products. Zero compromises.

$79/mo \u2192 microsis.ai

\u{1F4BE} Save | \u{1F504} Share with your CTO | \u{1F464} Tag your IT team

#Cybersecurity #AI #DataSecurity #CISO #ZeroTrust #ArtificialIntelligence #MicroSIS #Enterprise #InfoSec #DataPrivacy #ThreatDetection #Productivity #Innovation #TechStartup #Entrepreneur #FutureOfWork #Viral #Explore`;

async function main() {
  for (let i = 0; i < images.length; i++) {
    console.log(`\nTrying image ${i + 1}/${images.length}: ${images[i].substring(0,60)}...`);
    const container = await igAPI('POST', `/${IG_USER_ID}/media`, {
      image_url: images[i],
      caption: caption
    });
    if (container.error) {
      console.log('  \u274C', container.error.message);
      continue;
    }
    console.log('  \u2705 Container:', container.id);
    console.log('  \u23F3 Processing (12s)...');
    await new Promise(r => setTimeout(r, 12000));
    
    const pub = await igAPI('POST', `/${IG_USER_ID}/media_publish`, { creation_id: container.id });
    if (pub.error) {
      console.log('  \u274C Publish:', pub.error.message);
      continue;
    }
    console.log('\n\u{1F389} PUBLISHED! ID:', pub.id);
    console.log('\u{1F517} instagram.com/microsisai');
    return;
  }
  console.log('\n\u274C All images failed.');
}

main().catch(err => console.error('Error:', err.message));
