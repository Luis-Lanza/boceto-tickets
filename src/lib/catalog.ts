import type { Catalog, Night, NightId, Order, Section, SectionId } from './types.ts';
import { quote } from './orders.ts';

const SECTION_COPY: Record<SectionId, { name: string; blurb: string; capacity: number }> = {
  basica: { name: 'Básica', blurb: 'Pista y barra principal', capacity: 320 },
  vip: { name: 'VIP', blurb: 'Planta alta y barra propia', capacity: 120 },
  black: { name: 'Black', blurb: 'Box privado, servicio de mesa', capacity: 60 },
};

const NIGHT_DATA: Record<
  NightId,
  { name: string; prices: Record<SectionId, number>; sold: Record<SectionId, number> }
> = {
  jue: { name: 'Jueves', prices: { basica: 12000, vip: 22000, black: 34000 }, sold: { basica: 96, vip: 38, black: 12 } },
  vie: { name: 'Viernes', prices: { basica: 12000, vip: 22000, black: 34000 }, sold: { basica: 187, vip: 72, black: 22 } },
  sab: { name: 'Sábado', prices: { basica: 14000, vip: 26000, black: 38000 }, sold: { basica: 264, vip: 120, black: 41 } },
  dom: { name: 'Domingo', prices: { basica: 10000, vip: 18000, black: 28000 }, sold: { basica: 41, vip: 17, black: 6 } },
};

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** Lunes de la semana ISO que contiene `day`. */
export function mondayOf(day: Date): Date {
  const copy = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  const offset = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - offset);
  return copy;
}

function nightDate(day: Date, offset: number): Date {
  const date = mondayOf(day);
  date.setDate(date.getDate() + offset);
  return date;
}

export function labelOf(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

export function todayISO(day = new Date()): string {
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
}

export function isoOf(date: Date): string {
  return todayISO(date);
}

/** Las órdenes del tablero viven en la noche en curso, no en un día fijo del calendario. */
function seededOrders(nights: Night[]): Order[] {
  const night = activeNight(nights);
  const day = new Date(`${night.dateISO}T00:00:00`);

  type Row = [
    number,
    string,
    string,
    string,
    SectionId,
    number,
    Order['status'],
    string | null,
  ];

  const rows: Row[] = [
    [8848, '23:51', 'Valentina Ortiz', 'valentina.ortiz@gmail.com', 'basica', 3, 'approved', null],
    [8847, '23:50', 'Bruno Acosta', 'bruno.acosta@gmail.com', 'black', 2, 'approved', null],
    [8846, '23:48', 'Lucía Ferrer', 'lucia.ferrer@gmail.com', 'vip', 2, 'approved', '23:52'],
    [8845, '23:41', 'Tomás Quiroga', 'tomas.quiroga@gmail.com', 'basica', 4, 'approved', '23:47'],
    [8844, '23:36', 'Sofía Blanco', 'sofia.blanco@gmail.com', 'black', 1, 'approved', null],
    [8843, '23:31', 'Julián Medina', 'julian.medina@gmail.com', 'basica', 6, 'approved', '23:38'],
    [8842, '23:22', 'Camila Rossi', 'camila.rossi@gmail.com', 'vip', 2, 'approved', '23:40'],
    [8841, '23:14', 'Ramiro Sosa', 'ramiro.sosa@gmail.com', 'vip', 2, 'pending', null],
    [8840, '23:07', 'Andrés Paz', 'andres.paz@gmail.com', 'basica', 2, 'approved', '23:44'],
    [8839, '23:02', 'Nadia Correa', 'nadia.correa@gmail.com', 'vip', 1, 'rejected', null],
    [8836, '22:41', 'Ignacio Vera', 'ignacio.vera@gmail.com', 'basica', 2, 'refunded', null],
  ];

  return rows.map(([code, time, name, email, sectionId, qty, status, entry]) => {
    const [hours, minutes] = time.split(':').map(Number);
    const createdAt = new Date(day);
    createdAt.setHours(hours, minutes, 0, 0);
    const unitPrice = night.sections.find((s) => s.id === sectionId)!.price;
    const priced = quote(unitPrice, qty);
    let checkInAt: string | null = null;
    if (entry) {
      const [eh, em] = entry.split(':').map(Number);
      const entered = new Date(day);
      entered.setHours(eh, em, 0, 0);
      checkInAt = entered.toISOString();
    }
    return {
      code: `MP ${code}`,
      token: tokenFor(code),
      nightId: night.id,
      sectionId,
      qty,
      unitPrice,
      serviceFee: priced.fee,
      total: priced.total,
      buyer: { name, email },
      method: status === 'rejected' ? 'mercadopago' : 'mercadopago',
      channel: 'online',
      status,
      createdAt: createdAt.toISOString(),
      paidAt: status === 'approved' ? createdAt.toISOString() : null,
      checkInAt,
  } satisfies Order;
  });
}

/** Código de entrada estable a partir del número de orden. */
export function tokenFor(sequence: number): string {
  const base = (sequence * 2654435761) % 0xffff;
  return `MN-${base.toString(16).toUpperCase().padStart(4, '0')}`;
}

export function buildNights(today = new Date()): Night[] {
  const ids: NightId[] = ['jue', 'vie', 'sab', 'dom'];
  return ids.map((id, index) => {
    const date = nightDate(today, 3 + index);
    const data = NIGHT_DATA[id];
    const sections: Section[] = (['basica', 'vip', 'black'] as SectionId[]).map((sectionId) => ({
      id: sectionId,
      name: SECTION_COPY[sectionId].name,
      blurb: SECTION_COPY[sectionId].blurb,
      price: data.prices[sectionId],
      capacity: SECTION_COPY[sectionId].capacity,
      soldBase: data.sold[sectionId],
      selling: true,
    }));
    return {
      id,
      name: data.name,
      label: labelOf(date),
      dateISO: isoOf(date),
      doorOpens: '23:40',
      salesClose: '04:30',
      state: 'open',
      limitPerOrder: 6,
      sections,
    };
  });
}

/** Noche en curso para el tablero y la puerta: hoy si hay función, si no la próxima. */
export function activeNight(nights: Night[], today = new Date()): Night {
  const todayKey = todayISO(today);
  const match = nights.find((n) => n.dateISO === todayKey);
  if (match) return match;
  const upcoming = nights.find((n) => n.dateISO >= todayKey);
  return upcoming ?? nights[nights.length - 1];
}

export function seedCatalog(today = new Date()): Catalog {
  const nights = buildNights(today);
  // Las órdenes sembradas ya están contadas en soldBase: se descuentan para no duplicar.
  const orders = seededOrders(nights);
  for (const order of orders) {
    if (order.status !== 'approved') continue;
    const night = nights.find((n) => n.id === order.nightId)!;
    const section = night.sections.find((s) => s.id === order.sectionId)!;
    section.soldBase = Math.max(0, section.soldBase - order.qty);
  }
  return { serviceFeeRate: 0.06, nights, orders, sequence: 8849 };
}
