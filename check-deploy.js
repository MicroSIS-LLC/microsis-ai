const https = require('https');
const RENDER_API_KEY = process.env.RENDER_KEY;
const SERVICE_ID = 'srv-d70q8hngi27c73cnpdmg';

function renderAPI(endpoint) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.render.com',
      path: `/v1${endpoint}`,
      headers: {
        'Authorization': `Bearer ${RENDER_API_KEY}`,
        'Accept': 'application/json'
      }
    };
    https.get(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

async function main() {
  // Check latest deploy
  const deploys = await renderAPI(`/services/${SERVICE_ID}/deploys?limit=1`);
  if (deploys && deploys.length > 0) {
    const d = deploys[0].deploy || deploys[0];
    console.log('Deploy ID:', d.id);
    console.log('Status:', d.status);
    console.log('Created:', d.createdAt);
    console.log('Updated:', d.updatedAt);
    if (d.finishedAt) console.log('Finished:', d.finishedAt);
  }

  // Check service
  const svc = await renderAPI(`/services/${SERVICE_ID}`);
  if (svc) {
    const s = svc.service || svc;
    console.log('\nService:', s.name);
    console.log('URL:', s.serviceDetails ? s.serviceDetails.url : 'N/A');
    console.log('Suspended:', s.suspended);
  }
}

main().catch(err => console.error('Error:', err.message));
