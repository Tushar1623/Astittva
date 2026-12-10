const cp = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function postJson(hostname, port, pathUrl, payload) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname,
        port,
        path: pathUrl,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve({ raw: data });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(JSON.stringify(payload));
    req.end();
  });
}

async function test() {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error('ADMIN_PASSWORD environment variable is required');
  }
  const loginRes = await postJson('localhost', 8000, '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'admin@astitva.com',
    password: adminPassword,
  });
  const code = process.env.BRIDGE_CODE || '';
  const targetUrl = `http://localhost:8000/admin_auth_bridge.html?code=${encodeURIComponent(code)}&theme=light&target=${encodeURIComponent('/admin')}`;
  const outPath = path.resolve('tmp/test_bridge_light.png');
  const tempProfile = path.join(process.env.TEMP || 'C:\\Windows\\Temp', 'ch_br_' + Date.now());

  const args = [
    '--headless=new',
    '--disable-gpu',
    `--user-data-dir=${tempProfile}`,
    '--window-size=1440,900',
    '--virtual-time-budget=5000',
    `--screenshot=${outPath}`,
    targetUrl
  ];

  console.log('Running Chrome...');
  cp.spawnSync(CHROME_PATH, args, { timeout: 25000 });
  try { fs.rmSync(tempProfile, { recursive: true, force: true }); } catch (e) {}

  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 0) {
    console.log('SUCCESS! Screenshot size:', fs.statSync(outPath).size, 'bytes');
  } else {
    console.log('FAILED to create screenshot');
  }
}

test().catch(console.error);

