const { execFile } = require('child_process');

/**
 * Discovers installed Windows printers safely using PowerShell Get-Printer
 * without shell interpolation.
 */
function discoverWindowsPrinters() {
  return new Promise((resolve) => {
    const command =
      'Get-Printer | Select-Object Name, PrinterStatus, Default, PortName | ConvertTo-Json -Compress';

    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', command],
      { timeout: 10000 },
      (error, stdout) => {
        if (error || !stdout || !stdout.trim()) {
          return resolve([]);
        }
        try {
          const parsed = JSON.parse(stdout.trim());
          const list = Array.isArray(parsed) ? parsed : [parsed];
          const printers = list
            .filter((p) => p && p.Name)
            .map((p) => ({
              printerName: p.Name,
              systemName: p.Name,
              isDefault: Boolean(p.Default),
              isOnline: p.PrinterStatus === 0 || String(p.PrinterStatus).toLowerCase() === 'normal',
              portName: p.PortName || null,
            }));
          resolve(printers);
        } catch {
          resolve([]);
        }
      }
    );
  });
}

module.exports = { discoverWindowsPrinters };
