const https = require('https');
const token = process.env.GH_TOKEN;
const data = JSON.stringify({
  name: 'microsis-ai',
  description: 'MicroSIS.ai - Enterprise AI Solutions Platform',
  private: true,
  auto_init: false
});
const options = {
  hostname: 'api.github.com',
  path: '/user/repos',
  method: 'POST',
  headers: {
    'Authorization': 'token ' + token,
    'User-Agent': 'MicroSIS',
    'Accept': 'application/vnd.github.v3+json',
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};
const req = https.request(options, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    const parsed = JSON.parse(body);
    if (parsed.html_url) {
      console.log('Repo created:', parsed.html_url);
    } else {
      console.log('Response:', body.slice(0, 500));
    }
  });
});
req.write(data);
req.end();
