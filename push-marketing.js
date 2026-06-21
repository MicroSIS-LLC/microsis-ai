const https = require('https');
const fs = require('fs');
const path = require('path');

const GITHUB_TOKEN = process.env.GH_TOKEN;
const OWNER = 'jhemachandra';
const REPO = 'microsis-ai';
const BRANCH = 'main';

if (!GITHUB_TOKEN) {
  console.error('ERROR: Set GH_TOKEN environment variable');
  process.exit(1);
}

function githubAPI(method, endpoint, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'api.github.com',
      path: `/repos/${OWNER}/${REPO}${endpoint}`,
      method,
      headers: {
        'Authorization': `token ${GITHUB_TOKEN}`,
        'User-Agent': 'MicroSIS-Deploy',
        'Accept': 'application/vnd.github.v3+json',
        ...(data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {})
      }
    };
    const req = https.request(options, (res) => {
      let responseData = '';
      res.on('data', chunk => responseData += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          if (res.statusCode >= 400) {
            reject(new Error(`GitHub API ${res.statusCode}: ${parsed.message || responseData}`));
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

async function pushFile(repoPath, localPath, commitMsg) {
  const content = fs.readFileSync(localPath).toString('base64');
  
  // Check if file exists to get its SHA (needed for updates)
  let sha;
  try {
    const existing = await githubAPI('GET', `/contents/${repoPath}`);
    sha = existing.sha;
    console.log(`  Updating existing file (sha: ${sha.slice(0,7)})`);
  } catch(e) {
    console.log('  Creating new file');
  }

  const payload = {
    message: commitMsg,
    content,
    branch: BRANCH
  };
  if (sha) payload.sha = sha;

  const result = await githubAPI('PUT', `/contents/${repoPath}`, payload);
  return result;
}

async function main() {
  console.log('🚀 Pushing marketing assets to GitHub...\n');

  const baseDir = path.join(__dirname);

  // Push SVG
  console.log('📤 Uploading daily-post.svg...');
  await pushFile(
    'marketing/daily-post.svg',
    path.join(baseDir, 'marketing/daily-post.svg'),
    '🎨 Daily post: AI Agents Are Replacing Teams [Jun 13, 2026]'
  );
  console.log('  ✅ SVG pushed');

  // Push PNG
  console.log('📤 Uploading daily-post.png...');
  await pushFile(
    'marketing/daily-post.png',
    path.join(baseDir, 'marketing/daily-post.png'),
    '🖼️ Daily post PNG: AI Agents Are Replacing Teams [Jun 13, 2026]'
  );
  console.log('  ✅ PNG pushed');

  console.log('\n✅ Marketing assets pushed to GitHub!');
  console.log(`🔗 https://github.com/${OWNER}/${REPO}/tree/${BRANCH}/marketing`);
}

main().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
