/**
 * The Rail DSL (design/systems.md 17.3): a tiny side-effect-free condition language, compiled once at load.
 * Hand-written tokenizer and recursive-descent parser; no dynamic code evaluation anywhere.
 *
 *   expr := or            or  := and ("||" and)*        and := not ("&&" not)*
 *   not  := "!" not | cmp cmp := sum (("=="|"!="|"<"|"<="|">"|">=") sum)?
 *   sum  := prod (("+"|"-") prod)*                       prod := unary (("*"|"/") unary)*
 *   unary:= "-" unary | atom   (extension: unary minus, so "-1" works)
 *   atom := number | string | true | false | path | call | "(" expr ")"
 *
 * Writer mode (for the scripts' `condition:` strings): a bare word that is not a known name is a string
 * symbol (`flag(told_undertaker_story)`, `outfit == evening_dress`), and writer aliases apply (`outfit`).
 */

export type Value = number | string | boolean;
export type ValueType = 'number' | 'string' | 'boolean' | 'any';

export type Ast =
  | { k: 'lit'; v: Value; pos: number }
  | { k: 'path'; root: string; field: string; pos: number }
  | { k: 'call'; name: string; args: Ast[]; pos: number }
  | { k: 'not'; e: Ast; pos: number }
  | { k: 'neg'; e: Ast; pos: number }
  | { k: 'bin'; op: BinOp; a: Ast; b: Ast; pos: number };

export type BinOp = '||' | '&&' | '==' | '!=' | '<' | '<=' | '>' | '>=' | '+' | '-' | '*' | '/';

export interface FunctionSig {
  args: ValueType[];
  returns: ValueType;
  /** Not in design/systems.md 17.3; added for the writers' conditions or WorldFacts queries. */
  extension?: boolean;
}

export interface DslSpec {
  /** Root name -> field types; "*" means any field name is accepted (var.<name>). */
  roots: Record<string, Record<string, ValueType>>;
  functions: Record<string, FunctionSig>;
  /** Writer-mode aliases: bare word -> "root.field". */
  writerAliases: Record<string, string>;
}

/** Built-in reads of 17.3, plus a few marked extensions. */
export const RAIL_DSL: DslSpec = {
  roots: {
    story: { chapter: 'number' },
    player: {
      hp: 'number',
      stamina: 'number',
      nerve: 'number',
      cash_c: 'number',
      polish: 'number',
      grime: 'number',
      decency: 'number',
      masked: 'boolean',
      mounted: 'boolean',
      outfit_class: 'string',
      in_combat: 'boolean',
      outfit: 'string', // extension: the writers test the outfit id ("evening_dress")
    },
    cover: { display: 'number', gossip: 'number' },
    agency: { tier: 'number', trail: 'number' },
    law: { tier: 'number', bounty_c: 'number' },
    time: { hour: 'number', day: 'number' },
    var: { '*': 'any' },
  },
  functions: {
    in_area: { args: ['string'], returns: 'boolean' },
    dist: { args: ['string', 'string'], returns: 'number' },
    alive: { args: ['string'], returns: 'boolean' },
    detected: { args: ['string'], returns: 'boolean' },
    objective_done: { args: ['string'], returns: 'boolean' },
    stage_is: { args: ['string'], returns: 'boolean' },
    seen_by_gang: { args: [], returns: 'boolean' },
    event: { args: ['string'], returns: 'boolean' },
    flag: { args: ['string'], returns: 'boolean' },
    chose: { args: ['string', 'string'], returns: 'boolean' },
    timer_expired: { args: ['string'], returns: 'boolean' },
    chance: { args: ['number'], returns: 'boolean' },
    hunch: { args: ['string'], returns: 'number' },
    has_item: { args: ['string'], returns: 'boolean', extension: true },
    stashed: { args: ['string'], returns: 'boolean', extension: true },
    mission_done: { args: ['string'], returns: 'boolean', extension: true },
    mission_state: { args: ['string'], returns: 'string', extension: true },
    region_open: { args: ['string'], returns: 'boolean', extension: true },
  },
  writerAliases: { outfit: 'player.outfit' },
};

export class DslError extends Error {
  override name = 'DslError';
  constructor(
    public readonly reason: string,
    public readonly src: string,
    public readonly pos: number,
  ) {
    super(`${reason} (column ${pos + 1})\n  ${src}\n  ${' '.repeat(Math.max(0, pos))}^`);
  }
}

type Tok =
  | { t: 'num'; v: number; pos: number }
  | { t: 'str'; v: string; pos: number }
  | { t: 'id'; v: string; pos: number }
  | { t: 'op'; v: string; pos: number }
  | { t: 'eof'; pos: number };

