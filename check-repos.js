const https = require('https');
const token = process.env.GH_TOKEN;
const options = {
  hostname: 'api.github.com',
  path: '/user/repos?per_page=30&sort=created',
  headers: {
    'Authorization': 'token ' + token,
    'User-Agent': 'MicroSIS',
    'Accept': 'application/vnd.github.v3+json'
  }
};
https.get(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    const repos = JSON.parse(data);
    if (Array.isArray(repos)) {
      console.log('Your repos:');
      repos.forEach(r => console.log(' -', r.full_name));
    } else {
      console.log('Response:', data.slice(0, 500));
    }
  });
});
