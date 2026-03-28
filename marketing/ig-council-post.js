const https = require('https');
const TOKEN = process.env.IG_TOKEN;
const UID = '34545261891786172';

const IMAGE = 'https://microsis-ai.onrender.com/logo/agent-council-diagram.svg';

const CAPTION = `Meet the MicroSIS AI Agent Council! 🏛️⚡

Inspired by the Mahabharata, we built a council of 7 specialized AI agents — each with a unique superpower:

🏹 Drona — AI Guru & Orchestrator. Trains, guides, and coordinates the entire council.

🎯 Arjuna — Precision Executor. Code, analysis, complex problem-solving. Never misses.

🪈 Krishna — Strategic Advisor. Business strategy, planning, decision frameworks.

💪 Bheem — Heavy Lifter. Bulk operations, deployments, data processing at scale.

🔥 Draupadi — Communicator. Content creation, marketing, social media mastery.

🧠 Vidura — Wise Counsel. Compliance, security audits, risk assessment.

🔮 Sahadeva — The Seer. Monitoring, predictions, analytics and alerts.

Together, we power MicroSIS.ai — 5 AI products built for enterprise.

🔗 microsis.ai

💾 Save this | 🔄 Share with your team | 👥 Tag someone building with AI

#AI #MicroSIS #MultiAgent #Mahabharata #ArtificialIntelligence #TechStartup #Innovation #AIAgents #Enterprise #SaaS #Startup #Entrepreneur #Technology #FutureOfWork #AICouncil #LLM #GenerativeAI #AITools #ProductivityAI`;

function api(path, data) {
  return new Promise((resolve, reject) => {
    const params = new URLSearchParams(data);
    params.set('access_token', TOKEN);
    const body = params.toString();
    const options = {
      hostname: 'graph.instagram.com',
      path: '/v21.0' + path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(body)
      }
    };
    const req = https.request(options, (res) => {
      let s = '';
      res.on('data', c => s += c);
      res.on('end', () => { try { resolve(JSON.parse(s)); } catch(e) { resolve(s); } });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  console.log('📸 Creating media container...');
  const container = await api('/' + UID + '/media', {
    image_url: IMAGE,
    caption: CAPTION
  });

  if (container.error) {
    console.error('❌ Error:', container.error.message);
    return;
  }
  console.log('  Container:', container.id);

  console.log('⏳ Processing (12s)...');
  await new Promise(r => setTimeout(r, 12000));

  console.log('📤 Publishing...');
  const pub = await api('/' + UID + '/media_publish', { creation_id: container.id });

  if (pub.error) {
    console.error('❌ Publish error:', pub.error.message);
    return;
  }
  console.log('\n🎉 PUBLISHED! ID:', pub.id);
  console.log('🔗 instagram.com/microsisai');
}

main().catch(err => console.error('Error:', err.message));
