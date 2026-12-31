const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { discoverWindowsPrinters } = require('../printer/printerDiscovery');
const { printPdfWithSumatra } = require('../printer/sumatraPrinter');

let mainWindow = null;
let pollTimer = null;
let isPolling = false;
const processedJobs = new Set();

function getSumatraPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'bin', 'SumatraPDF.exe');
  }
  return path.join(__dirname, '..', '..', 'bin', 'SumatraPDF.exe');
}

function sendLog(msg) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('agent:log', msg);
  }
}

function sendStatus(running, label) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('agent:status', { running, label });
  }
}

async function reportStatus(apiBaseUrl, jobId, status, errorMessage) {
  try {
    await fetch(`${apiBaseUrl}/agent/jobs/${jobId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, errorMessage }),
    });
  } catch (err) {
    sendLog(`Status report failed for ${jobId}: ${err.message}`);
  }
}

async function processQueuedJob(config, job) {
  const { apiBaseUrl, printerName } = config;
  if (processedJobs.has(job.id)) return;
  processedJobs.add(job.id);

  let tempFile = null;
  try {
    sendLog(`New job ${job.jobCode} (${job.fileName}) -> downloading...`);
    await reportStatus(apiBaseUrl, job.id, 'PRINTING');

    if (!job.downloadUrl) {
      throw new Error('Missing signed download URL');
    }

    const res = await fetch(job.downloadUrl);
    if (!res.ok) throw new Error(`Download failed (${res.status})`);
    const buffer = Buffer.from(await res.arrayBuffer());

    const safeExt = job.fileName.toLowerCase().endsWith('.png')
      ? '.png'
      : job.fileName.toLowerCase().endsWith('.jpg') || job.fileName.toLowerCase().endsWith('.jpeg')
      ? '.jpg'
      : '.pdf';

    tempFile = path.join(os.tmpdir(), `printease-${job.jobCode}-${Date.now()}${safeExt}`);
    fs.writeFileSync(tempFile, buffer);

    sendLog(`Printing ${job.jobCode} on "${printerName}"...`);
    await printPdfWithSumatra({
      sumatraPath: getSumatraPath(),
      pdfPath: tempFile,
      printerName,
      settings: job.settings || {},
    });

    await reportStatus(apiBaseUrl, job.id, 'COMPLETED');
    sendLog(`Job ${job.jobCode} sent to printer successfully!`);
  } catch (err) {
    sendLog(`Job ${job.jobCode} failed: ${err.message}`);
    await reportStatus(apiBaseUrl, job.id, 'FAILED', err.message);
  } finally {
    if (tempFile && fs.existsSync(tempFile)) {
      try { fs.unlinkSync(tempFile); } catch {}
    }
  }
}

function stopAgent() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
  sendStatus(false, 'Disconnected');
  sendLog('Agent stopped.');
}

function startAgent(config) {
  stopAgent();
  const { shopCode, printerName, apiBaseUrl } = config;
  sendStatus(true, `Connected • ${shopCode}`);
  sendLog(`Listening for QUEUED jobs on shop "${shopCode}" -> "${printerName}"`);

  const tick = async () => {
    if (isPolling) return;
    isPolling = true;
    try {
      const res = await fetch(`${apiBaseUrl}/agent/jobs?shopCode=${encodeURIComponent(shopCode)}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        sendLog(`Poll error (${res.status}): ${data.error || 'Server error'}`);
        return;
      }
      const data = await res.json();
      const jobs = data.jobs || [];
      for (const job of jobs) {
        await processQueuedJob(config, job);
      }
    } catch (err) {
      sendLog(`Connection error: ${err.message}`);
    } finally {
      isPolling = false;
    }
  };

  tick();
  pollTimer = setInterval(tick, 4000);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 480,
    height: 640,
    title: 'PrintEase Print Agent',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer.html'));
}

ipcMain.handle('printers:list', () => discoverWindowsPrinters());
ipcMain.handle('agent:start', (_e, config) => startAgent(config));
ipcMain.handle('agent:stop', () => stopAgent());

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  stopAgent();
  if (process.platform !== 'darwin') app.quit();
});
