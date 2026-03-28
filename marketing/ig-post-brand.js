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

const posts = [
  {
    name: 'Brand Launch',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1080&q=80',
    caption: `Introducing MicroSIS.ai ⚡

We built MicroSIS because the world doesn't need another AI demo. It needs AI that works.

5 products. 5 industries transformed. One platform:

📄 DocMind — AI Document Intelligence
🎙️ VoiceForge — AI Voice & Speech Platform  
🛡️ ComplianceAI — Regulatory Compliance Automation
📊 PredictFlow — Predictive Analytics Engine
🔒 GuardNet — AI Cybersecurity Shield

Real AI. Real solutions. Real results.

🔗 microsis.ai

#AI #SaaS #Enterprise #Startup #MicroSIS #Innovation #ArtificialIntelligence #Technology #B2B #AIProducts`
  },
  {
    name: 'DocMind',
    image: 'https://images.unsplash.com/photo-1568667256549-094345857637?w=1080&q=80',
    caption: `Stop drowning in paperwork. 📄

DocMind by MicroSIS reads, classifies, and extracts data from any document — invoices, contracts, medical records, you name it.

⚡ 99.7% accuracy
📊 12,000 docs/hour  
🌍 50+ languages
🔒 HIPAA & SOC 2 compliant

Your team spends 40% of their time on document processing. What if AI could do it in seconds?

🔗 microsis.ai

#AI #DocumentAI #LegalTech #HealthTech #Automation #OCR #MicroSIS #Enterprise`
  },
  {
    name: 'VoiceForge',
    image: 'https://images.unsplash.com/photo-1589903308904-1010c2294adc?w=1080&q=80',
    caption: `Your voice, amplified by AI. 🎙️✨

VoiceForge by MicroSIS lets you clone your voice in 30 seconds, generate speech in 40+ languages, and deploy AI voice agents — all from one platform.

Perfect for:
→ Content Creators
→ Call Centers  
→ E-learning
→ Telehealth

🔗 microsis.ai

#VoiceAI #AIVoice #ContentCreator #TTS #SaaS #MicroSIS #TextToSpeech #Innovation`
  },
  {
    name: 'ComplianceAI',
    image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1080&q=80',
    caption: `Compliance doesn't have to be chaos. 🛡️

ComplianceAI by MicroSIS monitors 10,000+ regulatory sources and auto-generates audit-ready reports.

→ Real-time regulatory monitoring
→ AI-powered impact analysis  
→ SOX, HIPAA, GDPR, PCI-DSS, Basel III
→ 70% cost reduction

Built for banking, healthcare, insurance & pharma.

🔗 microsis.ai

#Compliance #RegTech #AI #FinTech #HealthTech #Banking #HIPAA #GDPR #MicroSIS`
  },
  {
    name: 'PredictFlow',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1080&q=80',
    caption: `Predict demand. Prevent churn. Optimize pricing. All without writing a single line of code. 📊🤖

PredictFlow by MicroSIS makes enterprise-grade predictive analytics accessible to everyone.

→ Drag-and-drop model builder
→ AutoML tests 50+ algorithms
→ Sub-100ms prediction APIs
→ 100+ data connectors

No data science team required.

🔗 microsis.ai

#AI #PredictiveAnalytics #NoCode #DataScience #SaaS #MachineLearning #MicroSIS`
  },
  {
    name: 'GuardNet',
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1080&q=80',
    caption: `A cyberattack happens every 39 seconds. 🔒

43% target small businesses. 60% never recover.

GuardNet by MicroSIS provides AI-powered cybersecurity that detects, prevents, and responds to threats in real-time — starting at just $79/mo.

→ AI behavioral analysis
→ Continuous vulnerability scanning
→ Phishing prevention
→ Dark web monitoring

Enterprise security. SMB pricing. 🛡️

🔗 microsis.ai

#Cybersecurity #AI #InfoSec #SmallBusiness #CyberProtection #MicroSIS #Security`
  }
];

async function postOne(post) {
  console.log(`\n📸 Posting: ${post.name}`);
  console.log('  Creating container...');
  const container = await igAPI('POST', `/${IG_USER_ID}/media`, {
    image_url: post.image,
    caption: post.caption
  });
  if (container.error) {
    console.error(`  ❌ Error: ${container.error.message}`);
    return false;
  }
  console.log(`  Container: ${container.id}`);
  console.log('  ⏳ Processing (10s)...');
  await new Promise(r => setTimeout(r, 10000));
  
  console.log('  Publishing...');
  const pub = await igAPI('POST', `/${IG_USER_ID}/media_publish`, { creation_id: container.id });
  if (pub.error) {
    console.error(`  ❌ Publish error: ${pub.error.message}`);
    return false;
  }
  console.log(`  ✅ Published! ID: ${pub.id}`);
  return true;
}

async function main() {
  const index = parseInt(process.argv[2]);
  if (isNaN(index)) {
    console.log('Posts available:');
    posts.forEach((p, i) => console.log(`  ${i}: ${p.name}`));
    console.log('\nUsage: node ig-post-brand.js <index>');
    console.log('Or: node ig-post-brand.js all');
    return;
  }
  
  if (process.argv[2] === 'all') {
    for (let i = 0; i < posts.length; i++) {
      const ok = await postOne(posts[i]);
      if (ok && i < posts.length - 1) {
        console.log('  ⏳ Waiting 30s before next post...');
        await new Promise(r => setTimeout(r, 30000));
      }
    }
  } else {
    await postOne(posts[index]);
  }
}

main().catch(err => console.error('Error:', err.message));
