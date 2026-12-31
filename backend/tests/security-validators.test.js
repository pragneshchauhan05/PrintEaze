import test from 'node:test';
import assert from 'node:assert/strict';
import { detectAllowedFileType } from '../src/utils/magicBytes.js';
import { validatePrintSettings } from '../src/validators/printSettingsValidator.js';

test('detectAllowedFileType accepts valid PDF, JPEG, PNG headers', () => {
  const pdf = Buffer.from('%PDF-1.7\n');
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  assert.equal(detectAllowedFileType(pdf)?.mime, 'application/pdf');
  assert.equal(detectAllowedFileType(jpg)?.mime, 'image/jpeg');
  assert.equal(detectAllowedFileType(png)?.mime, 'image/png');
});

test('detectAllowedFileType rejects spoofed or empty files', () => {
  assert.equal(detectAllowedFileType(Buffer.alloc(0)), null);
  assert.equal(detectAllowedFileType(Buffer.from('MZ\x90\x00')), null); // fake EXE
  assert.equal(detectAllowedFileType(Buffer.from('not a pdf')), null);
});

test('validatePrintSettings accepts valid print options', () => {
  const result = validatePrintSettings({
    colorMode: 'BW',
    paperSize: 'A4',
    copies: 3,
    pageRange: '1-5, 8',
    printSides: 'DOUBLE',
    orientation: 'PORTRAIT',
    pagesPerSheet: 2,
    scaling: 'FIT',
  });
  assert.equal(result.valid, true);
  assert.equal(result.settings.copies, 3);
  assert.equal(result.settings.pages_per_sheet, 2);
});

test('validatePrintSettings rejects invalid options', () => {
  assert.equal(validatePrintSettings({ copies: 0 }).valid, false);
  assert.equal(validatePrintSettings({ copies: 500 }).valid, false);
  assert.equal(validatePrintSettings({ pagesPerSheet: 3 }).valid, false);
  assert.equal(validatePrintSettings({ pageRange: '1; DROP TABLE' }).valid, false);
  assert.equal(validatePrintSettings({ scaling: 'CUSTOM', customScalePct: 500 }).valid, false);
});
