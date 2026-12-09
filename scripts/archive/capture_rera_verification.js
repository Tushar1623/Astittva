const cp = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TEMP_PROFILE = path.join(process.env.TEMP || 'C:\\Windows\\Temp', 'ch_rera_cdp_' + Date.now());
const ART_DIR = 'C:\\Users\\lenovo\\.gemini\\antigravity\\brain\\ce7d1d68-0684-4780-be3a-ef1541488095';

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

async function capture() {
  console.log('1. Launching Chrome...');
  const chromeProc = cp.spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--disable-gpu',
      '--remote-debugging-port=9333',
      `--user-data-dir=${TEMP_PROFILE}`,
      '--window-size=1440,900',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let wsUrl = null;
  for (let i = 0; i < 25; i++) {
    try {
      await new Promise((r) => setTimeout(r, 400));
      const list = await getJson('http://localhost:9333/json');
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

  const WebSocket = globalThis.WebSocket;
  let ws = new WebSocket(wsUrl);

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
  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');

  const targets = [
    {
      name: 'rera_footer_desktop.png',
      url: 'http://localhost:3000/',
      width: 1440,
      height: 900,
      scrollExpr: `window.scrollTo(0, document.body.scrollHeight);`
    },
    {
      name: 'rera_footer_mobile.png',
      url: 'http://localhost:3000/',
      width: 390,
      height: 844,
      scrollExpr: `window.scrollTo(0, document.body.scrollHeight);`
    },
    {
      name: 'rera_about_desktop.png',
      url: 'http://localhost:3000/about',
      width: 1440,
      height: 950,
      scrollExpr: `const el = Array.from(document.querySelectorAll('div, p')).find(e => e.textContent.includes('Regulatory Compliance')); if (el) el.scrollIntoView({ block: 'center' });`
    },
    {
      name: 'rera_about_mobile.png',
      url: 'http://localhost:3000/about',
      width: 390,
      height: 844,
      scrollExpr: `const el = Array.from(document.querySelectorAll('div, p')).find(e => e.textContent.includes('Regulatory Compliance')); if (el) el.scrollIntoView({ block: 'center' });`
    }
  ];

  for (const t of targets) {
    console.log(`Capturing ${t.name}...`);
    await send('Emulation.setDeviceMetricsOverride', {
      width: t.width,
      height: t.height,
      deviceScaleFactor: 1,
      mobile: t.width < 768,
    });

    await send('Page.navigate', { url: t.url });
    await new Promise((r) => setTimeout(r, 2000));

    if (t.scrollExpr) {
      await send('Runtime.evaluate', { expression: t.scrollExpr });
      await new Promise((r) => setTimeout(r, 1000));
    }

    const scr = await send('Page.captureScreenshot', { format: 'png' });
    if (scr && scr.result && scr.result.data) {
      const outPath = path.join(ART_DIR, t.name);
      fs.writeFileSync(outPath, Buffer.from(scr.result.data, 'base64'));
      console.log(`Saved: ${outPath} (${fs.statSync(outPath).size} bytes)`);
    } else {
      console.error(`Failed to capture ${t.name}`);
    }
  }

  ws.close();
  chromeProc.kill();
  try {
    fs.rmSync(TEMP_PROFILE, { recursive: true, force: true });
  } catch (e) {}
  console.log('Capture complete!');
}

capture().catch(console.error);