const OPS2 = ['||', '&&', '==', '!=', '<=', '>='];
const OPS1 = ['!', '<', '>', '+', '-', '*', '/', '(', ')', '.', ','];

export function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      const m = /^(\d+(\.\d+)?|\.\d+)/.exec(src.slice(i))!;
      if (/[A-Za-z_]/.test(src[i + m[0].length] ?? '')) throw new DslError(`a number cannot run into a name ("${src.slice(i, i + m[0].length + 1)}")`, src, i);
      out.push({ t: 'num', v: Number(m[0]), pos: i });
      i += m[0].length;
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      let s = '';
      while (j < src.length && src[j] !== c) {
        if (src[j] === '\\' && j + 1 < src.length) {
          s += src[j + 1];
          j += 2;
        } else s += src[j++];
      }
      if (j >= src.length) throw new DslError('unterminated string', src, i);
      out.push({ t: 'str', v: s, pos: i });
      i = j + 1;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i))!;
      out.push({ t: 'id', v: m[0], pos: i });
      i += m[0].length;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (OPS2.includes(two)) {
      out.push({ t: 'op', v: two, pos: i });
      i += 2;
      continue;
    }
    if (c === '=') throw new DslError('single "=" is not allowed: use "==" to compare', src, i);
    if (c === '&') throw new DslError('single "&" is not allowed: use "&&"', src, i);
    if (c === '|') throw new DslError('single "|" is not allowed: use "||"', src, i);
    if (OPS1.includes(c)) {
      out.push({ t: 'op', v: c, pos: i });
      i++;
      continue;
    }
    throw new DslError(`unexpected character "${c}"`, src, i);
  }
  out.push({ t: 'eof', pos: src.length });
  return out;
}

export interface CompileOptions {
  spec?: DslSpec;
  /** "strict" for mission data, "writer" for script conditions. */
  mode?: 'strict' | 'writer';
  /** Declared mission vars; when given, unknown `var.x` is an error and types are checked. */
  vars?: Record<string, Value>;
  /** Require a boolean result (default true). */
  boolean?: boolean;
}

export interface CompiledExpr {
  src: string;
  ast: Ast;
  type: ValueType;
  /** Names used, for lint (var names, function names, string arguments by function). */
  refs: { vars: string[]; functions: string[]; args: { fn: string; values: Value[] }[] };
  /** Bare words read as strings in writer mode. */
  symbols: string[];
}

