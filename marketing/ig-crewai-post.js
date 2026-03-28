const https = require('https');
const TOKEN = process.env.IG_TOKEN;
const UID = '34545261891786172';
const IMAGE = 'https://raw.githubusercontent.com/jhemachandra/microsis-ai/main/marketing/crewai-post-image.png';

const CAPTION = `The future of AI isn't one model. It's a team of agents working together. 🤖⚡

CrewAI just hit 100K+ GitHub stars — and here's why it's the #1 multi-agent framework in 2026:

🎯 Role-based agents — each agent has a job, tools, and expertise. Like hiring a specialist team.

🔗 Sequential & parallel workflows — agents hand off tasks automatically. No manual coordination.

🧠 Shared memory & context — agents learn from each other in real time.

⚡ Works with ANY LLM — GPT-4o, Claude, Gemini, Llama, Mistral. Your choice.

🛠️ 500+ tool integrations — web search, code execution, databases, APIs. All connected.

🚀 Production-ready — not just a demo. Real enterprise deployments running today.

━━━━━━━━━━

The companies building with multi-agent AI right now will own the next decade.

Are you building with CrewAI? Drop a 🤖 below

Follow @microsisai for daily AI insights
🔗 microsis.ai

💾 Save this | 🔄 Share with your dev team | 👥 Tag a developer

#CrewAI #AI #MultiAgent #ArtificialIntelligence #LLM #AIAgents #MachineLearning #Python #TechStartup #Developer #SoftwareEngineering #GPT4 #Claude #Gemini #OpenAI #AITools #Automation #FutureOfWork #MicroSIS #GenAI #AIFramework`;

function api(path, data) {
  return new Promise((resolve, reject) => {
    const params = new URLSearchParams(data);
    params.set('access_token', TOKEN);
    const body = params.toString();
    const options = {
      hostname: 'graph.instagram.com',
      path: '/v21.0' + path,
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(body) }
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
  console.log('📸 Creating container...');
  const container = await api('/' + UID + '/media', { image_url: IMAGE, caption: CAPTION });
  if (container.error) { console.error('❌', container.error.message); return; }
  console.log('  Container:', container.id);
  console.log('⏳ Processing (12s)...');
  await new Promise(r => setTimeout(r, 12000));
  console.log('📤 Publishing...');
  const pub = await api('/' + UID + '/media_publish', { creation_id: container.id });
  if (pub.error) { console.error('❌ Publish:', pub.error.message); return; }
  console.log('\n🎉 PUBLISHED! ID:', pub.id);
  console.log('🔗 instagram.com/microsisai');
}

main().catch(err => console.error('Error:', err.message));
