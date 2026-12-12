/**
 * Flat blocky iconography, drawn as pixel art in inline SVG (crisp at any UI scale, tinted by CSS variables).
 * Letters: '#' ink, 'r' danger, 'g' gilt, 'b' brass, 'p' paper, 'h' the hat shade (Decency), 'w' white, 's' sky/info.
 */
const ART: Record<string, string[]> = {
  heart: ['.##...##.', '#rr#.#rr#', '#rrr#rrr#', '#rrrrrrr#', '.#rrrrr#.', '..#rrr#..', '...#r#...', '....#....'],
  boot: ['.####...', '.#bb#...', '.#bb#...', '.#bb#...', '.#bb####', '.#bbbbb#', '.#######', '#.#.....'],
  watch: ['...##...', '..#gg#..', '.######.', '#gggggg#', '#gg#ggg#', '#gg##gg#', '#gggggg#', '.######.'],
  hat: ['...#####...', '..#hhhhh#..', '..#hhhhh#..', '..#hhhhh#..', '..#######..', '###########'],
  moustache: ['##.........##', '#b#.......#b#', '.#b##...##b#.', '..#bbb#bbb#..', '...###.###...'],
  outlaw: ['...#####...', '..#hhhhh#..', '..#hhhhh#..', '###########', '..#ppppp#..', '..#p#p#p#..', '..#ppppp#..', '...#rrr#...', '.##rrrrr##.', '#bbbbbbbbb#', '#bbbbbbbbb#'],
  coin: ['..####..', '.#gggg#.', '#gg##gg#', '#g#gggg#', '#gg##gg#', '#gggg#g#', '.#g##g#.', '..####..'],
  star: ['....#....', '...#b#...', '#########', '.#bbbbb#.', '..#bbb#..', '.#bb#bb#.', '.##...##.'],
  monocle: ['..####...', '.#ssss#..', '#ssssss#.', '#ssssss#.', '#ssssss#.', '.#ssss#..', '..####.#.', '.......#.', '......#..'],
  house: ['...#...', '..###..', '.#####.', '#######', '.#p#p#.', '.#p#p#.', '.#####.'],
  diamond: ['...#...', '..#r#..', '.#rrr#.', '#rrrrr#', '.#rrr#.', '..#r#..', '...#...'],
  cross: ['..###..', '..#s#..', '###s###', '#sssss#', '###s###', '..#s#..', '..###..'],
  dot: ['.###.', '#bbb#', '#bbb#', '#bbb#', '.###.'],
  eye: ['..#####..', '.#wwwww#.', '#ww###ww#', '#ww###ww#', '.#wwwww#.', '..#####..'],
  eyeClosed: ['.........', '.........', '#########', '.#.#.#.#.', '.........', '.........'],
  horse: ['..#.#....', '..####...', '.##b###..', '#bbbbbb#.', '#b#bbbbb#', '.#.#bbbbb', '....#bbb#', '....#b#b#', '....#.#.#'],
  bullet: ['.#.', '#g#', '#g#', '###', '#b#', '#b#', '#b#', '###'],
  bulletEmpty: ['.#.', '#.#', '#.#', '###', '#.#', '#.#', '#.#', '###'],
  hand: ['....####..', '...#pppp#.', '####pppp##', '#pppppppp#', '#pppppp##.', '#pppppp#..', '.######...'],
  tent: ['...#...', '..#b#..', '.#bbb#.', '#bb#bb#', '#b###b#'],
  envelope: ['#########', '##ppppp##', '#p#ppp#p#', '#pp#p#pp#', '#ppp#ppp#', '#########'],
  skull: ['.#####.', '#ppppp#', '#p#p#p#', '#ppppp#', '.#p#p#.', '.#####.'],
  pick: ['#####..', '..#....', '..#....', '..#....', '..#....'],
  wheel: ['.###.', '#.#.#', '###.#', '#.#.#', '.###.'],
  envelopeSeal: ['#########', '#ppppppp#', '#pppprpp#', '#ppprrrp#', '#ppppppp#', '#########'],
  arrow: ['...#...', '..###..', '.#####.', '#######', '..###..', '..###..'],
};

const FILL: Record<string, string> = {
  '#': 'var(--ink)', r: 'var(--danger)', g: 'var(--gilt)', b: 'var(--brass)', p: 'var(--paper)', h: 'var(--hat, var(--ink-2))',
  w: 'var(--paper)', s: 'var(--info)',
};

const cache = new Map<string, string>();

/** SVG markup for an icon (cached). Horizontal runs of one colour become one rect. */
export function iconSvg(name: keyof typeof ART | string): string {
  const hit = cache.get(name);
  if (hit) return hit;
  const art = ART[name] ?? ART.dot!;
  const w = Math.max(...art.map((r) => r.length)), hgt = art.length;
  let rects = '';
  art.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x]!;
      if (c === '.') { x++; continue; }
      let e = x + 1;
      while (e < row.length && row[e] === c) e++;
      rects += `<rect x="${x}" y="${y}" width="${e - x}" height="1" style="fill:${FILL[c] ?? 'currentColor'}"/>`;
      x = e;
    }
  });
  const svg = `<svg class="px" viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}" shape-rendering="crispEdges" aria-hidden="true" style="--px-w:${w};--px-h:${hgt}">${rects}</svg>`;
  cache.set(name, svg);
  return svg;
}

/** An icon element. Size follows the CSS `--px` (pixel size, defaults to 2 UI units). */
export function icon(name: string, cls = ''): HTMLElement {
  const el = document.createElement('i');
  el.className = `ico ico-${name} ${cls}`.trim();
  el.innerHTML = iconSvg(name);
  return el;
}

export const ICON_NAMES = Object.keys(ART);
