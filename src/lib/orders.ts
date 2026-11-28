import type {
  Catalog,
  CheckInResult,
  Night,
  NightId,
  Order,
  Quote,
  SectionId,
} from './types.ts';

export const SERVICE_FEE_RATE = 0.06;

/** Precio final de una compra: subtotal + cargo por servicio. */
export function quote(unitPrice: number, qty: number, rate = SERVICE_FEE_RATE): Quote {
  const subtotal = unitPrice * qty;
  const fee = Math.round(subtotal * rate);
  return { subtotal, fee, total: subtotal + fee };
}

export function orderTotal(order: Order): number {
  return order.unitPrice * order.qty + order.serviceFee;
}

/** Una orden ocupa cupo mientras está pagada; pendientes y reembolsadas no. */
export function holdsCapacity(order: Order): boolean {
  return order.status === 'approved';
}

export function soldFor(catalog: Catalog, nightId: NightId, sectionId: SectionId): number {
  const night = catalog.nights.find((n) => n.id === nightId);
  const section = night?.sections.find((s) => s.id === sectionId);
  const base = section?.soldBase ?? 0;
  const live = catalog.orders
    .filter((o) => o.nightId === nightId && o.sectionId === sectionId && holdsCapacity(o))
    .reduce((sum, o) => sum + o.qty, 0);
  return base + live;
}

export function soldTotal(catalog: Catalog, nightId: NightId): number {
  const night = catalog.nights.find((n) => n.id === nightId);
  if (!night) return 0;
  return night.sections.reduce((sum, s) => sum + soldFor(catalog, nightId, s.id), 0);
}

export function capacityTotal(night: Night): number {
  return night.sections.reduce((sum, s) => sum + s.capacity, 0);
}

export function availableFor(catalog: Catalog, nightId: NightId, sectionId: SectionId): number {
  const night = catalog.nights.find((n) => n.id === nightId);
  const section = night?.sections.find((s) => s.id === sectionId);
  if (!section) return 0;
  return Math.max(0, section.capacity - soldFor(catalog, nightId, sectionId));
}

export function revenueFor(catalog: Catalog, nightId: NightId): number {
  const night = catalog.nights.find((n) => n.id === nightId);
  if (!night) return 0;
  return night.sections.reduce((sum, s) => {
    const sold = soldFor(catalog, nightId, s.id);
    return sum + sold * s.price;
  }, 0);
}

export function nextCode(sequence: number): string {
  return `MP ${sequence}`;
}

export function nextToken(sequence: number): string {
  const base = (sequence * 2654435761) % 0xffff;
  return `MN-${base.toString(16).toUpperCase().padStart(4, '0')}`;
}

export interface NewOrderInput {
  nightId: NightId;
  sectionId: SectionId;
  qty: number;
  unitPrice: number;
  buyer: { name: string; email: string };
  method: Order['method'];
  channel: Order['channel'];
  sequence: number;
  createdAt: string;
}

/** Crea la orden. Online arranca pendiente de pago; en puerta nace aprobada. */
export function createOrder(input: NewOrderInput): Order {
  const priced = quote(input.unitPrice, input.qty);
  const doorway = input.channel === 'door';
  return {
    code: nextCode(input.sequence),
    token: nextToken(input.sequence),
    nightId: input.nightId,
    sectionId: input.sectionId,
    qty: input.qty,
    unitPrice: input.unitPrice,
    serviceFee: priced.fee,
    total: priced.total,
    buyer: input.buyer,
    method: input.method,
    channel: input.channel,
    status: doorway ? 'approved' : 'pending',
    createdAt: input.createdAt,
    paidAt: doorway ? input.createdAt : null,
    checkInAt: null,
  };
}

export function approveOrder(order: Order, at: string): Order {
  if (order.status === 'refunded') return order;
  return { ...order, status: 'approved', paidAt: at };
}

export function rejectOrder(order: Order): Order {
  return { ...order, status: 'rejected', paidAt: null };
}

/** El reembolso libera el cupo y anula la entrada. */
export function refundOrder(order: Order): Order {
  return { ...order, status: 'refunded', checkInAt: null };
}

export function findOrder(catalog: Catalog, token: string): Order | null {
  const wanted = token.trim().toUpperCase();
  return catalog.orders.find((o) => o.token.toUpperCase() === wanted) ?? null;
}

/**
 * Validación en puerta. Cada entrada entra una sola vez: el segundo intento
 * informa la hora del primer ingreso.
 */
export function checkIn(
  catalog: Catalog,
  token: string,
  nightId: NightId,
  at: string,
): CheckInResult {
  const order = findOrder(catalog, token);
  if (!order) return { ok: false, reason: 'unknown', order: null, firstEntry: null };
  if (order.status === 'pending') {
    return { ok: false, reason: 'not-paid', order, firstEntry: null };
  }
  if (order.status === 'rejected' || order.status === 'refunded') {
    return { ok: false, reason: 'void', order, firstEntry: null };
  }
  if (order.checkInAt) {
    return { ok: false, reason: 'already-used', order, firstEntry: order.checkInAt };
  }
  if (order.nightId !== nightId) {
    return { ok: false, reason: 'wrong-night', order, firstEntry: null };
  }
  return { ok: true, order: { ...order, checkInAt: at }, firstEntry: null };
}

export type CapacityEdit = { ok: true } | { ok: false; reason: 'below-sold'; sold: number };

/** Bajar el cupo por debajo de lo vendido no está permitido. */
export function validateCapacity(
  catalog: Catalog,
  nightId: NightId,
  sectionId: SectionId,
  capacity: number,
): CapacityEdit {
  const sold = soldFor(catalog, nightId, sectionId);
  if (capacity < sold) return { ok: false, reason: 'below-sold', sold };
  return { ok: true };
}

export function paidRevenue(catalog: Catalog): number {
  return catalog.orders
    .filter((o) => o.status === 'approved')
    .reduce((sum, o) => sum + orderTotal(o), 0);
}

export function checkIns(catalog: Catalog, nightId: NightId): number {
  return catalog.orders.filter(
    (o) => o.nightId === nightId && o.status === 'approved' && o.checkInAt,
  ).length;
}
