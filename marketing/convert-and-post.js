const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const svgPath = path.join(__dirname, 'daily-post.svg');
const pngPath = path.join(__dirname, 'daily-post.png');

async function convertSvgToPng() {
  const svgBuffer = fs.readFileSync(svgPath);
  await sharp(svgBuffer)
    .png()
    .resize(1080, 1080)
    .toFile(pngPath);
  console.log('✅ SVG converted to PNG:', pngPath);
  return pngPath;
}

convertSvgToPng()
  .then(() => {
    console.log('Conversion complete.');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
  });
