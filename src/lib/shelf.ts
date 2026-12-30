import {
  stripControlChars,
  TeaCategorySchema,
  type TeaCategory,
} from '../shared/schemas.ts';

export const SHELF_STORAGE_KEY = 'tea-teller:shelf:v1';
export const MAX_SHELF_SIZE = 50;

export interface ShelfTea {
  id: string;
  name: string;
  category?: TeaCategory;
  isCustom: boolean;
  addedAt: string;
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

export function loadShelf(): ShelfTea[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SHELF_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seen = new Set<string>();
    const result: ShelfTea[] = [];

    for (const item of parsed) {
      if (result.length >= MAX_SHELF_SIZE) break;
      if (typeof item !== 'object' || item === null) continue;

      const record = item as Record<string, unknown>;
      if (typeof record.id !== 'string' || record.id.trim().length === 0) {
        continue;
      }
      if (typeof record.name !== 'string') continue;

      const cleanName = stripControlChars(record.name);
      if (!cleanName || cleanName.length > 60 || /[<>]/.test(cleanName)) {
        continue;
      }

      const key = normalizeName(cleanName);
      if (seen.has(key)) continue;
      seen.add(key);

      const categoryParse = TeaCategorySchema.safeParse(record.category);
      result.push({
        id: record.id.trim(),
        name: cleanName,
        category: categoryParse.success ? categoryParse.data : undefined,
        isCustom: Boolean(record.isCustom),
        addedAt:
          typeof record.addedAt === 'string' && record.addedAt.length > 0
            ? record.addedAt
            : new Date().toISOString(),
      });
    }

    return result;
  } catch {
    return [];
  }
}

export function saveShelf(items: ShelfTea[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      SHELF_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_SHELF_SIZE)),
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function hasTeaOnShelf(shelf: ShelfTea[], name: string): boolean {
  const target = normalizeName(name);
  return shelf.some((item) => normalizeName(item.name) === target);
}

export interface AddShelfResult {
  shelf: ShelfTea[];
  added: boolean;
  error?: string;
}

export function addShelfTea(
  current: ShelfTea[],
  input: { name: string; category?: TeaCategory; isCustom: boolean; id?: string },
): AddShelfResult {
  const cleanName = stripControlChars(input.name);
  if (!cleanName) {
    return { shelf: current, added: false, error: 'Please enter a tea name.' };
  }
  if (cleanName.length > 60) {
    return {
      shelf: current,
      added: false,
      error: 'Tea names must be 60 characters or fewer.',
    };
  }
  if (/[<>]/.test(cleanName)) {
    return {
      shelf: current,
      added: false,
      error: 'Please avoid angle brackets (< or >) in tea names.',
    };
  }
  if (hasTeaOnShelf(current, cleanName)) {
    return {
      shelf: current,
      added: false,
      error: `${cleanName} is already on your shelf.`,
    };
  }
  if (current.length >= MAX_SHELF_SIZE) {
    return {
      shelf: current,
      added: false,
      error: `Shelf limit reached (${MAX_SHELF_SIZE} teas max). Remove one to add another.`,
    };
  }

  const nextItem: ShelfTea = {
    id: input.id ?? `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    category: input.category,
    isCustom: input.isCustom,
    addedAt: new Date().toISOString(),
  };

  return {
    shelf: [nextItem, ...current],
    added: true,
  };
}

export function removeShelfTea(current: ShelfTea[], nameOrId: string): ShelfTea[] {
  const lower = normalizeName(nameOrId);
  return current.filter(
    (item) => item.id !== nameOrId && normalizeName(item.name) !== lower,
  );
}

export function getShelfNames(shelf: ShelfTea[]): string[] {
  return shelf.map((item) => item.name).slice(0, MAX_SHELF_SIZE);
}
