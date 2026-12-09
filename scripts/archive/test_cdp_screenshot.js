const cp = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TEMP_PROFILE = path.join(process.env.TEMP || 'C:\\Windows\\Temp', 'ch_cdp_' + Date.now());

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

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

async function main() {
  console.log('1. Logging in to get auth token...');
  const loginRes = await postJson('localhost', 8000, '/api/auth/login', {
    email: 'admin@astitva.com',
    password: 'Astitva@2026',
  });
  const token = loginRes.access_token;
  console.log('Token received:', token ? 'YES' : 'NO');

  console.log('2. Launching headless Chrome with remote debugging...');
  const chromeProc = cp.spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--disable-gpu',
      '--remote-debugging-port=9222',
      `--user-data-dir=${TEMP_PROFILE}`,
      '--window-size=1440,900',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  // Wait for Chrome to be ready
  let wsUrl = null;
  for (let i = 0; i < 20; i++) {
    try {
      await new Promise((r) => setTimeout(r, 500));
      const list = await getJson('http://localhost:9222/json');
      if (list && list.length > 0 && list[0].webSocketDebuggerUrl) {
        wsUrl = list[0].webSocketDebuggerUrl;
        break;
      }
    } catch (e) {}
  }

  if (!wsUrl) {
    console.error('Could not connect to Chrome CDP.');
    chromeProc.kill();
    return;
  }
  console.log('Connected to CDP endpoint:', wsUrl);

  const ws = new WebSocket(wsUrl);
  let id = 1;
  const pending = new Map();

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  };

  const send = (method, params = {}) => {
    return new Promise((resolve) => {
      const msgId = id++;
      pending.set(msgId, resolve);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  };

  await new Promise((r) => (ws.onopen = r));
  console.log('WebSocket connection opened.');

  await send('Page.enable');
  await send('Runtime.enable');

  // Navigate to login page first to establish origin
  console.log('Navigating to origin to set token...');
  await send('Page.navigate', { url: 'http://localhost:8000/admin/login' });
  await new Promise((r) => setTimeout(r, 2000));

  // Set localStorage
  await send('Runtime.evaluate', {
    expression: `
      localStorage.setItem('astitva_token', '${token}');
      localStorage.setItem('astittva_admin_theme', 'light');
      document.documentElement.dataset.adminTheme = 'light';
      document.documentElement.className = 'admin-theme-light';
    `,
  });

  // Navigate to dashboard
  console.log('Navigating to /admin with light theme...');
  await send('Page.navigate', { url: 'http://localhost:8000/admin' });
  await new Promise((r) => setTimeout(r, 3000));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  if (shot.result && shot.result.data) {
    const buf = Buffer.from(shot.result.data, 'base64');
    const outPath = path.resolve('tmp/test_admin_light.png');
    if (!fs.existsSync(path.dirname(outPath))) fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, buf);
    console.log('Captured test screenshot ->', outPath, `(${buf.length} bytes)`);
  } else {
    console.error('Screenshot failed:', shot);
  }

  ws.close();
  chromeProc.kill();
  try {
    fs.rmSync(TEMP_PROFILE, { recursive: true, force: true });
  } catch (e) {}
  console.log('Test completed successfully.');
}

main().catch(console.error);

