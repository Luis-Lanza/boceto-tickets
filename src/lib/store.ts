import type { Catalog, Night, NightId, Order, SectionId } from './types.ts';
import { seedCatalog } from './catalog.ts';

const KEY = 'monaco.catalog.v1';

export function formatMoney(value: number): string {
  return '$' + new Intl.NumberFormat('es-AR').format(Math.round(value));
}

export function formatHour(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** Catálogo vivo del navegador. La primera visita lo siembra con los datos del tablero. */
export function load(): Catalog {
  if (typeof localStorage === 'undefined') return seedCatalog();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const fresh = seedCatalog();
      localStorage.setItem(KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw) as Catalog;
  } catch {
    return seedCatalog();
  }
}

export function save(catalog: Catalog): Catalog {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(KEY, JSON.stringify(catalog));
  }
  return catalog;
}

export function update(mutate: (catalog: Catalog) => void): Catalog {
  const catalog = load();
  mutate(catalog);
  return save(catalog);
}

export function reset(): Catalog {
  const fresh = seedCatalog();
  return save(fresh);
}

export function findNight(catalog: Catalog, id: NightId): Night | undefined {
  return catalog.nights.find((n) => n.id === id);
}

export function findOrder(catalog: Catalog, value: string): Order | undefined {
  const wanted = value.trim().toUpperCase();
  return catalog.orders.find(
    (o) => o.token.toUpperCase() === wanted || o.code.toUpperCase() === wanted,
  );
}

export function ordersOf(catalog: Catalog, nightId: NightId): Order[] {
  return catalog.orders
    .filter((o) => o.nightId === nightId)
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function sectionOf(night: Night, id: SectionId) {
  return night.sections.find((s) => s.id === id);
}

export function queryParam(name: string, fallback = ''): string {
  if (typeof location === 'undefined') return fallback;
  return new URLSearchParams(location.search).get(name) ?? fallback;
}
