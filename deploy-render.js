const https = require('https');

const RENDER_API_KEY = process.env.RENDER_KEY;
const GITHUB_OWNER = 'jhemachandra';
const GITHUB_REPO = 'microsis-ai';

function renderAPI(method, endpoint, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'api.render.com',
      path: `/v1${endpoint}`,
      method,
      headers: {
        'Authorization': `Bearer ${RENDER_API_KEY}`,
        'Accept': 'application/json',
        ...(data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {})
      }
    };
    const req = https.request(options, (res) => {
      let responseData = '';
      res.on('data', chunk => responseData += chunk);
      res.on('end', () => {
        console.log(`  [${method} ${endpoint}] Status: ${res.statusCode}`);
        try {
          const parsed = JSON.parse(responseData);
          if (res.statusCode >= 400) {
            console.log('  Error:', JSON.stringify(parsed, null, 2));
            reject(new Error(`Render API ${res.statusCode}: ${parsed.message || responseData}`));
          } else {
            resolve(parsed);
          }
        } catch (e) {
          resolve(responseData);
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function main() {
  console.log('🚀 Deploying MicroSIS to Render...\n');

  // Step 1: Check if service already exists
  console.log('🔍 Checking existing services...');
  const services = await renderAPI('GET', '/services?limit=50');
  let service = null;
  
  if (Array.isArray(services)) {
    service = services.find(s => s.service && s.service.name === 'microsis-ai');
    if (service) service = service.service;
  }

  if (service) {
    console.log(`  Found existing service: ${service.id}`);
    console.log(`  URL: ${service.serviceDetails.url}`);
    
    // Trigger a deploy
    console.log('\n🔄 Triggering new deploy...');
    const deploy = await renderAPI('POST', `/services/${service.id}/deploys`);
    console.log('  Deploy triggered!');
    console.log(`  Deploy ID: ${deploy.id}`);
  } else {
    // Step 2: Create new web service
    console.log('\n📦 Creating new web service...');
    const createPayload = {
      type: 'web_service',
      name: 'microsis-ai',
      repo: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`,
      autoDeploy: 'yes',
      branch: 'main',
      plan: 'free',
      runtime: 'node',
      region: 'oregon',
      buildCommand: 'npm install',
      startCommand: 'node server.js',
      envVars: [
        { key: 'NODE_ENV', value: 'production' },
        { key: 'PORT', value: '3000' }
      ]
    };

    service = await renderAPI('POST', '/services', createPayload);
    if (service.service) service = service.service;
    console.log(`  ✅ Service created!`);
    console.log(`  ID: ${service.id}`);
    console.log(`  URL: ${service.serviceDetails ? service.serviceDetails.url : 'pending...'}`);
  }

  console.log('\n✅ Deployment initiated!');
  console.log('🌐 Your site will be live at: https://microsis-ai.onrender.com');
  console.log('⏱️  First deploy takes 2-5 minutes. Check Render dashboard for status.');
  console.log('\n📋 Next steps:');
  console.log('   1. Wait for deploy to finish on render.com dashboard');
  console.log('   2. Add custom domain "microsis.ai" in Render settings');
  console.log('   3. Update DNS in Google Domains');
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
