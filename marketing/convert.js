const sharp = require('C:/Users/abc123/AppData/Roaming/npm/node_modules/openclaw/node_modules/sharp');
const fs = require('fs');
const svgBuf = fs.readFileSync('C:/Users/abc123/.openclaw/workspace/microsis/marketing/daily-post.svg');
sharp(svgBuf)
  .resize(1080, 1080)
  .png()
  .toFile('C:/Users/abc123/.openclaw/workspace/microsis/marketing/daily-post.png')
  .then(info => { console.log('PNG_OK'); process.exit(0); })
  .catch(err => { console.error('PNG_ERR', err.message); process.exit(1); });
