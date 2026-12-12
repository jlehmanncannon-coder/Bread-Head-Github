/**
 * Key caps and pad buttons drawn in CSS (no images). An element made by `actionGlyph(id)` is registered by its
 * data attributes and re-rendered whenever the active device, pad style or bindings change.
 */
import type { Binding } from '../../../sim/actions';
import { bindingGlyph, gestureGlyphs, type GlyphDesc, type PadStyle } from '../controls/glyphs';
import type { Device, Gesture } from '../controls/parse';
import type { ControlsManager } from '../controls/manager';

export function glyphEl(d: GlyphDesc): HTMLElement {
  const el = document.createElement('span');
  el.className = `gl gl-${d.kind}${d.variant ? ` gl-${d.kind}-${d.variant}` : ''}${d.wide ? ' gl-wide' : ''}`;
  if (d.kind === 'mouse') el.innerHTML = '<b class="gl-mb gl-mb-l"></b><b class="gl-mb gl-mb-r"></b><b class="gl-mw"></b>';
  else if (d.kind === 'wheel') el.innerHTML = '<b class="gl-mb gl-mb-l"></b><b class="gl-mb gl-mb-r"></b><b class="gl-mw on"></b>';
  else if (d.kind === 'mousemove') el.innerHTML = '<b class="gl-mb gl-mb-l"></b><b class="gl-mb gl-mb-r"></b><b class="gl-mw"></b><i class="gl-arrows"></i>';
  else if (d.kind === 'dpad') el.innerHTML = '<b class="gl-arm gl-arm-up"></b><b class="gl-arm gl-arm-down"></b><b class="gl-arm gl-arm-left"></b><b class="gl-arm gl-arm-right"></b>';
  else if (d.kind === 'face' && !d.label) el.innerHTML = '<b class="gl-shape"></b>';
  else el.textContent = d.label;
  return el;
}

/** Render gestures (first one, or all with `all`) into a container. */
export function fillGlyph(target: HTMLElement, gestures: Gesture[], style: PadStyle, opts: { all?: boolean; showMode?: boolean } = {}): void {
  target.replaceChildren();
  const list = opts.all ? gestures : gestures.slice(0, 1);
  if (!list.length) { const none = document.createElement('span'); none.className = 'gl gl-none'; none.textContent = '—'; target.append(none); return; }
  list.forEach((g, i) => {
    if (i) { const sep = document.createElement('span'); sep.className = 'gl-sep'; sep.textContent = '/'; target.append(sep); }
    const { glyphs, mode } = gestureGlyphs(g, style);
    glyphs.forEach((d, j) => {
      if (j) { const plus = document.createElement('span'); plus.className = 'gl-plus'; plus.textContent = '+'; target.append(plus); }
      target.append(glyphEl(d));
    });
    if (opts.showMode !== false && mode) { const m = document.createElement('span'); m.className = 'gl-mode'; m.textContent = mode; target.append(m); }
  });
}

/** A live glyph for an action on the active device (or a fixed device). Re-rendered by `refreshGlyphs`. */
export function actionGlyph(controls: ControlsManager, action: string, opts: { device?: Device; all?: boolean; showMode?: boolean; index?: number } = {}): HTMLElement {
  const el = document.createElement('span');
  el.className = 'glyph';
  el.dataset.glyph = action;
  if (opts.device) el.dataset.device = opts.device;
  if (opts.all) el.dataset.all = '1';
  if (opts.showMode === false) el.dataset.nomode = '1';
  if (opts.index !== undefined) el.dataset.index = String(opts.index);
  renderGlyph(controls, el);
  return el;
}

/** A glyph for raw bindings (not an action), e.g. the fixed 1/2/3 of a choice list. */
export function bindingGlyphEl(b: Binding, style: PadStyle): HTMLElement {
  const el = document.createElement('span');
  el.className = 'glyph';
  el.append(glyphEl(bindingGlyph(b, style)));
  return el;
}

export function renderGlyph(controls: ControlsManager, el: HTMLElement): void {
  const action = el.dataset.glyph!;
  const device = (el.dataset.device as Device | undefined) ?? controls.device;
  let gestures = controls.gestures(action, device);
  if (el.dataset.index) gestures = gestures.slice(Number(el.dataset.index), Number(el.dataset.index) + 1);
  fillGlyph(el, gestures, controls.padStyle, { all: !!el.dataset.all, showMode: !el.dataset.nomode });
  el.dataset.shown = `${device}:${controls.padStyle}`;
}

/** Re-render every live glyph in the document (device switch, rebinding). Rare, so a query is fine. */
export function refreshGlyphs(controls: ControlsManager, root: ParentNode = document): number {
  const els = root.querySelectorAll<HTMLElement>('.glyph[data-glyph]');
  els.forEach((el) => renderGlyph(controls, el));
  return els.length;
}
