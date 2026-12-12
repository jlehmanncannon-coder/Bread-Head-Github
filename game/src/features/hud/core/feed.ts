/** Turning the rules package's Effects into deadpan feed lines. Pure; unit-tested. */
import type { Effect } from '@rules/core';
import { formatMoney, prettyId, signed } from '../ui/dom';

export interface FeedLine { text: string; why?: string; kind: 'info' | 'good' | 'bad' | 'money' | 'cover' | 'decency'; icon?: string }

/** One toast for an effect, or null for effects the player should not see as a line (flags, health ticks...). */
export function effectLine(e: Effect, names: (id: string) => string = prettyId): FeedLine | null {
  switch (e.kind) {
    case 'money':
      if (!e.cents) return null;
      return { text: formatMoney(e.cents, true), why: e.reason, kind: 'money', icon: 'coin' };
    case 'cover':
      if (!e.delta) return null;
      return { text: `Cover ${signed(e.delta)}`, why: e.reason, kind: 'cover', icon: 'moustache' };
    case 'hunch':
      if (!e.delta) return null;
      return { text: `${names(e.member)} ${e.delta > 0 ? 'squints' : 'relaxes'} ${signed(e.delta)}`, why: e.reason, kind: 'cover', icon: 'eye' };
    case 'decency':
      if (!e.delta) return null;
      return { text: `Decency ${signed(e.delta)}`, why: e.reason, kind: 'decency', icon: 'hat' };
    case 'nerve':
      if (Math.abs(e.delta) < 1) return null;
      return { text: `Nerve ${signed(e.delta)}`, kind: e.delta > 0 ? 'good' : 'info', icon: 'watch' };
    case 'loyalty':
      if (!e.delta) return null;
      return { text: `${names(e.member)} ${e.delta > 0 ? 'warms to you' : 'cools on you'} ${signed(e.delta)}`, kind: e.delta > 0 ? 'good' : 'bad' };
    case 'trust':
      if (!e.delta) return null;
      return { text: `Trust ${signed(e.delta)}`, kind: e.delta > 0 ? 'good' : 'bad' };
    case 'trail':
      if (!e.delta) return null;
      return { text: `Plunkett Trail ${signed(e.delta)}`, why: prettyId(e.region), kind: e.delta > 0 ? 'bad' : 'good', icon: 'monocle' };
    case 'dossier':
      if (!e.delta) return null;
      return { text: `Dossier ${signed(e.delta)}`, why: 'The agency takes a note.', kind: 'bad', icon: 'monocle' };
    case 'bounty':
      if (!e.cents) return null;
      return { text: `Bounty ${formatMoney(e.cents, true)}`, why: prettyId(e.region), kind: e.cents > 0 ? 'bad' : 'good', icon: 'star' };
    case 'item':
      if (!e.count) return null;
      return { text: `${e.count > 0 ? '+' : '−'}${Math.abs(e.count)} ${prettyId(e.id)}`, kind: 'info' };
    case 'health':
      return Math.abs(e.delta) >= 25 && e.delta > 0 ? { text: `Health ${signed(e.delta)}`, kind: 'good', icon: 'heart' } : null;
    default:
      return null;
  }
}
