/**
 * run-daily-post.js - Full daily post pipeline for MicroSIS @microsisai
 * 1. Convert SVG to PNG (sharp)
 * 2. Ensure GitHub repo exists / push files
 * 3. Trigger Render deploy
 * 4. Wait for deploy (4 min)
 * 5. Post to Instagram
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const https = require('https');

const GH_TOKEN = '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';
const RENDER_KEY = 'rnd_2SAfZkPhpB8v5W3QAJH3ksrKdi2K';
const RENDER_SERVICE_ID = 'srv-d70q8hngi27c73cnpdmg';
const IG_USER_ID = '34545261891786172';
const IG_TOKEN = 'IGAAsiitS3VCdBZAFlyak03MDgzTkNlQnAzTlZAOQzlISXdfZAW1aTVBHWXd2a3BMa29tc0tkYnN1R3BLWGxnSWc2VnB3cVVmbjJKT3VKZA2E3LUZASNWptTTR5NmVNZAWxIVkF0eURiOVd6a0xNR3l4aHU2YUE1RGp6SWI2dUJfLVZAmUQZDZD';
const REPO_OWNER = 'jhemachandra';
const REPO_NAME = 'microsis-ai';
const IMAGE_URL = 'https://microsis-ai.onrender.com/marketing/daily-post.png';

const marketingDir = __dirname;
const svgPath = path.join(marketingDir, 'daily-post.svg');
const pngPath = path.join(marketingDir, 'daily-post.png');

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function apiRequest(hostname, path_, method, headers, body) {
  return new Promise((resolve, reject) => {
    const bodyStr = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
    const opts = {
      hostname,
      path: path_,
      method,
      headers: {
        ...headers,
        ...(bodyStr ? { 'Content-Length': Buffer.byteLength(bodyStr) } : {})
      }
    };
    const req = https.request(opts, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch (e) { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

function gh(path_, method, body) {
  return apiRequest('api.github.com', path_, method, {
    'Authorization': `token ${GH_TOKEN}`,
    'User-Agent': 'MicroSIS-Draupadi-Bot',
    'Accept': 'application/vnd.github.v3+json',
    'Content-Type': 'application/json'
  }, body);
}

async function ensureRepo() {
  const check = await gh(`/repos/${REPO_OWNER}/${REPO_NAME}`, 'GET');
  if (check.status === 200) {
    console.log('✅ Repo exists:', check.body.full_name);
    return true;
  }
  console.log('Creating repo...');
  const create = await gh('/user/repos', 'POST', {
    name: REPO_NAME,
    description: 'MicroSIS AI - Marketing Assets & Web',
    private: false,
    auto_init: true
  });
  console.log('Create repo status:', create.status);
  if (create.status === 201) {
    console.log('✅ Repo created:', create.body.full_name);
    await sleep(3000); // wait for init
    return true;
  }
  console.error('Failed to create repo:', JSON.stringify(create.body));
  return false;
}

async function getFileSha(remotePath) {
  const r = await gh(`/repos/${REPO_OWNER}/${REPO_NAME}/contents/${remotePath}`, 'GET');
  return r.status === 200 ? r.body.sha : null;
}

async function pushFile(localPath, remotePath, message) {
  const content = fs.readFileSync(localPath).toString('base64');
  const sha = await getFileSha(remotePath);
  const body = { message, content, branch: 'main' };
  if (sha) body.sha = sha;
  const r = await gh(`/repos/${REPO_OWNER}/${REPO_NAME}/contents/${remotePath}`, 'PUT', body);
  console.log(`Push ${remotePath}: ${r.status}`);
  if (r.status !== 200 && r.status !== 201) {
    console.error('Push error:', JSON.stringify(r.body).slice(0, 200));
  }
  return r;
}

async function triggerRenderDeploy() {
  const r = await apiRequest('api.render.com', `/v1/services/${RENDER_SERVICE_ID}/deploys`, 'POST', {
    'Authorization': `Bearer ${RENDER_KEY}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }, { clearCache: 'do_not_clear' });
  console.log('Render deploy trigger:', r.status);
  return r;
}

async function igCreateContainer(caption) {
  const params = new URLSearchParams({
    image_url: IMAGE_URL,
    caption,
    access_token: IG_TOKEN
  });
  const r = await apiRequest('graph.facebook.com', `/v19.0/${IG_USER_ID}/media?${params}`, 'POST', {
    'Content-Type': 'application/json'
  });
  console.log('IG container create:', r.status, JSON.stringify(r.body).slice(0, 200));
  return r;
}

async function igPublishContainer(containerId) {
  const params = new URLSearchParams({
    creation_id: containerId,
    access_token: IG_TOKEN
  });
  const r = await apiRequest('graph.facebook.com', `/v19.0/${IG_USER_ID}/media_publish?${params}`, 'POST', {
    'Content-Type': 'application/json'
  });
  console.log('IG publish:', r.status, JSON.stringify(r.body).slice(0, 200));
  return r;
}

const CAPTION = `🤖 Agentic AI is no longer the future — it's happening NOW.

73% of enterprises are deploying autonomous AI agents by end of 2026. Are you ready?

At MicroSIS, we're building the tools that put your enterprise ahead:
📄 DocMind — Intelligent document agents
🎙 VoiceForge — Voice AI automation  
🛡 ComplianceAI — AI for regulated industries
📈 PredictFlow — Predictive analytics engine
🔐 GuardNet — Enterprise AI security

The autonomous revolution is here. The question is: will you lead it or follow it?

🌐 Visit MicroSIS.ai to see how we're transforming enterprise operations.

#AgenticAI #EnterpriseAI #AIAgents #MicroSIS #FutureOfWork #AIAutomation #GenerativeAI #BusinessAI #ArtificialIntelligence #TechInnovation`;

async function main() {
  console.log('=== MicroSIS Daily Post Pipeline ===');
  console.log('Date:', new Date().toISOString());

  // Step 1: Convert SVG → PNG
  console.log('\n[1/5] Converting SVG to PNG...');
  const svgBuffer = fs.readFileSync(svgPath);
  await sharp(svgBuffer).resize(1080, 1080).png().toFile(pngPath);
  console.log('✅ PNG created:', pngPath);

  // Step 2: Ensure repo & push files
  console.log('\n[2/5] Pushing to GitHub...');
  const repoOk = await ensureRepo();
  if (!repoOk) { console.error('Repo setup failed, aborting.'); process.exit(1); }

  // Push a minimal index.html if first time
  const indexSha = await getFileSha('index.html');
  if (!indexSha) {
    await pushFile(
      path.join(marketingDir, '..', '..', 'SOUL.md'), // placeholder
      'index.html',
      'Add index.html placeholder'
    );
  }

  await pushFile(svgPath, 'marketing/daily-post.svg', `🎨 Daily post SVG: Agentic AI ${new Date().toISOString().split('T')[0]}`);
  await pushFile(pngPath, 'marketing/daily-post.png', `🖼 Daily post PNG: Agentic AI ${new Date().toISOString().split('T')[0]}`);

  // Step 3: Trigger Render deploy
  console.log('\n[3/5] Triggering Render deploy...');
  const deployResult = await triggerRenderDeploy();
  const deployId = deployResult.body?.id || deployResult.body?.deploy?.id || 'unknown';
  console.log('Deploy ID:', deployId);

  // Step 4: Wait 4 minutes
  console.log('\n[4/5] Waiting 4 minutes for Render to deploy...');
  await sleep(240000);
  console.log('✅ Wait complete.');

  // Step 5: Post to Instagram
  console.log('\n[5/5] Posting to Instagram...');
  const containerResult = await igCreateContainer(CAPTION);
  if (!containerResult.body?.id) {
    console.error('Failed to create IG container:', JSON.stringify(containerResult.body));
    // Try alternate endpoint version
    console.log('Trying v17.0...');
    const r2 = await apiRequest('graph.facebook.com', `/v17.0/${IG_USER_ID}/media`, 'POST', {
      'Content-Type': 'application/x-www-form-urlencoded'
    }, new URLSearchParams({ image_url: IMAGE_URL, caption: CAPTION, access_token: IG_TOKEN }).toString());
    console.log('v17 container:', r2.status, JSON.stringify(r2.body).slice(0, 300));
    if (!r2.body?.id) {
      console.error('IG container creation failed completely.');
      console.log('POST_ID: N/A - Instagram API error');
      process.exit(1);
    }
    const pubResult = await igPublishContainer(r2.body.id);
    console.log('\n🎉 POST COMPLETE!');
    console.log('POST_ID:', pubResult.body?.id || 'unknown');
    process.exit(0);
  }

  const publishResult = await igPublishContainer(containerResult.body.id);
  console.log('\n🎉 POST COMPLETE!');
  console.log('POST_ID:', publishResult.body?.id || 'unknown');
  
  if (publishResult.body?.id) {
    process.exit(0);
  } else {
    console.error('Publish may have failed:', JSON.stringify(publishResult.body));
    process.exit(1);
  }
}

main().catch(err => {
  console.error('FATAL:', err.message, err.stack);
  process.exit(1);
});
