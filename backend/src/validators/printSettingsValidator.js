const ALLOWED_COLORS = ['BW', 'COLOR'];
const ALLOWED_PAPERS = ['A4', 'A3', 'A5', 'LETTER', 'LEGAL'];
const ALLOWED_SIDES = ['SINGLE', 'DOUBLE'];
const ALLOWED_ORIENTATIONS = ['PORTRAIT', 'LANDSCAPE', 'AUTO'];
const ALLOWED_NUP = [1, 2, 4, 6, 9];
const ALLOWED_SCALING = ['FIT', 'ACTUAL', 'CUSTOM'];

export function validatePrintSettings(raw = {}) {
  const errors = [];

  const colorMode = String(raw.colorMode || 'BW').toUpperCase();
  if (!ALLOWED_COLORS.includes(colorMode)) errors.push('Invalid colorMode');

  const paperSize = String(raw.paperSize || 'A4').toUpperCase();
  if (!ALLOWED_PAPERS.includes(paperSize)) errors.push('Invalid paperSize');

  const copies = Number(raw.copies ?? 1);
  if (!Number.isInteger(copies) || copies < 1 || copies > 99) {
    errors.push('copies must be an integer between 1 and 99');
  }

  const pageRange = String(raw.pageRange || 'ALL').trim().toUpperCase();
  if (pageRange !== 'ALL' && !/^(\d+(-\d+)?)(,\s*\d+(-\d+)?)*$/.test(pageRange)) {
    errors.push('Invalid pageRange format');
  }

  const printSides = String(raw.printSides || 'SINGLE').toUpperCase();
  if (!ALLOWED_SIDES.includes(printSides)) errors.push('Invalid printSides');

  const orientation = String(raw.orientation || 'PORTRAIT').toUpperCase();
  if (!ALLOWED_ORIENTATIONS.includes(orientation)) errors.push('Invalid orientation');

  const pagesPerSheet = Number(raw.pagesPerSheet ?? 1);
  if (!ALLOWED_NUP.includes(pagesPerSheet)) {
    errors.push('pagesPerSheet must be one of 1, 2, 4, 6, 9');
  }

  const scaling = String(raw.scaling || 'FIT').toUpperCase();
  if (!ALLOWED_SCALING.includes(scaling)) errors.push('Invalid scaling');

  let customScalePct = null;
  if (scaling === 'CUSTOM') {
    customScalePct = Number(raw.customScalePct ?? raw.customScale ?? 100);
    if (!Number.isInteger(customScalePct) || customScalePct < 25 || customScalePct > 200) {
      errors.push('customScalePct must be an integer between 25 and 200');
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    settings: {
      color_mode: colorMode,
      paper_size: paperSize,
      copies,
      page_range: pageRange,
      print_sides: printSides,
      orientation,
      pages_per_sheet: pagesPerSheet,
      scaling,
      custom_scale_pct: customScalePct,
    },
  };
}
