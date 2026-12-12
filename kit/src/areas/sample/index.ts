import { ModelBuilder, PAL, PartBuilder, Rng, drawText, shade } from '../../core';
import type { KitArea, KitEntry } from '../../core';

/**
 * Reference entry showing the pattern every area follows. Copy the shape, not the crate.
 * One PartBuilder per rigid piece (static body, then each moving part), assembled by a ModelBuilder.
 */
interface CrateOptions {
  size: number;
  lidOpenRad: number;
}

const crate: KitEntry<CrateOptions> = {
  id: 'sample_crate',
  name: 'Sample crate (pattern reference)',
  category: 'sample',
  variants: [{ id: 'open', name: 'Lid open', options: { lidOpenRad: 1.1 } }],
  build(options = {}, seed = 1) {
    const rng = new Rng(seed);
    const s = options.size ?? 0.8;
    const wood = rng.pick([PAL.woodHoney, PAL.woodWarm, PAL.woodPale]);
    const m = new ModelBuilder('sample_crate');

    // Static body: origin on the ground at the footprint centre.
    const body = new PartBuilder();
    body.box([s, s * 0.8, s], [0, s * 0.4, 0], wood);
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      body.box([0.06, s * 0.8, 0.06], [(x * s) / 2, s * 0.4, (z * s) / 2], shade(wood, -0.3));
    }
    body.box([s * 0.5, 0.02, 0.01], [0, s * 0.5, -s / 2 - 0.005], PAL.ink); // stencil mark on the front (-Z)
    m.add(body.build('body'));

    // Moving part: geometry is authored relative to its pivot (the back hinge edge).
    const lid = new PartBuilder();
    lid.box([s * 1.04, 0.05, s * 1.04], [0, 0.025, -s * 0.52], shade(wood, -0.15));
    const lidPart = m.part('lid', lid.build('lid'), [0, s * 0.8, s / 2]);
    lidPart.rotation.x = options.lidOpenRad ?? 0;

    m.anchor('top', [0, s * 0.85, 0]);
    m.collider([0, s * 0.4, 0], [s, s * 0.8, s], 'cover_low');
    return m.finish({ footprint_m: [s, s], contains: 'nothing, legally' });
  },
};

/** Lettering reference: readable from the front (-Z) and, on the other face, from the back. */
const sign: KitEntry<{ text: string }> = {
  id: 'sample_sign',
  name: 'Sample sign (lettering reference)',
  category: 'sample',
  build(options = {}) {
    const text = options.text ?? 'ADEQUATE';
    const m = new ModelBuilder('sample_sign');
    const b = new PartBuilder();
    b.box([0.12, 2.2, 0.12], [-1.3, 1.1, 0], PAL.woodDark);
    b.box([0.12, 2.2, 0.12], [1.3, 1.1, 0], PAL.woodDark);
    b.box([2.8, 0.9, 0.08], [0, 1.9, 0], PAL.paintCream);
    drawText(b, text, { height: 0.34, center: [0, 2.02, -0.045], color: PAL.signRed, maxWidth: 2.5 });
    drawText(b, "IT'LL DO.", { height: 0.16, center: [0, 1.68, -0.045], color: PAL.ink, maxWidth: 2.5 });
    drawText(b, 'POP. 212', { height: 0.3, center: [0, 1.9, 0.045], color: PAL.ink, facing: 'back', depth: 0.02 });
    m.add(b.build('body'));
    m.collider([0, 1.1, 0], [2.8, 2.2, 0.15], 'prop');
    return m.finish({ footprint_m: [2.8, 0.15] });
  },
};

export const entries: KitArea['entries'] = [crate, sign];
