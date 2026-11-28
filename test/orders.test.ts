import test from 'node:test';
import assert from 'node:assert/strict';

import { seedCatalog } from '../src/lib/catalog.ts';
import {
  availableFor,
  checkIn,
  createOrder,
  quote,
  refundOrder,
  soldFor,
  soldTotal,
  validateCapacity,
} from '../src/lib/orders.ts';
import type { NightId, SectionId } from '../src/lib/types.ts';

const NOW = '2026-10-10T23:14:00.000Z';
const later = '2026-10-10T23:52:00.000Z';

function fresh() {
  return seedCatalog(new Date('2026-10-10T12:00:00'));
}

function buy(catalog: ReturnType<typeof fresh>, sectionId: SectionId = 'vip', qty = 2) {
  const night = catalog.nights.find((n) => n.id === 'vie')!;
  const section = night.sections.find((s) => s.id === sectionId)!;
  return createOrder({
    nightId: 'vie',
    sectionId,
    qty,
    unitPrice: section.price,
    buyer: { name: 'Prueba Demo', email: 'prueba@monaco.test' },
    method: 'mercadopago',
    channel: 'online',
    sequence: catalog.sequence,
    createdAt: NOW,
  });
}

test('el cargo por servicio es 6% sobre las entradas y se redondea', () => {
  assert.deepEqual(quote(22000, 2), { subtotal: 44000, fee: 2640, total: 46640 });
  assert.deepEqual(quote(12000, 3), { subtotal: 36000, fee: 2160, total: 38160 });
  assert.deepEqual(quote(12345, 1), { subtotal: 12345, fee: 741, total: 13086 });
});

test('la compra online nace pendiente de pago y la de puerta nace aprobada', () => {
  const catalog = fresh();
  const online = buy(catalog);
  assert.equal(online.status, 'pending');
  assert.equal(online.paidAt, null);
  assert.equal(online.total, 46640);

  const door = createOrder({
    nightId: 'vie',
    sectionId: 'basica',
    qty: 1,
    unitPrice: 12000,
    buyer: { name: 'Puerta', email: '' },
    method: 'cash',
    channel: 'door',
    sequence: catalog.sequence + 1,
    createdAt: NOW,
  });
  assert.equal(door.status, 'approved');
  assert.equal(door.paidAt, NOW);
});

test('sólo las órdenes aprobadas ocupan cupo y el reembolso lo libera', () => {
  const catalog = fresh();
  const before = soldFor(catalog, 'vie', 'vip');

  const pending = buy(catalog);
  catalog.orders.push(pending);
  assert.equal(soldFor(catalog, 'vie', 'vip'), before);

  pending.status = 'approved';
  assert.equal(soldFor(catalog, 'vie', 'vip'), before + 2);

  const refunded = refundOrder(pending);
  assert.equal(refunded.status, 'refunded');
  catalog.orders[catalog.orders.length - 1] = refunded;
  assert.equal(soldFor(catalog, 'vie', 'vip'), before);
});

test('los cupos arrancan como en el tablero del diseño', () => {
  const catalog = fresh();
  assert.equal(soldFor(catalog, 'vie', 'basica'), 187);
  assert.equal(soldFor(catalog, 'vie', 'vip'), 72);
  assert.equal(soldFor(catalog, 'vie', 'black'), 22);
  assert.equal(soldTotal(catalog, 'vie'), 281);
  assert.equal(soldTotal(catalog, 'jue'), 146);
  assert.equal(soldTotal(catalog, 'sab'), 425);
  assert.equal(soldTotal(catalog, 'dom'), 64);
  assert.equal(availableFor(catalog, 'sab', 'vip'), 0);
  assert.equal(availableFor(catalog, 'vie', 'basica'), 320 - 187);
});

test('la puerta rechaza un código que no existe', () => {
  const catalog = fresh();
  const result = checkIn(catalog, 'MN-0000', 'vie', later);
  assert.equal(result.ok, false);
  assert.equal(result.ok === false && result.reason, 'unknown');
});

test('la puerta rechaza una entrada sin pago confirmado', () => {
  const catalog = fresh();
  const order = buy(catalog);
  catalog.orders.push(order);
  const result = checkIn(catalog, order.token, 'vie', later);
  assert.equal(result.ok, false);
  assert.equal(result.ok === false && result.reason, 'not-paid');
});

test('la puerta rechaza una entrada reembolsada', () => {
  const catalog = fresh();
  const order = buy(catalog);
  catalog.orders.push(refundOrder({ ...order, status: 'approved' }));
  const result = checkIn(catalog, order.token, 'vie', later);
  assert.equal(result.ok, false);
  assert.equal(result.ok === false && result.reason, 'void');
});

test('una entrada entra una sola vez y el segundo intento informa la hora del primero', () => {
  const catalog = fresh();
  const order = { ...buy(catalog), status: 'approved' as const };
  catalog.orders.push(order);

  const first = checkIn(catalog, order.token.toLowerCase(), 'vie', later);
  assert.equal(first.ok, true);
  if (first.ok) {
    assert.equal(first.order.checkInAt, later);
    catalog.orders[0] = first.order;
  }

  const second = checkIn(catalog, order.token, 'vie', '2026-10-11T00:30:00.000Z');
  assert.equal(second.ok, false);
  assert.equal(second.ok === false && second.reason, 'already-used');
  assert.equal(second.ok === false && second.firstEntry, later);
});

test('la puerta rechaza una entrada de otra noche', () => {
  const catalog = fresh();
  const order = { ...buy(catalog), status: 'approved' as const };
  catalog.orders.push(order);
  const result = checkIn(catalog, order.token, 'sab' as NightId, later);
  assert.equal(result.ok, false);
  assert.equal(result.ok === false && result.reason, 'wrong-night');
});

test('bajar el cupo por debajo de lo vendido no se permite', () => {
  const catalog = fresh();
  const blocked = validateCapacity(catalog, 'vie', 'vip', 71);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.ok === false && blocked.sold, 72);

  assert.deepEqual(validateCapacity(catalog, 'vie', 'vip', 72), { ok: true });
  assert.deepEqual(validateCapacity(catalog, 'vie', 'vip', 150), { ok: true });
});
