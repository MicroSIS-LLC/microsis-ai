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
  // Carousel post - 5 slides for maximum engagement & saves
  const slides = [
    {
      // Slide 1: HOOK - Fear + Curiosity
      image: 'https://images.unsplash.com/photo-1563986768609-322da13575f2?w=1080&q=80',
    },
    {
      // Slide 2: The Problem
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1080&q=80',
    },
    {
      // Slide 3: The Framework
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1080&q=80',
    },
    {
      // Slide 4: AI + Security coexist
      image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1080&q=80',
    },
    {
      // Slide 5: CTA
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1080&q=80',
    }
  ];

  const caption = `🚨 91% of organizations had an AI-related security breach in 2025.

Yet companies using AI are 3x more productive.

So how do you get BOTH — security AND productivity?

Here's the 5-step framework smart CISOs are using right now 👇

━━━━━━━━━━━━━━━━━━

𝟏. 𝐙𝐞𝐫𝐨 𝐓𝐫𝐮𝐬𝐭 𝐀𝐫𝐜𝐡𝐢𝐭𝐞𝐜𝐭𝐮𝐫𝐞
Stop trusting. Start verifying.
→ Every user, every device, every request — authenticated
→ No more "inside the firewall = safe"
→ Microsegmentation for AI workloads

𝟐. 𝐀𝐈-𝐏𝐨𝐰𝐞𝐫𝐞𝐝 𝐓𝐡𝐫𝐞𝐚𝐭 𝐃𝐞𝐭𝐞𝐜𝐭𝐢𝐨𝐧
Fight AI with AI.
→ Behavioral analysis catches what rules miss
→ Real-time anomaly detection across all endpoints
→ 0.3 second average response time vs. 197 days without AI

𝟑. 𝐃𝐚𝐭𝐚 𝐂𝐥𝐚𝐬𝐬𝐢𝐟𝐢𝐜𝐚𝐭𝐢𝐨𝐧 + 𝐄𝐧𝐜𝐫𝐲𝐩𝐭𝐢𝐨𝐧
Not all data is equal. Treat it that way.
→ Auto-classify: Public / Internal / Confidential / Secret
→ End-to-end encryption for sensitive data
→ AI models trained on anonymized data only

𝟒. 𝐒𝐞𝐜𝐮𝐫𝐞 𝐀𝐈 𝐆𝐨𝐯𝐞𝐫𝐧𝐚𝐧𝐜𝐞
Let employees use AI — with guardrails.
→ Approved AI tools list (no shadow AI)
→ Data Loss Prevention (DLP) for AI prompts
→ Audit logs for every AI interaction
→ Private LLM deployments for sensitive workflows

𝟓. 𝐂𝐨𝐧𝐭𝐢𝐧𝐮𝐨𝐮𝐬 𝐌𝐨𝐧𝐢𝐭𝐨𝐫𝐢𝐧𝐠 + 𝐑𝐞𝐬𝐩𝐨𝐧𝐬𝐞
Security isn't a checklist. It's a heartbeat.
→ 24/7 AI-powered monitoring
→ Automated incident response playbooks
→ Dark web credential monitoring
→ Weekly vulnerability scans → daily → continuous

━━━━━━━━━━━━━━━━━━

💡 The companies that WIN in 2026 aren't choosing between AI and security.

They're using AI FOR security.

And they're 3x more productive while being MORE secure than companies that banned AI.

The question isn't "Should we use AI?"
The question is "Can we afford NOT to?"

🔒 MicroSIS GuardNet — AI cybersecurity that never sleeps.
Starting at $79/mo → microsis.ai

━━━━━━━━━━━━━━━━━━

💾 SAVE this for your next security meeting
🔄 SHARE with your IT team
👥 TAG a CISO who needs to see this

Follow @microsisai for more AI + security insights

#Cybersecurity #AI #InfoSec #DataSecurity #CISO #ZeroTrust #CyberAttack #DataBreach #ArtificialIntelligence #TechStartup #B2BSaaS #EnterpriseSecurity #CloudSecurity #Hacking #CyberSecurity2026 #DataPrivacy #SecurityAwareness #ThreatDetection #AIProductivity #DigitalTransformation #Innovation #Technology #SmallBusiness #Startup #Entrepreneur #Leadership #CTO #TechLeader #FutureOfWork #MicroSIS`;

  // Create carousel - first create individual media items
  console.log('📸 Creating carousel slides...\n');
  const childIds = [];

  for (let i = 0; i < slides.length; i++) {
    console.log(`  Slide ${i + 1}/${slides.length}...`);
    const child = await igAPI('POST', `/${IG_USER_ID}/media`, {
      image_url: slides[i].image,
      is_carousel_item: 'true'
    });
    if (child.error) {
      console.error(`  ❌ Slide ${i + 1} error: ${child.error.message}`);
      // Try single post fallback
      if (i === 0) {
        console.log('\n⚠️ Carousel failed. Posting as single image...');
        return postSingle(slides[0].image, caption);
      }
      return;
    }
    childIds.push(child.id);
    console.log(`  ✅ Slide ${i + 1}: ${child.id}`);
    // Small delay between slides
    await new Promise(r => setTimeout(r, 2000));
  }

  console.log(`\n📦 Creating carousel container (${childIds.length} slides)...`);
  const container = await igAPI('POST', `/${IG_USER_ID}/media`, {
    media_type: 'CAROUSEL',
    caption: caption,
    children: childIds.join(',')
  });

  if (container.error) {
    console.error('❌ Carousel container error:', container.error.message);
    console.log('\n⚠️ Falling back to single image post...');
    return postSingle(slides[0].image, caption);
  }
  console.log(`  Container: ${container.id}`);

  console.log('⏳ Processing (15s)...');
  await new Promise(r => setTimeout(r, 15000));

  console.log('📤 Publishing carousel...');
  const pub = await igAPI('POST', `/${IG_USER_ID}/media_publish`, { creation_id: container.id });
  if (pub.error) {
    console.error('❌ Publish error:', pub.error.message);
    return;
  }
  console.log(`\n🎉 CAROUSEL PUBLISHED! ID: ${pub.id}`);
  console.log('🔗 Check instagram.com/microsisai');
}

async function postSingle(imageUrl, caption) {
  console.log('📸 Creating single post...');
  const container = await igAPI('POST', `/${IG_USER_ID}/media`, {
    image_url: imageUrl,
    caption: caption
  });
  if (container.error) {
    console.error('❌ Error:', container.error.message);
    return;
  }
  console.log(`  Container: ${container.id}`);
  console.log('⏳ Processing (10s)...');
  await new Promise(r => setTimeout(r, 10000));
  console.log('📤 Publishing...');
  const pub = await igAPI('POST', `/${IG_USER_ID}/media_publish`, { creation_id: container.id });
  if (pub.error) {
    console.error('❌ Publish error:', pub.error.message);
    return;
  }
  console.log(`\n🎉 PUBLISHED! ID: ${pub.id}`);
  console.log('🔗 Check instagram.com/microsisai');
}

main().catch(err => console.error('Error:', err.message));
