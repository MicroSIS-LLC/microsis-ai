const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Try to use a Node-based SVG to PNG approach using Puppeteer or sharp
// First, let's try using the svg-to-png via sharp

async function main() {
  const svgPath = path.join(__dirname, 'crewai-post-image.svg');
  const pngPath = path.join(__dirname, 'crewai-post-image.png');

  try {
    const sharp = require('sharp');
    const svgBuffer = fs.readFileSync(svgPath);
    await sharp(svgBuffer).resize(1080, 1080).png().toFile(pngPath);
    console.log('✅ PNG created:', pngPath);
    console.log('   Size:', fs.statSync(pngPath).size, 'bytes');
  } catch (e) {
    console.log('sharp failed:', e.message);
    console.log('Trying canvas approach...');
    try {
      const { createCanvas, loadImage } = require('canvas');
      console.log('canvas not available either');
    } catch (e2) {
      console.log('canvas failed:', e2.message);
      console.log('\nNeither sharp nor canvas available. Installing sharp...');
    }
  }
}

main().catch(console.error);
