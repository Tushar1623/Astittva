const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.join(__dirname, '..');
const frontendDir = path.join(rootDir, 'frontend');
const webDir = path.join(rootDir, 'web');

const gitStatus = execSync('git status -s frontend/', { cwd: rootDir, encoding: 'utf8' });
const lines = gitStatus.split('\n').filter(Boolean);

let copiedCount = 0;
for (const line of lines) {
  const relPath = line.trim().split(/\s+/)[1];
  if (!relPath.startsWith('frontend/')) continue;
  
  const subPath = relPath.replace(/^frontend\//, '');
  const srcFile = path.join(frontendDir, subPath);
  const destFile = path.join(webDir, subPath);

  if (fs.existsSync(srcFile) && fs.statSync(srcFile).isFile()) {
    const destDir = path.dirname(destFile);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }
    fs.copyFileSync(srcFile, destFile);
    console.log(`Synced: ${subPath}`);
    copiedCount++;
  }
}

console.log(`Total files synced to web/: ${copiedCount}`);

