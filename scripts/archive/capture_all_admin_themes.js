const cp = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\lenovo\\.gemini\\antigravity\\brain\\ce7d1d68-0684-4780-be3a-ef1541488095';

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

function capture(url, outPath, width = 1440, height = 900) {
  const dir = path.dirname(outPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const tempProfile = path.join(process.env.TEMP || 'C:\\Windows\\Temp', 'ch_cap_' + Math.random().toString(36).slice(2));
  const args = [
    '--headless=new',
    '--disable-gpu',
    `--user-data-dir=${tempProfile}`,
    `--window-size=${width},${height}`,
    '--virtual-time-budget=6000',
    `--screenshot=${outPath}`,
    url,
  ];

  cp.spawnSync(CHROME_PATH, args, { timeout: 25000 });
  try {
    fs.rmSync(tempProfile, { recursive: true, force: true });
  } catch (e) {}

  return fs.existsSync(outPath) && fs.statSync(outPath).size > 0;
}

async function main() {
  console.log('1. Authenticating via env ADMIN_PASSWORD...');
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error('ADMIN_PASSWORD environment variable is required');
  }
  const loginRes = await postJson('localhost', 8000, '/api/auth/login', {
    email: process.env.ADMIN_EMAIL || 'admin@astitva.com',
    password: adminPassword,
  });

  const token = loginRes.access_token;
  if (!token) {
    console.error('Failed to obtain token:', loginRes);
    process.exit(1);
  }
  console.log('Authentication successful.');

  const pages = [
    { name: 'admin_dashboard', path: '/admin', title: 'Admin Dashboard' },
    { name: 'admin_resale_leads', path: '/admin/leads/resale', title: 'Resale Enquiries (Screenshot A)' },
    { name: 'admin_career_applications', path: '/admin/leads/careers', title: 'Career Applications (Screenshot B)' },
    { name: 'admin_property_leads', path: '/admin/leads/property', title: 'Property Leads (Screenshot C)' },
    { name: 'admin_recruitment_overview', path: '/admin/recruitment', title: 'Recruitment Overview (Screenshot D)' },
    { name: 'admin_resale_properties', path: '/admin/resale', title: 'Resale Properties (Screenshot E)' },
    { name: 'admin_recruitment_applications', path: '/admin/recruitment/applications', title: 'Candidate Pipeline (Screenshot F)' },
    { name: 'admin_properties', path: '/admin/properties', title: 'Properties Inventory' },
    { name: 'admin_blogs', path: '/admin/blogs', title: 'Blogs & Editorial' },
    { name: 'admin_users', path: '/admin/users', title: 'Team & User Accounts' },
  ];

  const themes = ['light', 'dark'];
  const results = [];

  for (const page of pages) {
    for (const theme of themes) {
      const fileName = `${page.name}_${theme}.png`;
      const outLocal = path.resolve('tmp', fileName);
      const outArtifact = path.join(ARTIFACT_DIR, fileName);

      const bridgeUrl = `http://localhost:8000/admin_auth_bridge.html?token=${token}&theme=${theme}&target=${encodeURIComponent(page.path)}`;

      console.log(`Capturing [${theme.toUpperCase()}] ${page.title} -> ${fileName}...`);
      const ok = capture(bridgeUrl, outLocal, 1440, 900);

      if (ok) {
        fs.copyFileSync(outLocal, outArtifact);
        const sz = fs.statSync(outArtifact).size;
        console.log(`  ✓ SUCCESS: ${sz} bytes`);
        results.push({ page: page.title, theme, status: 'OK', size: sz, file: fileName });
      } else {
        console.error(`  ✗ FAILED to capture ${fileName}`);
        results.push({ page: page.title, theme, status: 'FAILED' });
      }
    }
  }

  console.log('\n--- VERIFICATION SUMMARY ---');
  console.table(results);
}

main().catch(console.error);

