const { execFile } = require('child_process');
const fs = require('fs');

function buildSumatraSettings(settings = {}) {
  const parts = [];

  if (settings.copies && Number(settings.copies) > 1) {
    parts.push(`${Number(settings.copies)}x`);
  }
  if (settings.color_mode === 'BW') {
    parts.push('monochrome');
  } else if (settings.color_mode === 'COLOR') {
    parts.push('color');
  }
  if (settings.print_sides === 'DOUBLE') {
    parts.push('duplex');
  } else if (settings.print_sides === 'SINGLE') {
    parts.push('simplex');
  }
  if (settings.orientation === 'PORTRAIT') {
    parts.push('portrait');
  } else if (settings.orientation === 'LANDSCAPE') {
    parts.push('landscape');
  }
  if (settings.paper_size) {
    parts.push(`paper=${String(settings.paper_size).toUpperCase()}`);
  }
  if (settings.scaling === 'FIT') {
    parts.push('fit');
  } else if (settings.scaling === 'ACTUAL') {
    parts.push('noscale');
  }
  if (settings.page_range && String(settings.page_range).toUpperCase() !== 'ALL') {
    parts.push(String(settings.page_range).replace(/\s+/g, ''));
  }

  return parts.join(',');
}

/**
 * Sends a PDF file silently to a Windows printer using open-source SumatraPDF CLI.
 * Uses execFile to prevent command injection.
 * Note: Must be verified on an actual connected physical printer before production use.
 */
function printPdfWithSumatra({ sumatraPath, pdfPath, printerName, settings }) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(sumatraPath)) {
      return reject(new Error(`SumatraPDF binary not found at: ${sumatraPath}`));
    }
    if (!fs.existsSync(pdfPath)) {
      return reject(new Error(`PDF file not found at: ${pdfPath}`));
    }
    if (!printerName) {
      return reject(new Error('Target printerName is required'));
    }

    const args = ['-print-to', printerName, '-silent'];
    const printSettings = buildSumatraSettings(settings);
    if (printSettings) {
      args.push('-print-settings', printSettings);
    }
    args.push(pdfPath);

    execFile(sumatraPath, args, { timeout: 60000 }, (error, _stdout, stderr) => {
      if (error) {
        return reject(new Error(`SumatraPDF print failed: ${stderr || error.message}`));
      }
      resolve({ status: 'SUBMITTED_TO_OS', printSettings });
    });
  });
}

module.exports = { buildSumatraSettings, printPdfWithSumatra };
