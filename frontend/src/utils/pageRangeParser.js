/**
 * Parses a page range string like "1-5, 8, 10-12" into a sorted, deduplicated
 * array of 1-indexed page numbers. Throws an Error if invalid.
 */
export function parsePageRange(input, totalPages) {
  const raw = String(input || '').trim();
  if (!raw || raw.toUpperCase() === 'ALL') {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const parts = raw.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) {
    throw new Error('Page range cannot be empty.');
  }

  const pages = new Set();

  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const page = Number(part);
      if (page < 1 || (totalPages && page > totalPages)) {
        throw new Error(`Page ${page} is out of bounds (1-${totalPages}).`);
      }
      pages.add(page);
    } else if (/^(\d+)-(\d+)$/.test(part)) {
      const [startStr, endStr] = part.split('-');
      const start = Number(startStr);
      const end = Number(endStr);
      if (start < 1 || end < start || (totalPages && end > totalPages)) {
        throw new Error(`Invalid range "${part}". Valid pages: 1-${totalPages}.`);
      }
      for (let p = start; p <= end; p++) pages.add(p);
    } else {
      throw new Error(`Invalid page range syntax: "${part}". Use e.g. 1-5, 8, 10-12.`);
    }
  }

  return Array.from(pages).sort((a, b) => a - b);
}
