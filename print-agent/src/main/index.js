const { app, BrowserWindow } = require('electron');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 480,
    height: 600,
    title: 'PrintEase Print Agent',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadURL(
    'data:text/html;charset=utf-8,' +
      encodeURIComponent(`
        <!doctype html>
        <html>
          <head><title>PrintEase Print Agent</title></head>
          <body style="font-family:system-ui;background:#F8FAFC;color:#0F172A;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
            <div style="text-align:center;padding:24px;">
              <h2 style="margin:0 0 8px;">PrintEase Print Agent</h2>
              <p style="color:#64748B;margin:0;font-size:14px;">Phase 1 scaffold ready. Printer integration starts in Phase 10.</p>
            </div>
          </body>
        </html>
      `)
  );
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