class Parser {
  i = 0;
  symbols: string[] = [];
  constructor(
    private toks: Tok[],
    private src: string,
    private spec: DslSpec,
    private writer: boolean,
  ) {}
  peek(): Tok {
    return this.toks[this.i]!;
  }
  isOp(v: string): boolean {
    const t = this.peek();
    return t.t === 'op' && t.v === v;
  }
  take(): Tok {
    return this.toks[this.i++]!;
  }
  expectOp(v: string, what: string): Tok {
    const t = this.peek();
    if (t.t === 'op' && t.v === v) return this.take();
    throw new DslError(`expected "${v}" ${what} but found ${describe(t)}`, this.src, t.pos);
  }
  parse(): Ast {
    if (this.peek().t === 'eof') throw new DslError('empty expression', this.src, 0);
    const e = this.or();
    const t = this.peek();
    if (t.t !== 'eof') throw new DslError(`unexpected ${describe(t)} after a complete expression`, this.src, t.pos);
    return e;
  }
  or(): Ast {
    let a = this.and();
    while (this.isOp('||')) {
      const p = this.take().pos;
      a = { k: 'bin', op: '||', a, b: this.and(), pos: p };
    }
    return a;
  }
  and(): Ast {
    let a = this.not();
    while (this.isOp('&&')) {
      const p = this.take().pos;
      a = { k: 'bin', op: '&&', a, b: this.not(), pos: p };
    }
    return a;
  }
  not(): Ast {
    if (this.isOp('!')) {
      const p = this.take().pos;
      return { k: 'not', e: this.not(), pos: p };
    }
    return this.cmp();
  }
  cmp(): Ast {
    const a = this.sum();
    const t = this.peek();
    if (t.t === 'op' && ['==', '!=', '<', '<=', '>', '>='].includes(t.v)) {
      this.take();
      const b = this.sum();
      const n = this.peek();
      if (n.t === 'op' && ['==', '!=', '<', '<=', '>', '>='].includes(n.v)) throw new DslError(`comparisons cannot be chained; use "&&" (found "${n.v}")`, this.src, n.pos);
      return { k: 'bin', op: t.v as BinOp, a, b, pos: t.pos };
    }
    return a;
  }
  sum(): Ast {
    let a = this.prod();
    for (;;) {
      const t = this.peek();
      if (t.t === 'op' && (t.v === '+' || t.v === '-')) {
        this.take();
        a = { k: 'bin', op: t.v, a, b: this.prod(), pos: t.pos };
      } else return a;
    }
  }
  prod(): Ast {
    let a = this.unary();
    for (;;) {
      const t = this.peek();
      if (t.t === 'op' && (t.v === '*' || t.v === '/')) {
        this.take();
        a = { k: 'bin', op: t.v, a, b: this.unary(), pos: t.pos };
      } else return a;
    }
  }
  unary(): Ast {
    if (this.isOp('-')) {
      const p = this.take().pos;
      return { k: 'neg', e: this.unary(), pos: p };
    }
    if (this.isOp('!')) {
      const t = this.peek();
      throw new DslError('"!" binds looser than comparisons and arithmetic here; wrap it in parentheses', this.src, t.pos);
    }
    return this.atom();
  }
  atom(): Ast {
    const t = this.take();
    if (t.t === 'num') return { k: 'lit', v: t.v, pos: t.pos };
    if (t.t === 'str') return { k: 'lit', v: t.v, pos: t.pos };
    if (t.t === 'op' && t.v === '(') {
      const e = this.or();
      this.expectOp(')', 'to close "("');
      return e;
    }
    if (t.t === 'id') {
      if (t.v === 'true') return { k: 'lit', v: true, pos: t.pos };
      if (t.v === 'false') return { k: 'lit', v: false, pos: t.pos };
      if (this.isOp('(')) {
        this.take();
        const args: Ast[] = [];
        if (!this.isOp(')')) {
          for (;;) {
            args.push(this.or());
            if (this.isOp(',')) {
              this.take();
              continue;
            }
            break;
          }
        }
        this.expectOp(')', `to close the call to ${t.v}(`);
        return { k: 'call', name: t.v, args, pos: t.pos };
      }
      if (this.isOp('.') && this.writer && !this.spec.roots[t.v]) {
        // Writer mode: a dotted bare word such as global.cover_retired is a symbol.
        this.take();
        const f = this.take();
        if (f.t !== 'id') throw new DslError(`expected a name after "${t.v}."`, this.src, f.pos);
        this.symbols.push(`${t.v}.${f.v}`);
        return { k: 'lit', v: `${t.v}.${f.v}`, pos: t.pos };
      }
      if (this.isOp('.')) {
        this.take();
        const f = this.take();
        if (f.t !== 'id') throw new DslError(`expected a field name after "${t.v}."`, this.src, f.pos);
        if (this.isOp('.')) throw new DslError(`paths have two parts (root.field); "${t.v}.${f.v}." goes too deep`, this.src, this.peek().pos);
        return { k: 'path', root: t.v, field: f.v, pos: t.pos };
      }
      if (this.writer) {
        const alias = this.spec.writerAliases[t.v];
        if (alias) {
          const [root, field] = alias.split('.') as [string, string];
          return { k: 'path', root, field, pos: t.pos };
        }
        this.symbols.push(t.v);
        return { k: 'lit', v: t.v, pos: t.pos };
      }
      if (this.spec.roots[t.v]) throw new DslError(`"${t.v}" needs a field, e.g. ${t.v}.${Object.keys(this.spec.roots[t.v]!)[0]}`, this.src, t.pos);
      if (this.spec.functions[t.v]) throw new DslError(`"${t.v}" is a function: call it as ${t.v}(...)`, this.src, t.pos);
      throw new DslError(`unknown name "${t.v}"${suggest(t.v, [...Object.keys(this.spec.roots), ...Object.keys(this.spec.functions)])}; quote it if it is a string`, this.src, t.pos);
    }
    if (t.t === 'eof') throw new DslError('unexpected end of expression', this.src, t.pos);
    throw new DslError(`unexpected ${describe(t)}`, this.src, t.pos);
  }
}

function describe(t: Tok): string {
  if (t.t === 'eof') return 'end of input';
  if (t.t === 'str') return `string "${t.v}"`;
  return `"${t.v}"`;
}

function suggest(word: string, names: string[]): string {
  let best = '';
  let bestD = 3;
  for (const n of names) {
    const d = editDistance(word, n);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return best ? ` (did you mean "${best}"?)` : '';
}

function editDistance(a: string, b: string): number {
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]!;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j]!;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length]!;
}

