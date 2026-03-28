const https = require('https');
const BOT_TOKEN = '8585268044:AAEW-gs9_a1AIB8PzXfbJW7BjMElA9zomtE';

function tgAPI(method, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const opts = {
      hostname: 'api.telegram.org',
      path: `/bot${BOT_TOKEN}/${method}`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
    };
    const req = https.request(opts, res => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => { try { resolve(JSON.parse(b)); } catch(e) { resolve(b); } });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function main() {
  // Set bot name
  console.log('Setting bot name to Drona...');
  const nameResult = await tgAPI('setMyName', { name: 'Drona' });
  console.log('Name:', JSON.stringify(nameResult));

  // Set bot description  
  console.log('\nSetting bot description...');
  const descResult = await tgAPI('setMyDescription', { 
    description: 'I am Drona — AI Guru and master orchestrator of the MicroSIS AI Council. Named after Dronacharya from the Mahabharata. I train, guide, and coordinate AI agents to serve you.'
  });
  console.log('Description:', JSON.stringify(descResult));

  // Set short description
  console.log('\nSetting short description...');
  const shortResult = await tgAPI('setMyShortDescription', {
    short_description: 'Drona — AI Guru | MicroSIS.ai'
  });
  console.log('Short desc:', JSON.stringify(shortResult));

  // Verify
  console.log('\nVerifying...');
  const me = await tgAPI('getMe', {});
  console.log('Bot info:', JSON.stringify(me, null, 2));
}

main().catch(err => console.error('Error:', err.message));
