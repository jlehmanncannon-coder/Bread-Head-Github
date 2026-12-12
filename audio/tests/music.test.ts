import { describe, expect, it } from 'vitest';
import { eventsInWindow, intensityValue, layerWeight, noteToMidi, parsePiece, parseSequence, swingBeat, trackWeight } from '../src/music/sequencer';
import { PIECES } from '../src/music/pieces';
import { INSTRUMENTS, DRUMS } from '../src/music/instruments';

describe('note format', () => {
  it('parses note names', () => {
    expect(noteToMidi('C4')).toBe(60);
    expect(noteToMidi('A4')).toBe(69);
    expect(noteToMidi('F#3')).toBe(54);
    expect(noteToMidi('Bb2')).toBe(46);
    expect(noteToMidi('kick')).toBeNull();
  });
  it('parses sequences with rests, chords, dynamics, articulation and fractions', () => {
    const w: string[] = [];
    const ev = parseSequence('| D4:1:mf [D3,A3]:2:p r:1/2 kick:1/2::stac |', 4, 0.65, 0, w, 't');
    expect(w).toEqual([]);
    expect(ev.map((e) => e.pitch)).toEqual([62, 50, 57, 'kick']);
    expect(ev[1].beat).toBe(1);
    expect(ev[1].vel).toBeCloseTo(0.38);
    expect(ev[3].beat).toBe(3.5);
    expect(ev[3].durBeats).toBeCloseTo(0.25);
  });
  it('warns about bars with the wrong length', () => {
    const w: string[] = [];
    parseSequence('| C4:1 C4:1 C4:1 |', 4, 0.6, 0, w, 'x');
    expect(w.length).toBe(1);
  });
  it('swing delays the off-beat eighth', () => {
    expect(swingBeat(0.5, 0)).toBe(0.5);
    expect(swingBeat(0.5, 1 / 3)).toBeCloseTo(2 / 3);
    expect(swingBeat(1, 0.3)).toBe(1);
  });
  it('the three pieces parse cleanly, use known instruments and fill their loops', () => {
    for (const j of Object.values(PIECES)) {
      const p = parsePiece(j);
      expect(p.warnings, j.id).toEqual([]);
      for (const t of p.tracks) {
        expect(INSTRUMENTS as readonly string[]).toContain(t.instrument);
        for (const e of t.events) if (typeof e.pitch === 'string') expect(DRUMS as readonly string[]).toContain(e.pitch);
      }
      // every layer has at least one track
      for (const l of ['explore', 'tension', 'combat', 'triumph'] as const) expect(p.tracks.some((t) => t.layers.includes(l)), `${j.id} ${l}`).toBe(true);
    }
  });
  it('layer weights crossfade between neighbours', () => {
    expect(layerWeight('explore', 0)).toBe(1);
    expect(layerWeight('tension', 0)).toBe(0);
    expect(layerWeight('explore', 0.5)).toBeCloseTo(0.5);
    expect(layerWeight('tension', 0.5)).toBeCloseTo(0.5);
    expect(trackWeight(['tension', 'combat'], 1.5)).toBeCloseTo(1);
    expect(intensityValue('combat')).toBe(2);
  });
  it('loops events across the loop boundary', () => {
    const p = parsePiece(PIECES.saloon_rag);
    const t = p.tracks[0];
    const a = eventsInWindow(t, p.loopBeats, 0, p.loopBeats);
    const b = eventsInWindow(t, p.loopBeats, p.loopBeats, 2 * p.loopBeats);
    expect(b.length).toBe(a.length);
    expect(b[0].absBeat - a[0].absBeat).toBe(p.loopBeats);
  });
});
