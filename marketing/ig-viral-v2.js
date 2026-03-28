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
  const caption = `\u{1F6A8} 91% of organizations had an AI security breach in 2025.

Yet AI-powered companies are 3x more productive.

Here's the 5-step framework to get BOTH \u{1F447}

\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}

1\uFE0F\u20E3 ZERO TRUST ARCHITECTURE
Every user, device, request \u2014 verified. No exceptions.
"Inside the firewall = safe" is dead.

2\uFE0F\u20E3 AI-POWERED THREAT DETECTION
Fight AI with AI. Behavioral analysis catches what rules miss.
0.3s response time vs 197 days without.

3\uFE0F\u20E3 DATA CLASSIFICATION + ENCRYPTION
Auto-classify: Public / Internal / Confidential / Secret.
AI models trained on anonymized data ONLY.

4\uFE0F\u20E3 SECURE AI GOVERNANCE
Let employees use AI \u2014 with guardrails.
\u2192 Approved AI tools (no shadow AI)
\u2192 DLP for AI prompts
\u2192 Private LLMs for sensitive work

5\uFE0F\u20E3 CONTINUOUS MONITORING
Security isn't a checklist. It's a heartbeat.
24/7 AI monitoring + automated incident response.

\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}\u{2501}

The winners in 2026 aren't choosing between AI and security.

They're using AI FOR security. And they're 3x more productive.

\u{1F512} MicroSIS GuardNet \u2014 AI cybersecurity that never sleeps.
$79/mo \u2192 microsis.ai

\u{1F4BE} SAVE this for your next security meeting
\u{1F504} SHARE with your IT team

#Cybersecurity #AI #InfoSec #DataSecurity #CISO #ZeroTrust #CyberAttack #ArtificialIntelligence #TechStartup #EnterpriseSecurity #DataPrivacy #SecurityAwareness #ThreatDetection #AIProductivity #DigitalTransformation #Innovation #Technology #Entrepreneur #MicroSIS #FutureOfWork`;

  console.log(`Caption length: ${caption.length} chars`);

  const image = 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1080&q=80';

  console.log('\n\u{1F4F8} Creating post...');
  const container = await igAPI('POST', `/${IG_USER_ID}/media`, {
    image_url: image,
    caption: caption
  });

  if (container.error) {
    console.error('\u274C Error:', container.error.message);
    return;
  }
  console.log(`  Container: ${container.id}`);

  console.log('\u23F3 Processing (10s)...');
  await new Promise(r => setTimeout(r, 10000));

  console.log('\u{1F4E4} Publishing...');
  const pub = await igAPI('POST', `/${IG_USER_ID}/media_publish`, { creation_id: container.id });
  if (pub.error) {
    console.error('\u274C Publish error:', pub.error.message);
    return;
  }
  console.log(`\n\u{1F389} PUBLISHED! ID: ${pub.id}`);
  console.log('\u{1F517} Check instagram.com/microsisai');
}

main().catch(err => console.error('Error:', err.message));