function typeOfValue(v: Value): ValueType {
  return typeof v === 'number' ? 'number' : typeof v === 'string' ? 'string' : 'boolean';
}

/** Parse and statically check. Throws DslError with a caret under the problem. */
export function compile(src: string, opts: CompileOptions = {}): CompiledExpr {
  const spec = opts.spec ?? RAIL_DSL;
  const p = new Parser(tokenize(src), src, spec, opts.mode === 'writer');
  const ast = p.parse();
  const refs: CompiledExpr['refs'] = { vars: [], functions: [], args: [] };
  const check = (n: Ast): ValueType => {
    switch (n.k) {
      case 'lit':
        return typeOfValue(n.v);
      case 'path': {
        const root = spec.roots[n.root];
        if (!root) throw new DslError(`unknown root "${n.root}"${suggest(n.root, Object.keys(spec.roots))} (known: ${Object.keys(spec.roots).join(', ')})`, src, n.pos);
        if (root['*']) {
          refs.vars.push(n.field);
          if (opts.vars) {
            if (!(n.field in opts.vars)) throw new DslError(`unknown mission var "${n.field}"${suggest(n.field, Object.keys(opts.vars))} (declared: ${Object.keys(opts.vars).join(', ') || 'none'})`, src, n.pos);
            return typeOfValue(opts.vars[n.field]!);
          }
          return root['*'];
        }
        const t = root[n.field];
        if (!t) throw new DslError(`unknown field "${n.root}.${n.field}"${suggest(n.field, Object.keys(root))} (known: ${Object.keys(root).join(', ')})`, src, n.pos);
        return t;
      }
      case 'call': {
        const sig = spec.functions[n.name];
        if (!sig) throw new DslError(`unknown function "${n.name}"${suggest(n.name, Object.keys(spec.functions))}`, src, n.pos);
        if (n.args.length !== sig.args.length) throw new DslError(`${n.name}() takes ${sig.args.length} argument(s), got ${n.args.length}`, src, n.pos);
        n.args.forEach((a, i) => {
          const t = check(a);
          const want = sig.args[i]!;
          if (want !== 'any' && t !== 'any' && t !== want) throw new DslError(`argument ${i + 1} of ${n.name}() must be a ${want}, got a ${t}`, src, a.pos);
        });
        if (n.name === 'chance' && n.args[0]!.k === 'lit') {
          const v = n.args[0]!.v as number;
          if (v < 0 || v > 1) throw new DslError(`chance(p) needs 0 <= p <= 1, got ${v}`, src, n.args[0]!.pos);
        }
        refs.functions.push(n.name);
        refs.args.push({ fn: n.name, values: n.args.map((a) => (a.k === 'lit' ? a.v : '?')) });
        return sig.returns;
      }
      case 'not': {
        const t = check(n.e);
        if (t !== 'boolean' && t !== 'any') throw new DslError(`"!" needs a true/false value, got a ${t}`, src, n.pos);
        return 'boolean';
      }
      case 'neg': {
        const t = check(n.e);
        if (t !== 'number' && t !== 'any') throw new DslError(`"-" needs a number, got a ${t}`, src, n.pos);
        return 'number';
      }
      case 'bin': {
        const a = check(n.a);
        const b = check(n.b);
        const both = (want: ValueType) => {
          for (const [t, node] of [[a, n.a], [b, n.b]] as const) if (t !== want && t !== 'any') throw new DslError(`"${n.op}" needs ${want === 'boolean' ? 'true/false values' : 'numbers'}, got a ${t}`, src, node.pos);
        };
        switch (n.op) {
          case '||':
          case '&&':
            both('boolean');
            return 'boolean';
          case '<':
          case '<=':
          case '>':
          case '>=':
            both('number');
            return 'boolean';
          case '==':
          case '!=':
            if (a !== 'any' && b !== 'any' && a !== b) throw new DslError(`"${n.op}" compares a ${a} with a ${b}; that is never equal`, src, n.pos);
            return 'boolean';
          default:
            both('number');
            return 'number';
        }
      }
    }
  };
  const type = check(ast);
  if ((opts.boolean ?? true) && type !== 'boolean' && type !== 'any') throw new DslError(`a condition must be true or false, but this is a ${type}`, src, 0);
  return { src, ast, type, refs, symbols: p.symbols };
}

/** Compile and return an error message instead of throwing. */
export function checkExpression(src: string, opts: CompileOptions = {}): string | null {
  try {
    compile(src, opts);
    return null;
  } catch (e) {
    if (e instanceof DslError) return e.reason + ` (column ${e.pos + 1})`;
    throw e;
  }
}

