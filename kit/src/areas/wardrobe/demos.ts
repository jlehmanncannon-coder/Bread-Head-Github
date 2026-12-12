import * as THREE from 'three';
import { drawText, ModelBuilder, PartBuilder } from '../../core';
import type { KitEntry, KitModel } from '../../core';
import { attachTo, buildFigure, NEUTRAL_BODY, type Body } from './mannequin';
import type { WearOptions } from './wear';

/** Remove everything below the chest so head pieces can be judged up close. */
function toUpper(fig: ReturnType<typeof buildFigure>): void {
  for (const b of ['kneeL', 'kneeR'] as const) fig.bones[b].removeFromParent();
}

function toBust(fig: ReturnType<typeof buildFigure>): void {
  for (const b of ['legL', 'legR', 'elbowL', 'elbowR'] as const) fig.bones[b].removeFromParent();
  const hipsMesh = fig.bones.hips.children.find((c) => (c as THREE.Mesh).isMesh);
  if (hipsMesh) fig.bones.hips.remove(hipsMesh);
}

type Mode = 'bust' | 'upper' | 'full';
const DROP: Record<Mode, number> = { bust: 1.05, upper: 0.55, full: 0 };

export interface FitItem {
  entry: KitEntry<WearOptions>;
  options?: WearOptions;
  label?: string;
  /** Extra pieces worn at the same time (both sides of a pair, hair under a hat). */
  with?: { entry: KitEntry<WearOptions>; options?: WearOptions }[];
}

/**
 * A wall of mannequins, each wearing one piece, laid out in the XY plane facing -Z so a single
 * front or iso screenshot shows every piece in place. Labels are geometry under each figure.
 */
/** Split a long list into several sheets of `per` so screenshots stay legible. */
export function fitSheets(prefix: string, name: string, items: FitItem[], mode: Mode, per = 12, body: Body = NEUTRAL_BODY): KitEntry<{ cols: number }>[] {
  const out: KitEntry<{ cols: number }>[] = [];
  for (let i = 0, k = 1; i < items.length; i += per, k++) {
    const chunk = items.slice(i, i + per);
    out.push(fitSheet(`${prefix}_${k}`, `${name} (${k})`, () => chunk, mode, body));
  }
  return out;
}

export function fitSheet(id: string, name: string, items: () => FitItem[], mode: Mode, body: Body = NEUTRAL_BODY): KitEntry<{ cols: number }> {
  return {
    id,
    name,
    category: 'demo/wardrobe_fit',
    tags: ['wardrobe', 'demo'],
    build(options = {}, seed = 1): KitModel {
      const list = items();
      const cols = options.cols ?? 4;
      const cw = mode === 'bust' ? 1.0 : 1.05;
      const ch = mode === 'bust' ? 1.05 : mode === 'upper' ? 1.5 : 2.25;
      const rows = Math.ceil(list.length / cols);
      const m = new ModelBuilder(id);
      const labels = new PartBuilder();
      list.forEach((it, i) => {
        const piece = it.entry.build({ ...(it.options ?? {}), onFigure: false }, seed);
        const replaces = piece.meta.replaces as string[] | undefined;
        const fig = buildFigure(replaces?.includes('brows') ? { ...body, brows: false } : body);
        if (mode === 'bust') toBust(fig);
        if (mode === 'upper') toUpper(fig);
        attachTo(fig, piece);
        for (const w of it.with ?? []) attachTo(fig, w.entry.build({ ...(w.options ?? {}), onFigure: false }, seed));
        const cx = (i % cols - (cols - 1) / 2) * cw;
        const cy = (rows - 1 - Math.floor(i / cols)) * ch + (mode === 'bust' ? 0 : 0.2);
        fig.root.position.set(cx, cy - DROP[mode], 0);
        m.add(fig.root);
        const short = (it.label ?? it.entry.id.replace(/^wear_(hat_|hair_|fh_|face_|formal_|gear_)?/, '')).replace(/_/g, ' ');
        drawText(labels, short, { height: 0.045, center: [cx, cy + (mode === 'bust' ? 0.2 : mode === 'upper' ? -0.12 : -0.06), -0.45], color: 0x2a2420, maxWidth: cw * 0.95 });
      });
      m.add(labels.build('labels'));
      return m.finish({ kind: 'demo', pieces: list.length });
    },
  };
}
