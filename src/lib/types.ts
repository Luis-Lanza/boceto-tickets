export type SectionId = 'basica' | 'vip' | 'black';
export type NightId = 'jue' | 'vie' | 'sab' | 'dom';
export type OrderStatus = 'pending' | 'approved' | 'rejected' | 'refunded';
export type PayMethod = 'mercadopago' | 'cash' | 'card';
export type Channel = 'online' | 'door';

export interface Section {
  id: SectionId;
  name: string;
  blurb: string;
  price: number;
  capacity: number;
  /** Ventas ya cerradas antes del tablero; las órdenes vivas se suman encima. */
  soldBase: number;
  selling: boolean;
}

export interface Night {
  id: NightId;
  name: string;
  label: string;
  dateISO: string;
  doorOpens: string;
  salesClose: string;
  state: 'open' | 'paused';
  limitPerOrder: number;
  sections: Section[];
}

export interface Buyer {
  name: string;
  email: string;
}

export interface Order {
  code: string;
  token: string;
  nightId: NightId;
  sectionId: SectionId;
  qty: number;
  unitPrice: number;
  serviceFee: number;
  total: number;
  buyer: Buyer;
  method: PayMethod;
  channel: Channel;
  status: OrderStatus;
  createdAt: string;
  paidAt: string | null;
  checkInAt: string | null;
}

export interface Catalog {
  serviceFeeRate: number;
  nights: Night[];
  orders: Order[];
  sequence: number;
}

export interface Quote {
  subtotal: number;
  fee: number;
  total: number;
}

export type CheckInReason =
  | 'unknown'
  | 'not-paid'
  | 'void'
  | 'already-used'
  | 'wrong-night'
  | 'door-closed';

export type CheckInResult =
  | { ok: true; order: Order; firstEntry: null }
  | { ok: false; reason: CheckInReason; order: Order | null; firstEntry: string | null };
