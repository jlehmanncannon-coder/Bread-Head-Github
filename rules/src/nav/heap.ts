/**
 * Binary min-heap of integer ids keyed by (f, tie, id), in growable typed arrays. Ties break on `tie` (lower
 * first, e.g. the heuristic) and then on the id, so pop order is fully deterministic.
 */
export class IdHeap {
  ids: Int32Array;
  f: Float64Array;
  tie: Float64Array;
  size = 0;

  constructor(capacity = 256) {
    this.ids = new Int32Array(capacity);
    this.f = new Float64Array(capacity);
    this.tie = new Float64Array(capacity);
  }

  clear(): void {
    this.size = 0;
  }

  private less(a: number, b: number): boolean {
    const fa = this.f[a]!;
    const fb = this.f[b]!;
    if (fa !== fb) return fa < fb;
    const ta = this.tie[a]!;
    const tb = this.tie[b]!;
    if (ta !== tb) return ta < tb;
    return this.ids[a]! < this.ids[b]!;
  }

  private swap(a: number, b: number): void {
    const i = this.ids[a]!;
    this.ids[a] = this.ids[b]!;
    this.ids[b] = i;
    const f = this.f[a]!;
    this.f[a] = this.f[b]!;
    this.f[b] = f;
    const t = this.tie[a]!;
    this.tie[a] = this.tie[b]!;
    this.tie[b] = t;
  }

  push(id: number, f: number, tie = 0): void {
    if (this.size === this.ids.length) {
      const cap = this.ids.length * 2;
      const ni = new Int32Array(cap);
      ni.set(this.ids);
      this.ids = ni;
      const nf = new Float64Array(cap);
      nf.set(this.f);
      this.f = nf;
      const nt = new Float64Array(cap);
      nt.set(this.tie);
      this.tie = nt;
    }
    let k = this.size++;
    this.ids[k] = id;
    this.f[k] = f;
    this.tie[k] = tie;
    while (k > 0) {
      const p = (k - 1) >> 1;
      if (!this.less(k, p)) break;
      this.swap(k, p);
      k = p;
    }
  }

  /** Smallest id, or -1 when empty. Read `lastF` for its key. */
  lastF = 0;
  pop(): number {
    if (this.size === 0) return -1;
    const top = this.ids[0]!;
    this.lastF = this.f[0]!;
    this.size--;
    if (this.size > 0) {
      this.ids[0] = this.ids[this.size]!;
      this.f[0] = this.f[this.size]!;
      this.tie[0] = this.tie[this.size]!;
      let k = 0;
      for (;;) {
        const l = 2 * k + 1;
        const r = l + 1;
        let m = k;
        if (l < this.size && this.less(l, m)) m = l;
        if (r < this.size && this.less(r, m)) m = r;
        if (m === k) break;
        this.swap(k, m);
        k = m;
      }
    }
    return top;
  }
}

/** Open-addressing hash map from non-negative int keys to dense indices (deterministic, no Map). */
export class IntIndex {
  private keys: Int32Array;
  private vals: Int32Array;
  private mask: number;
  count = 0;

  constructor(capacityPow2 = 1024) {
    this.keys = new Int32Array(capacityPow2).fill(-1);
    this.vals = new Int32Array(capacityPow2);
    this.mask = capacityPow2 - 1;
  }

  get(key: number): number {
    let h = Math.imul(key, 0x9e3779b1) >>> 0;
    for (;;) {
      const i = h & this.mask;
      const k = this.keys[i]!;
      if (k === -1) return -1;
      if (k === key) return this.vals[i]!;
      h = i + 1;
    }
  }

  set(key: number, val: number): void {
    if ((this.count + 1) * 2 > this.keys.length) this.grow();
    let h = Math.imul(key, 0x9e3779b1) >>> 0;
    for (;;) {
      const i = h & this.mask;
      const k = this.keys[i]!;
      if (k === -1) {
        this.keys[i] = key;
        this.vals[i] = val;
        this.count++;
        return;
      }
      if (k === key) {
        this.vals[i] = val;
        return;
      }
      h = i + 1;
    }
  }

  private grow(): void {
    const ok = this.keys;
    const ov = this.vals;
    this.keys = new Int32Array(ok.length * 2).fill(-1);
    this.vals = new Int32Array(ok.length * 2);
    this.mask = this.keys.length - 1;
    this.count = 0;
    for (let i = 0; i < ok.length; i++) if (ok[i] !== -1) this.set(ok[i]!, ov[i]!);
  }
}
