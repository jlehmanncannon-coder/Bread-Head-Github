/**
 * A small, strict JSON Schema (2020-12) validator for the keywords our schemas use. The schema is data passed in
 * (data/systems/mission_schema.json), so the validator follows the file, not a hand-copied version of it.
 * Unsupported keywords are rejected up front, so the schema can never silently stop being enforced.
 */

export interface SchemaIssue {
  /** JSON Pointer to the offending value, e.g. "/stages/2/objectives/0/type". */
  path: string;
  message: string;
}

type Schema = Record<string, unknown> | boolean;

const SUPPORTED = new Set([
  '$schema', '$id', '$ref', '$defs', 'title', 'description', '$comment',
  'type', 'required', 'properties', 'additionalProperties', 'pattern', 'enum', 'const',
  'minItems', 'maxItems', 'items', 'contains', 'minContains', 'maxContains', 'minimum', 'maximum', 'minLength', 'maxLength',
]);

export class SchemaError extends Error {
  override name = 'SchemaError';
}

function checkKeywords(s: Schema, at: string, seen: Set<unknown>): void {
  if (typeof s === 'boolean' || seen.has(s)) return;
  seen.add(s);
  for (const k of Object.keys(s)) if (!SUPPORTED.has(k)) throw new SchemaError(`schema keyword "${k}" at ${at || '/'} is not supported by this validator`);
  const sub = (v: unknown, p: string) => {
    if (v && typeof v === 'object') checkKeywords(v as Schema, p, seen);
    else if (typeof v === 'boolean') return;
  };
  for (const k of ['items', 'contains', 'additionalProperties']) if (k in s) sub(s[k], `${at}/${k}`);
  for (const k of ['properties', '$defs']) {
    const m = s[k] as Record<string, unknown> | undefined;
    if (m) for (const [n, v] of Object.entries(m)) sub(v, `${at}/${k}/${n}`);
  }
}

function typeOf(v: unknown): string {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (typeof v === 'number') return Number.isInteger(v) ? 'integer' : 'number';
  return typeof v;
}

function matchesType(v: unknown, t: string): boolean {
  const actual = typeOf(v);
  if (t === 'number') return actual === 'number' || actual === 'integer';
  return actual === t;
}

const esc = (k: string) => k.replace(/~/g, '~0').replace(/\//g, '~1');

export class JsonSchemaValidator {
  private regexCache = new Map<string, RegExp>();
  constructor(private root: Record<string, unknown>) {
    checkKeywords(root, '', new Set());
  }

  validate(value: unknown): SchemaIssue[] {
    const out: SchemaIssue[] = [];
    this.check(this.root, value, '', out);
    return out;
  }

  private resolve(ref: string): Schema {
    if (!ref.startsWith('#/')) throw new SchemaError(`only local $ref is supported, got "${ref}"`);
    let cur: unknown = this.root;
    for (const part of ref.slice(2).split('/')) {
      cur = (cur as Record<string, unknown>)?.[part.replace(/~1/g, '/').replace(/~0/g, '~')];
      if (cur === undefined) throw new SchemaError(`$ref "${ref}" does not resolve`);
    }
    return cur as Schema;
  }

  private regex(p: string): RegExp {
    let r = this.regexCache.get(p);
    if (!r) {
      r = new RegExp(p, 'u');
      this.regexCache.set(p, r);
    }
    return r;
  }

  /** True if valid; pushes issues otherwise. */
  private check(s: Schema, v: unknown, path: string, out: SchemaIssue[]): boolean {
    if (s === true) return true;
    if (s === false) {
      out.push({ path, message: 'is not allowed here' });
      return false;
    }
    const before = out.length;
    if (typeof s.$ref === 'string') this.check(this.resolve(s.$ref), v, path, out);
    if (s.type !== undefined) {
      const types = Array.isArray(s.type) ? (s.type as string[]) : [s.type as string];
      if (!types.some((t) => matchesType(v, t))) {
        out.push({ path, message: `must be ${types.map((t) => (t === 'integer' ? 'a whole number' : t === 'array' ? 'a list' : t === 'object' ? 'an object' : `a ${t}`)).join(' or ')}, got ${typeOf(v) === 'integer' ? 'number' : typeOf(v)} ${short(v)}` });
        return false;
      }
    }
    if ('const' in s && JSON.stringify(v) !== JSON.stringify(s.const)) out.push({ path, message: `must be ${JSON.stringify(s.const)}, got ${short(v)}` });
    if (Array.isArray(s.enum) && !s.enum.some((e) => JSON.stringify(e) === JSON.stringify(v))) out.push({ path, message: `must be one of ${s.enum.map((e) => JSON.stringify(e)).join(', ')}; got ${short(v)}` });
    if (typeof v === 'string') {
      if (typeof s.pattern === 'string' && !this.regex(s.pattern).test(v)) out.push({ path, message: `${JSON.stringify(v)} does not match ${s.pattern}${s.pattern.includes('a-z0-9_') ? ' (ids are lowercase snake_case; . and : allowed in line ids)' : ''}` });
      if (typeof s.minLength === 'number' && v.length < s.minLength) out.push({ path, message: s.minLength === 1 ? 'must not be empty' : `must be at least ${s.minLength} characters` });
      if (typeof s.maxLength === 'number' && v.length > s.maxLength) out.push({ path, message: `must be at most ${s.maxLength} characters` });
    }
    if (typeof v === 'number') {
      if (typeof s.minimum === 'number' && v < s.minimum) out.push({ path, message: `must be >= ${s.minimum}, got ${v}` });
      if (typeof s.maximum === 'number' && v > s.maximum) out.push({ path, message: `must be <= ${s.maximum}, got ${v}` });
    }
    if (Array.isArray(v)) {
      if (typeof s.minItems === 'number' && v.length < s.minItems) out.push({ path, message: `needs at least ${s.minItems} item(s), has ${v.length}` });
      if (typeof s.maxItems === 'number' && v.length > s.maxItems) out.push({ path, message: `allows at most ${s.maxItems} item(s), has ${v.length}` });
      if (s.items !== undefined) v.forEach((item, i) => this.check(s.items as Schema, item, `${path}/${i}`, out));
      if (s.contains !== undefined) {
        const n = v.filter((item) => this.check(s.contains as Schema, item, '', [])).length;
        const min = typeof s.minContains === 'number' ? s.minContains : 1;
        if (n < min) out.push({ path, message: typeof s.description === 'string' ? `no item satisfies the requirement: ${s.description}` : `needs at least ${min} matching item(s)` });
        if (typeof s.maxContains === 'number' && n > s.maxContains) out.push({ path, message: `allows at most ${s.maxContains} matching item(s)` });
      }
    }
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const o = v as Record<string, unknown>;
      const props = (s.properties ?? {}) as Record<string, Schema>;
      if (Array.isArray(s.required)) for (const r of s.required as string[]) if (!(r in o)) out.push({ path, message: `is missing required field "${r}"` });
      for (const [k, val] of Object.entries(o)) {
        const p = `${path}/${esc(k)}`;
        if (k in props) this.check(props[k]!, val, p, out);
        else if (s.additionalProperties === false) out.push({ path: p, message: `unknown field "${k}"${Object.keys(props).length ? ` (allowed: ${Object.keys(props).join(', ')})` : ''}` });
        else if (s.additionalProperties && typeof s.additionalProperties === 'object') this.check(s.additionalProperties as Schema, val, p, out);
      }
    }
    return out.length === before;
  }
}

function short(v: unknown): string {
  const s = JSON.stringify(v);
  return s === undefined ? 'undefined' : s.length > 40 ? s.slice(0, 37) + '...' : s;
}
