/**
 * The wallet: integer cents, never negative, every movement carries a reason string and lands in the ledger.
 * Reason strings are `category:detail[:more]`, for example `income:bounty`, `sink:shop:gunsmith`,
 * `launder:fence`. The ledger keeps the last LEDGER_SIZE entries and lifetime totals per reason.
 */
import type { EventBus, GameTime } from '../core';
import './events';
import type { Currency, Debt, WalletState } from './types';

export const LEDGER_SIZE = 200;

export interface WalletCtx {
  now?: () => GameTime;
  bus?: EventBus;
}

export function createWallet(cash_c = 0, fresh_notes_c = 0): WalletState {
  assertCents(cash_c, 'cash_c');
  assertCents(fresh_notes_c, 'fresh_notes_c');
  return { cash_c, fresh_notes_c, seq: 0, ledger: [], totals: {}, debts: [], next_debt: 1 };
}

export function assertCents(c: number, what = 'amount'): void {
  if (!Number.isInteger(c)) throw new RangeError(`${what} must be integer cents, got ${c}`);
  if (c < 0) throw new RangeError(`${what} must not be negative, got ${c}`);
}

function assertReason(reason: string): void {
  if (typeof reason !== 'string' || reason.trim() === '') throw new Error('every money movement needs a reason');
}

/** The category of a reason: the part before the first ':'. */
export const reasonCategory = (reason: string): string => reason.split(':')[0]!;

export function balance(w: WalletState, currency: Currency = 'cash'): number {
  return currency === 'cash' ? w.cash_c : w.fresh_notes_c;
}

export function canAfford(w: WalletState, cents: number, currency: Currency = 'cash'): boolean {
  return balance(w, currency) >= cents;
}

function record(w: WalletState, currency: Currency, delta: number, reason: string, ctx?: WalletCtx): void {
  const bal = balance(w, currency);
  w.seq += 1;
  w.ledger.push({ seq: w.seq, t: ctx?.now ? ctx.now() : 0, currency, delta_c: delta, balance_c: bal, reason });
  if (w.ledger.length > LEDGER_SIZE) w.ledger.splice(0, w.ledger.length - LEDGER_SIZE);
  const key = currency === 'cash' ? reason : `notes|${reason}`;
  const tot = (w.totals[key] ??= { in_c: 0, out_c: 0, count: 0 });
  if (delta >= 0) tot.in_c += delta;
  else tot.out_c += -delta;
  tot.count += 1;
  ctx?.bus?.emit('money_changed', { currency, delta_c: delta, balance_c: bal, reason });
}

/** Add money. Zero is allowed and still logged (it can matter for audits, e.g. a $0 agency receipt). */
export function credit(w: WalletState, cents: number, reason: string, ctx?: WalletCtx, currency: Currency = 'cash'): void {
  assertCents(cents);
  assertReason(reason);
  if (currency === 'cash') w.cash_c += cents;
  else w.fresh_notes_c += cents;
  record(w, currency, cents, reason, ctx);
}

/** Take money if there is enough; otherwise change nothing and return false. */
export function debit(w: WalletState, cents: number, reason: string, ctx?: WalletCtx, currency: Currency = 'cash'): boolean {
  assertCents(cents);
  assertReason(reason);
  if (!canAfford(w, cents, currency)) return false;
  if (currency === 'cash') w.cash_c -= cents;
  else w.fresh_notes_c -= cents;
  record(w, currency, -cents, reason, ctx);
  return true;
}

/** Take as much as possible up to `cents`; returns what was taken. */
export function debitUpTo(w: WalletState, cents: number, reason: string, ctx?: WalletCtx, currency: Currency = 'cash'): number {
  assertCents(cents);
  const take = Math.min(cents, balance(w, currency));
  if (take > 0) debit(w, take, reason, ctx, currency);
  return take;
}

/**
 * Charge a bill that cannot be refused (doctor, fine). Pays what it can; the shortfall becomes a Debt,
 * so the balance never goes negative. Returns the amount paid now.
 */
export function charge(w: WalletState, cents: number, reason: string, ctx?: WalletCtx): { paid_c: number; debt?: Debt } {
  const paid = debitUpTo(w, cents, reason, ctx);
  const short = cents - paid;
  if (short <= 0) return { paid_c: paid };
  const debt: Debt = { id: `debt_${w.next_debt++}`, reason, amount_c: short, created_t: ctx?.now ? ctx.now() : 0 };
  w.debts.push(debt);
  return { paid_c: paid, debt };
}

export function totalDebt(w: WalletState): number {
  return w.debts.reduce((s, d) => s + d.amount_c, 0);
}

/** Pay debts oldest first from cash, as far as cash allows. Returns cents paid. */
export function payDebts(w: WalletState, ctx?: WalletCtx): number {
  let paid = 0;
  while (w.debts.length) {
    const d = w.debts[0]!;
    const take = debitUpTo(w, d.amount_c, `debt:${d.reason}`, ctx);
    paid += take;
    d.amount_c -= take;
    if (d.amount_c > 0) break;
    w.debts.shift();
  }
  return paid;
}

/** Lifetime totals grouped by a reason prefix depth (1 = category, 2 = category:detail). */
export function totalsBy(w: WalletState, depth = 2, currency: Currency | 'both' = 'cash'): Record<string, { in_c: number; out_c: number }> {
  const out: Record<string, { in_c: number; out_c: number }> = {};
  for (const [key, t] of Object.entries(w.totals)) {
    const isNotes = key.startsWith('notes|');
    if (currency === 'cash' && isNotes) continue;
    if (currency === 'notes' && !isNotes) continue;
    const reason = isNotes ? key.slice(6) : key;
    const k = reason.split(':').slice(0, depth).join(':');
    const o = (out[k] ??= { in_c: 0, out_c: 0 });
    o.in_c += t.in_c;
    o.out_c += t.out_c;
  }
  return out;
}