/** What evaluation reads. The missions runtime builds one from WorldFacts and the mission state. */
export interface DslEnv {
  path(root: string, field: string): Value;
  call(name: string, args: Value[]): Value;
}

export function evaluate(c: CompiledExpr | Ast, env: DslEnv, src = 'src' in c ? c.src : ''): Value {
  const ast = 'ast' in c ? c.ast : c;
  const ev = (n: Ast): Value => {
    switch (n.k) {
      case 'lit':
        return n.v;
      case 'path': {
        const v = env.path(n.root, n.field);
        if (v === undefined || v === null) throw new DslError(`"${n.root}.${n.field}" has no value`, src, n.pos);
        return v;
      }
      case 'call': {
        const v = env.call(n.name, n.args.map(ev));
        if (v === undefined || v === null) throw new DslError(`${n.name}() returned nothing`, src, n.pos);
        return v;
      }
      case 'not': {
        const v = ev(n.e);
        if (typeof v !== 'boolean') throw new DslError(`"!" needs true/false, got ${JSON.stringify(v)}`, src, n.pos);
        return !v;
      }
      case 'neg': {
        const v = ev(n.e);
        if (typeof v !== 'number') throw new DslError(`"-" needs a number, got ${JSON.stringify(v)}`, src, n.pos);
        return -v;
      }
      case 'bin': {
        if (n.op === '&&' || n.op === '||') {
          const a = ev(n.a);
          if (typeof a !== 'boolean') throw new DslError(`"${n.op}" needs true/false, got ${JSON.stringify(a)}`, src, n.a.pos);
          if (n.op === '&&' && !a) return false;
          if (n.op === '||' && a) return true;
          const b = ev(n.b);
          if (typeof b !== 'boolean') throw new DslError(`"${n.op}" needs true/false, got ${JSON.stringify(b)}`, src, n.b.pos);
          return b;
        }
        const a = ev(n.a);
        const b = ev(n.b);
        if (n.op === '==') return a === b;
        if (n.op === '!=') return a !== b;
        if (typeof a !== 'number' || typeof b !== 'number') throw new DslError(`"${n.op}" needs numbers, got ${JSON.stringify(a)} and ${JSON.stringify(b)}`, src, n.pos);
        switch (n.op) {
          case '<':
            return a < b;
          case '<=':
            return a <= b;
          case '>':
            return a > b;
          case '>=':
            return a >= b;
          case '+':
            return a + b;
          case '-':
            return a - b;
          case '*':
            return a * b;
          case '/':
            if (b === 0) throw new DslError('division by zero', src, n.pos);
            return a / b;
        }
      }
    }
    throw new DslError('internal: unknown node', src, 0);
  };
  return ev(ast);
}

/** Evaluate as a condition: must be a boolean. */
export function test(c: CompiledExpr, env: DslEnv): boolean {
  const v = evaluate(c, env);
  if (typeof v !== 'boolean') throw new DslError(`condition evaluated to ${JSON.stringify(v)}, not true/false`, c.src, 0);
  return v;
}

const PREC: Record<BinOp, number> = { '||': 1, '&&': 2, '==': 4, '!=': 4, '<': 4, '<=': 4, '>': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6 };

/** Print an AST back as strict Rail DSL (strings quoted, writer aliases expanded). Used by the script importer. */
export function printExpression(n: Ast, parentPrec = 0): string {
  switch (n.k) {
    case 'lit':
      return typeof n.v === 'string' ? JSON.stringify(n.v) : String(n.v);
    case 'path':
      return `${n.root}.${n.field}`;
    case 'call':
      return `${n.name}(${n.args.map((a) => printExpression(a)).join(', ')})`;
    case 'not': {
      const s = `!${printExpression(n.e, 7)}`;
      return parentPrec > 3 ? `(${s})` : s;
    }
    case 'neg':
      return `-${printExpression(n.e, 7)}`;
    case 'bin': {
      const p = PREC[n.op];
      const s = `${printExpression(n.a, p)} ${n.op} ${printExpression(n.b, p + 1)}`;
      return p < parentPrec ? `(${s})` : s;
    }
  }
}

/** A small compile cache keyed by mode + source. Pure (a Map owned by the caller). */
export class DslCache {
  private map = new Map<string, CompiledExpr>();
  constructor(private opts: CompileOptions = {}) {}
  get(src: string, mode: 'strict' | 'writer' = this.opts.mode ?? 'strict'): CompiledExpr {
    const key = `${mode}\u0000${src}`;
    let c = this.map.get(key);
    if (!c) {
      c = compile(src, { ...this.opts, mode });
      this.map.set(key, c);
    }
    return c;
  }
}
