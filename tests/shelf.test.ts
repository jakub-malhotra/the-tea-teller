import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  loadShelf,
  MAX_SHELF_SIZE,
  SHELF_STORAGE_KEY,
} from '../src/lib/shelf.ts';

function mockBrowserStorage(rawValue: string | null) {
  const storage = {
    getItem: vi.fn((key: string) =>
      key === SHELF_STORAGE_KEY ? rawValue : null,
    ),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  };
  vi.stubGlobal('window', { localStorage: storage });
  return storage;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loadShelf validation & sanitization', () => {
  it('filters malformed entries, sanitizes control chars, strips bad names, and deduplicates', () => {
    const payload = [
      { id: 'earl-grey', name: '  Earl\nGrey  ', category: 'Black', isCustom: false, addedAt: '2026-01-01T00:00:00.000Z' },
      { id: 'dup', name: 'earl grey', category: 'Black', isCustom: false },
      { id: 'xss', name: '<script>alert(1)</script>', isCustom: true },
      { id: 'empty-name', name: '   \t  ', isCustom: true },
      { id: 'too-long', name: 'A'.repeat(61), isCustom: true },
      { id: 'bad-cat', name: 'Oolong Breeze', category: 'SodaPop', isCustom: true },
      { id: '', name: 'No Id', isCustom: true },
      null,
      'not-an-object',
    ];

    mockBrowserStorage(JSON.stringify(payload));
    const shelf = loadShelf();

    expect(shelf).toHaveLength(2);
    expect(shelf[0]).toMatchObject({
      id: 'earl-grey',
      name: 'Earl Grey',
      category: 'Black',
      isCustom: false,
    });
    expect(shelf[1]).toMatchObject({
      id: 'bad-cat',
      name: 'Oolong Breeze',
      category: undefined,
      isCustom: true,
    });
  });

  it('caps loaded shelf entries at MAX_SHELF_SIZE', () => {
    const entries = Array.from({ length: MAX_SHELF_SIZE + 12 }, (_, i) => ({
      id: `tea-${i}`,
      name: `Tea ${i}`,
      isCustom: true,
      addedAt: '2026-01-01T00:00:00.000Z',
    }));

    mockBrowserStorage(JSON.stringify(entries));
    const shelf = loadShelf();
    expect(shelf).toHaveLength(MAX_SHELF_SIZE);
  });

  it('returns an empty array on corrupted JSON', () => {
    mockBrowserStorage('{not valid json');
    expect(loadShelf()).toEqual([]);
  });
});
