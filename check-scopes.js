const https = require('https');
const token = process.env.GH_TOKEN;
const options = {
  hostname: 'api.github.com',
  path: '/user',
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
    console.log('Scopes:', res.headers['x-oauth-scopes']);
    const user = JSON.parse(data);
    console.log('Username:', user.login);
    console.log('Name:', user.name);
  });
});
