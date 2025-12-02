/**
 * Quick script to update WebSocket URL in HTML files
 * Usage: node update-websocket-url.js wss://your-server.com
 */

const fs = require('fs');
const path = require('path');

const wsUrl = process.argv[2];

if (!wsUrl) {
  console.log('Usage: node update-websocket-url.js <websocket-url>');
  console.log('Example: node update-websocket-url.js wss://my-app.railway.app');
  process.exit(1);
}

const files = [
  path.join(__dirname, 'public', 'index.html'),
  path.join(__dirname, 'netlify-dist', 'index.html')
];

files.forEach(filePath => {
  if (!fs.existsSync(filePath)) {
    console.log(`Skipping ${filePath} (not found)`);
    return;
  }

  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace the WS_SERVER_URL line
  const oldPattern = /const WS_SERVER_URL = window\.WS_SERVER_URL \|\|[\s\S]*?;/;
  const newLine = `const WS_SERVER_URL = '${wsUrl}';`;
  
  if (oldPattern.test(content)) {
    content = content.replace(oldPattern, newLine);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Updated: ${filePath}`);
    console.log(`   WebSocket URL: ${wsUrl}`);
  } else {
    console.log(`⚠️  Could not find WS_SERVER_URL in ${filePath}`);
  }
});

console.log('\n✅ Done! Now run: npm run build:netlify');
console.log('Then upload netlify-dist folder to Netlify.');

