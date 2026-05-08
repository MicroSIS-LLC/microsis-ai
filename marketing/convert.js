const sharp = require('C:/Users/abc123/AppData/Roaming/npm/node_modules/openclaw/node_modules/sharp');
sharp('C:/Users/abc123/.openclaw/workspace/microsis/marketing/daily-post.svg')
  .png()
  .toFile('C:/Users/abc123/.openclaw/workspace/microsis/marketing/daily-post.png')
  .then(info => { console.log('PNG created:', JSON.stringify(info)); })
  .catch(err => { console.error('ERROR:', err.message); process.exit(1); });
