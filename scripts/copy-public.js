/**
 * Script to copy public files to netlify-dist for Netlify deployment
 * Also injects WebSocket URL from environment variable into HTML
 */

const fs = require('fs');
const path = require('path');

const sourceDir = path.join(__dirname, '..', 'public');
const destDir = path.join(__dirname, '..', 'netlify-dist');

// Get WebSocket URL from environment variable
const wsServerUrl = process.env.WS_SERVER_URL || '';

// Create destination directory if it doesn't exist
if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

// Copy all files from public to netlify-dist
function copyRecursive(src, dest) {
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      if (!fs.existsSync(destPath)) {
        fs.mkdirSync(destPath, { recursive: true });
      }
      copyRecursive(srcPath, destPath);
    } else {
      // Special handling for index.html - inject WebSocket URL
      if (entry.name === 'index.html' && wsServerUrl) {
        let content = fs.readFileSync(srcPath, 'utf8');
        // Replace the WS_SERVER_URL placeholder or default
        content = content.replace(
          /const WS_SERVER_URL = window\.WS_SERVER_URL \|\|[\s\S]*?;/,
          `const WS_SERVER_URL = '${wsServerUrl}';`
        );
        fs.writeFileSync(destPath, content, 'utf8');
        console.log(`Copied and updated: ${entry.name} (WS URL: ${wsServerUrl})`);
      } else {
        fs.copyFileSync(srcPath, destPath);
        console.log(`Copied: ${entry.name}`);
      }
    }
  }
}

console.log('Copying public files to netlify-dist...');
if (wsServerUrl) {
  console.log(`Using WebSocket URL: ${wsServerUrl}`);
} else {
  console.log('Warning: WS_SERVER_URL not set. Using default fallback.');
}
copyRecursive(sourceDir, destDir);
console.log('Done!');

