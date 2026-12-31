const { discoverWindowsPrinters } = require('../printer/printerDiscovery');

function startHeartbeat({ apiBaseUrl, deviceToken, intervalMs = 30000, onTick }) {
  let timer = null;
  let stopped = false;

  async function sendBeat() {
    if (stopped) return;
    const printers = await discoverWindowsPrinters();
    if (typeof onTick === 'function') {
      onTick({ printers, at: new Date().toISOString() });
    }

    if (!apiBaseUrl || !deviceToken) return;

    try {
      await fetch(`${apiBaseUrl}/agent/heartbeat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-agent-token': deviceToken,
        },
        body: JSON.stringify({
          printers,
          appVersion: '0.1.0',
          osVersion: process.platform,
        }),
      });
    } catch (err) {
      console.warn('[Heartbeat] Failed:', err.message);
    }
  }

  sendBeat();
  timer = setInterval(sendBeat, intervalMs);

  return () => {
    stopped = true;
    if (timer) clearInterval(timer);
  };
}

module.exports = { startHeartbeat };
