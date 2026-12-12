import * as THREE from 'three';

/**
 * The kit surface material: the shared vertex-coloured Lambert material, extended (through
 * onBeforeCompile, so scene lights, shadows, fog and any globally patched chunks still apply)
 * to paint each triangle's surface class as a pattern: plank seams and grain, brick courses,
 * shingle rows, corrugation, weave, rivets, glints... plus bevel highlights on convex edges,
 * soft occlusion in concave joins, and ageing (`wear`).
 *
 * Follows design/art.md section 4: albedo = vertexColour x (1 + detail), detail clamped to
 * [-0.22, +0.18], luminance only; no normal maps; no replaced lights or fog chunks; fine detail
 * fades with fwidth (never aliases) and with distance.
 *
 * Cost: 0 texture lookups per fragment. All procedural ALU: about 60-120 operations for most
 * classes on `high` (2 value-noise calls = 8 hashes), up to about 200 for rough stone (a 3x3
 * cellular search). `medium` drops the second noise layer, the cellular search and rivets
 * (about 40-70 operations). `low` is the old flat Lambert material, untouched.
 *
 * Usage:
 *   setKitMaterial(createSurfaceMaterial({ quality: 'high' }))
 *   surfaceUniforms().kitNight.value = 1          // lit windows glow
 */

export type SurfaceQuality = 'low' | 'medium' | 'high';

export interface SurfaceMaterialOptions {
  /** 'high' (default) full detail, 'medium' fewer layers, 'low' the old flat look. */
  quality?: SurfaceQuality;
  /** 'lambert' (default, matte) or 'phong' (for rigs that want a little sheen). */
  base?: 'lambert' | 'phong';
  /** Extra parameters for the base material (vertexColors is always on). */
  params?: THREE.MeshLambertMaterialParameters & THREE.MeshPhongMaterialParameters;
}

export interface SurfaceUniforms {
  /** 0 by day .. 1 at night: lit windows and lamps glow. */
  kitNight: { value: number };
  /** Multiplies every model's wear (0 = factory new, 1 = as authored, 2 = derelict). */
  kitWear: { value: number };
  /** Multiplies pattern contrast (1 = art.md amplitudes). */
  kitDetail: { value: number };
  /** Pattern contrast fades from full at `kitFadeNear` metres to 35% at `kitFadeFar`. */
  kitFadeNear: { value: number };
  kitFadeFar: { value: number };
  /** Colour glass reflects (linear RGB). The game sets it to the sky's horizon colour. */
  kitSky: { value: THREE.Color };
}

let shared: SurfaceUniforms | null = null;

/** The uniforms every surface material shares: change them once, every kit mesh follows. */
export function surfaceUniforms(): SurfaceUniforms {
  if (!shared) {
    shared = {
      kitNight: { value: 0 },
      kitWear: { value: 1 },
      kitDetail: { value: 1 },
      kitFadeNear: { value: 30 },
      kitFadeFar: { value: 160 },
      kitSky: { value: new THREE.Color(0xbcd6ea) },
    };
  }
  return shared;
}

/** Create a kit material at the given quality. 'low' returns a plain flat Lambert material. */
export function createSurfaceMaterial(opts: SurfaceMaterialOptions = {}): THREE.Material {
  const quality = opts.quality ?? 'high';
  const params = { ...(opts.params ?? {}), vertexColors: true };
  const mat = opts.base === 'phong' ? new THREE.MeshPhongMaterial(params) : new THREE.MeshLambertMaterial(params);
  if (quality === 'low') return mat;
  patchSurfaceMaterial(mat, quality);
  return mat;
}

/** Read `quality=` and `materials=0` from a URL query, the convention in design/art.md. */
export function surfaceQualityFromQuery(query: URLSearchParams, fallback: SurfaceQuality = 'high'): SurfaceQuality {
  if (query.get('materials') === '0') return 'low';
  const q = query.get('materials_quality') ?? query.get('quality');
  return q === 'low' || q === 'medium' || q === 'high' ? q : fallback;
}

/**
 * Extend an existing Lambert or Phong material (vertexColors on) in place. Exported for game code
 * that owns its own material (the character rig) and wants the same surfaces.
 */
export function patchSurfaceMaterial(mat: THREE.MeshLambertMaterial | THREE.MeshPhongMaterial, quality: Exclude<SurfaceQuality, 'low'> = 'high'): void {
  const u = surfaceUniforms();
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    prev?.call(mat, shader, renderer);
    Object.assign(shader.uniforms, u);
    shader.defines = { ...(shader.defines ?? {}), KIT_Q: quality === 'high' ? 2 : 1 };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_PARS}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n\tkitVertex();`);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${FRAG_PARS}\nvoid main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n\tdiffuseColor.rgb = kitSurface( diffuseColor.rgb );`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += kitEmissive;`);
  };
  const prevKey = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => `${prevKey()}|kitsurf-${quality}`;
  mat.userData.kitSurface = quality;
  mat.needsUpdate = true;
}

const VERT_PARS = /* glsl */ `
attribute vec4 kitSurf;
attribute vec4 kitFrame;
attribute vec4 kitEdge;
varying vec3 vKitP;
varying vec4 vKitE;
flat varying vec4 vKitT;
flat varying vec4 vKitB;
flat varying vec4 vKitN;
flat varying vec4 vKitW;

void kitVertex() {
	float cls = floor( kitSurf.x * 255.0 + 0.5 );
	vec3 n = normalize( normal );
	vec3 ax = kitFrame.xyz;
	ax = dot( ax, ax ) < 1e-4 ? vec3( 1.0, 0.0, 0.0 ) : normalize( ax );
	// Classes laid in horizontal courses whatever the shape's axis: masonry, roofing, thatch, hay.
	bool courses = ( cls >= 3.0 && cls <= 11.0 ) || cls == 21.0;
	vec3 hz = cross( vec3( 0.0, 1.0, 0.0 ), n );
	bool level = dot( hz, hz ) < 0.04;
	vec3 ta = ax - n * dot( ax, n );
	float sc = exp2( kitFrame.w * 4.0 );
	vec2 fwh = kitEdge.zw * 64.0;
	bool smallFace = fwh.x > 0.0 && fwh.y > 0.0 && max( fwh.x, fwh.y ) < 0.4 * sc;
	bool endOn = dot( ta, ta ) < 0.04;
	bool grainEnd = endOn && smallFace;
	bool boards = cls == 2.0 && ! ( fwh.x > 0.0 && min( fwh.x, fwh.y ) < 0.5 * sc );
	vec3 t;
	if ( ( courses || boards ) && ! level ) t = normalize( hz );
	else if ( ! endOn ) t = normalize( ta );
	else if ( ! level ) t = normalize( hz );
	else t = normalize( vec3( 1.0, 0.0, 0.0 ) - n * n.x + vec3( 0.0, 0.0, 1e-3 ) );
	vec3 b = cross( n, t );
	if ( b.y < -1e-3 || ( abs( b.y ) <= 1e-3 && b.z + b.x < 0.0 ) ) b = -b;
	float w = floor( kitSurf.w * 255.0 + 0.5 );
	float ground = w >= 128.0 ? 1.0 : 0.0;
	vKitT = vec4( t, cls );
	vKitB = vec4( b, floor( kitSurf.y * 255.0 + 0.5 ) );
	vKitN = vec4( n, kitSurf.z );
	vKitW = vec4( mod( w, 128.0 ) / 127.0, sc, grainEnd ? 1.0 : 0.0, ground );
	vKitP = position;
	vKitE = kitEdge * 64.0;
}
`;

const FRAG_PARS = /* glsl */ `
uniform float kitNight;
uniform float kitWear;
uniform float kitDetail;
uniform float kitFadeNear;
uniform float kitFadeFar;
uniform vec3 kitSky;
varying vec3 vKitP;
varying vec4 vKitE;
flat varying vec4 vKitT;
flat varying vec4 vKitB;
flat varying vec4 vKitN;
flat varying vec4 vKitW;
vec3 kitEmissive = vec3( 0.0 );

float kHash( vec2 p ) {
	vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );
	p3 += dot( p3, p3.yzx + 33.33 );
	return fract( ( p3.x + p3.y ) * p3.z );
}
float kNoise( vec2 p ) {
	vec2 i = floor( p );
	vec2 f = fract( p );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( kHash( i ), kHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( kHash( i + vec2( 0.0, 1.0 ) ), kHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
// 1 when a feature of this size spans several pixels, 0 when it would alias.
float kFade( float size, float px ) {
	return smoothstep( 2.0, 5.0, size / max( px, 1e-6 ) );
}
// Anti-aliased lines of half-width hw at every multiple of period along x.
float kLine( float x, float period, float hw, float px ) {
	float d = abs( fract( x / period + 0.5 ) - 0.5 ) * period;
	return ( 1.0 - smoothstep( hw - px * 0.5, hw + px * 0.5, d ) ) * kFade( period, px );
}
// Round dot of radius r at q (q already relative to the dot's centre).
float kDot( vec2 q, float r, float px ) {
	return 1.0 - smoothstep( r - px * 0.5, r + px * 0.5, length( q ) );
}
float kLum( vec3 c ) { return dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); }

vec3 kitSurface( vec3 base ) {
	// Everything that needs screen derivatives first, before any class branch.
	vec3 t = vKitT.xyz;
	vec3 b = vKitB.xyz;
	float s = vKitW.y;
	vec2 uvm = vec2( dot( vKitP, t ), dot( vKitP, b ) ); // metres in the face's pattern frame
	vec2 fw = fwidth( uvm );
	float pxm = max( max( fw.x, fw.y ), 1e-5 ); // metres per pixel
	vec2 fe = fwidth( vKitE.xy );
	float pxe = max( max( fe.x, fe.y ), 1e-5 );
	vec3 vn = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) );
	float cls = vKitT.w;
	if ( cls < 0.5 ) return base;

	vec2 P = uvm / s; // pattern coordinates (scaled metres)
	float px = pxm / s;
	float U = P.x;
	float V = P.y;
	float seed = vKitN.w;
	float wear = clamp( vKitW.x * kitWear, 0.0, 1.0 );
	vec3 n = vKitN.xyz;
	float W = vKitE.z;
	float H = vKitE.w;
	bool hasFace = W > 0.0 && H > 0.0;
	float Ws = W / s;
	float Hs = H / s;
	float dist = length( vViewPosition );
	vec3 viewDir = normalize( vViewPosition );
	float facing = abs( dot( viewDir, vn ) );

	// distances to the four face edges (metres), and the nearest edge's along-coordinate
	float e0 = hasFace ? vKitE.y : 1e3;
	float e1 = hasFace ? W - vKitE.x : 1e3;
	float e2 = hasFace ? H - vKitE.y : 1e3;
	float e3 = hasFace ? vKitE.x : 1e3;
	float eMin = min( min( e0, e1 ), min( e2, e3 ) );
	float eAlong = ( eMin == e0 || eMin == e2 ) ? vKitE.x : vKitE.y;

	float d = 0.0; // luminance detail, art.md: within [-0.22, +0.18]
	float metal = 0.0; // 1 on metals: stronger, tighter bevels
	vec3 tint = base;
	float tintAmt = 0.0; // wear tints (paint chips, rust) mix toward 'tint'

	int c = int( cls + 0.5 );
	if ( c == 1 || c == 2 || c == 29 ) {
		// ---------------- timber, painted boards, fine wood ----------------
		bool painted = c == 2;
		float pw = 0.2;
		bool single = c == 29 || ( hasFace && min( Ws, Hs ) < ( painted ? 0.5 : pw * 1.6 ) );
		if ( vKitW.z > 0.5 && ! painted ) {
			// end grain: darker, soft rings
			float r = length( fract( P / 0.35 ) - 0.5 );
			d = -0.08 + 0.05 * sin( r * 60.0 + seed * 20.0 ) * kFade( 0.03, px );
		} else {
			float row = single ? 0.0 : floor( V / pw );
			float fv = fract( V / pw );
			float rh = kHash( vec2( row, seed * 97.0 ) );
			float L = 1.8 + rh * 1.6;
			float uo = U + rh * 7.3 + seed * 3.0;
			float seg = single ? 0.0 : floor( uo / L );
			float bh = kHash( vec2( row * 3.1 + seg, seed * 13.0 + 1.7 ) );
			float fadeP = kFade( pw, px );
			d += ( bh - 0.5 ) * ( painted ? 0.06 : 0.14 ) * ( single ? 1.0 : fadeP );
			// grain: streaks 2-4 cm apart along the board, wavy
			float gv = V / 0.03 + kNoise( vec2( U * 0.6, V * 2.0 ) + bh * 9.0 ) * 1.5;
			float g = kNoise( vec2( U * 0.9 + bh * 31.0, gv ) );
			d += ( g - 0.5 ) * ( painted ? 0.05 : 0.14 ) * kFade( 0.03, px );
#if KIT_Q == 2
			float knot = kDot( vec2( fract( uo / 1.37 + bh ) - 0.5, ( fv - 0.5 ) * pw / 1.37 ) * vec2( 1.0, 2.2 ), 0.025, px / 1.37 );
			d -= ( painted ? 0.03 : 0.10 ) * knot * step( 0.55, bh ) * kFade( 0.04, px );
#endif
			if ( ! single ) {
				d -= 0.20 * kLine( V, pw, 0.006, px );
				d -= 0.16 * kLine( uo, L, 0.005, px ) * fadeP;
				// lap shadow on painted clapboard walls: each board darker toward its bottom edge
				if ( painted && abs( n.y ) < 0.5 ) d += ( smoothstep( 0.0, 0.7, fv ) - 0.6 ) * 0.10 * fadeP;
				// nail pairs over studs every 0.6 m
				vec2 nq = vec2( ( fract( uo / 0.6 ) - 0.5 ) * 0.6, ( abs( fv - 0.5 ) - 0.25 ) * pw );
				d -= 0.14 * kDot( nq, 0.011, px ) * kFade( 0.05, px );
			}
		}
		if ( painted ) {
			// chipped paint: pale bare wood shows through, more near edges, more with wear
			float chipN = kNoise( P / 0.045 + seed * 17.0 );
			float edgeP = 1.0 - smoothstep( 0.0, 0.035 * s, eMin );
			float chip = smoothstep( 0.0, 0.06, chipN - ( 1.0 - wear * 0.08 - edgeP * wear * 0.8 ) );
			tint = vec3( 0.42, 0.36, 0.28 );
			tintAmt = 0.45 * chip * kFade( 0.05, px );
		}
	} else if ( c == 3 ) {
		// ---------------- brick: 7.5 cm courses, light mortar ----------------
		float ch = 0.075;
		float bl = 0.225;
		float row = floor( V / ch );
		float off = mod( row, 2.0 ) * 0.5;
		float bu = U / bl + off;
		float bi = floor( bu );
		float bh = kHash( vec2( row + seed * 7.0, bi ) );
		float fadeB = kFade( ch, px );
		d += ( ( bh - 0.5 ) * 0.16 - step( 0.9, bh ) * 0.06 ) * fadeB;
		d += ( fract( V / ch ) - 0.5 ) * 0.05 * fadeB;
		float mortar = max( kLine( V, ch, 0.008, px ), kLine( bu * bl, bl, 0.008, px ) * fadeB );
		d = mix( d, 0.12, mortar );
	} else if ( c == 4 ) {
		// ---------------- dressed stone: 0.3 m courses ----------------
		float ch = 0.3;
		float row = floor( V / ch );
		float rh = kHash( vec2( row, seed * 5.0 ) );
		float bl = 0.45 + rh * 0.35;
		float bu = U / bl + rh * 3.0;
		float bi = floor( bu );
		float bh = kHash( vec2( row * 1.7, bi + seed ) );
		d += ( bh - 0.5 ) * 0.14 * kFade( ch, px );
		float fv = fract( V / ch );
		d += smoothstep( 0.8, 0.97, fv ) * 0.06 * kFade( ch, px ); // chiselled top arris catches light
#if KIT_Q == 2
		d += ( kNoise( P / 0.05 ) - 0.5 ) * 0.06 * kFade( 0.05, px );
#endif
		float joint = max( kLine( V, ch, 0.008, px ), kLine( bu * bl, bl, 0.008, px ) );
		d = mix( d, -0.18, joint );
	} else if ( c == 5 ) {
		// ---------------- rubble / fieldstone ----------------
		vec2 q = P / 0.32;
#if KIT_Q == 2
		vec2 ip = floor( q );
		vec2 fp = fract( q );
		float f1 = 8.0;
		float f2 = 8.0;
		vec2 cell = vec2( 0.0 );
		vec2 rel = vec2( 0.0 );
		for ( int j = -1; j <= 1; j ++ ) {
			for ( int i = -1; i <= 1; i ++ ) {
				vec2 g = vec2( float( i ), float( j ) );
				vec2 o = vec2( kHash( ip + g + seed ), kHash( ip + g + 19.19 + seed ) ) * 0.8 + 0.1;
				vec2 r = g + o - fp;
				float dd = dot( r, r );
				if ( dd < f1 ) { f2 = f1; f1 = dd; cell = ip + g; rel = r; }
				else if ( dd < f2 ) { f2 = dd; }
			}
		}
		float edge = sqrt( f2 ) - sqrt( f1 );
		float sh = kHash( cell * 1.31 );
		d += ( sh - 0.5 ) * 0.2 * kFade( 0.32, px );
		d += -rel.y * 0.08 * kFade( 0.32, px ); // each stone lit from above
		d = mix( d, -0.2, ( 1.0 - smoothstep( 0.04, 0.04 + px / 0.32 * 1.5 + 0.03, edge ) ) * kFade( 0.32, px ) );
#else
		float row = floor( V / 0.25 );
		float bu = U / ( 0.3 + 0.2 * kHash( vec2( row, 3.0 ) ) ) + kHash( vec2( row, seed ) ) * 3.0;
		d += ( kHash( vec2( row, floor( bu ) ) ) - 0.5 ) * 0.2 * kFade( 0.25, px );
		d = mix( d, -0.2, max( kLine( V, 0.25, 0.012, px ), kLine( fract( bu ), 1.0, 0.04, px / 0.4 ) ) );
#endif
	} else if ( c == 6 || c == 7 ) {
		// ---------------- adobe, plaster: soft blotches; adobe bricks ghost through with wear ----------------
		float blot = kNoise( P / 1.3 + seed * 11.0 );
		d += ( blot - 0.5 ) * 0.14;
#if KIT_Q == 2
		d += ( kNoise( P / 0.12 ) - 0.5 ) * 0.05 * kFade( 0.12, px );
#endif
		if ( c == 6 ) {
			float row = floor( V / 0.15 );
			float bu = U / 0.42 + mod( row, 2.0 ) * 0.5;
			float ghost = max( kLine( V, 0.15, 0.01, px ), kLine( bu * 0.42, 0.42, 0.01, px ) );
			float worn = smoothstep( 0.45, 0.75, kNoise( P / 0.8 + 3.0 ) * ( 0.5 + wear ) );
			d -= ghost * ( 0.04 + 0.12 * worn );
		}
		// a few hairline cracks
		float cr = abs( kNoise( P / 0.35 + seed ) - 0.5 );
		d -= 0.07 * ( 1.0 - smoothstep( 0.0, 0.01 + px * 0.6, cr ) ) * smoothstep( 0.72, 0.8, kNoise( P / 1.7 + 7.0 ) ) * ( 0.4 + wear ) * kFade( 0.1, px );
	} else if ( c == 8 || c == 9 ) {
		// ---------------- shingle, slate: staggered rows, dark row shadows ----------------
		bool slate = c == 9;
		float rh = slate ? 0.14 : 0.16;
		float sw = slate ? 0.28 : 0.2;
		float row = floor( V / rh );
		float fv = fract( V / rh );
		float off = slate ? mod( row, 2.0 ) * 0.5 : kHash( vec2( row, seed ) );
		float su = U / sw + off;
		float si = floor( su );
		// jittered joint positions so shingles have different widths
		float jA = slate ? 0.0 : ( kHash( vec2( row, si ) ) - 0.5 ) * 0.6;
		float jB = slate ? 0.0 : ( kHash( vec2( row, si + 1.0 ) ) - 0.5 ) * 0.6;
		float fu = su - si;
		if ( fu < jA ) si -= 1.0;
		else if ( fu > 1.0 + jB ) si += 1.0;
		float jd = min( abs( fu - jA ), abs( fu - 1.0 - jB ) ) * sw;
		float sh = kHash( vec2( row * 2.3 + seed, si ) );
		float fadeR = kFade( rh, px );
		d += ( sh - 0.5 ) * ( slate ? 0.14 : 0.18 ) * fadeR;
		d -= ( slate ? 0.16 : 0.22 ) * smoothstep( 0.5, 1.0, fv ) * fadeR; // shadow under the next row's butt
		d += 0.06 * ( 1.0 - smoothstep( 0.0, 0.12, fv ) ) * fadeR; // butt edge catches light
		d -= 0.16 * ( 1.0 - smoothstep( 0.006 - px * 0.5, 0.006 + px * 0.5, jd ) ) * kFade( sw, px ) * step( fv, 0.97 );
#if KIT_Q == 2
		if ( ! slate ) d += ( kNoise( vec2( U / 0.6, V / 0.02 ) + sh * 7.0 ) - 0.5 ) * 0.08 * kFade( 0.02, px );
#endif
	} else if ( c == 10 ) {
		// ---------------- corrugated tin: ribs along the fall, sheets, rust with wear ----------------
		float rib = sin( U / 0.076 * 6.2832 );
		d += rib * 0.08 * kFade( 0.076, px );
		d -= 0.14 * kLine( U, 0.8, 0.008, px );
		d -= 0.12 * kLine( V, 2.4, 0.01, px );
		float fv = fract( V / 2.4 );
		float streak = kNoise( vec2( U / 0.05, V / 0.9 ) );
		float rust = smoothstep( 0.5, 0.75, streak * ( 0.4 + 0.6 * fv ) + kNoise( P / 0.7 ) * 0.4 - ( 1.0 - wear ) * 0.6 );
		tint = vec3( 0.30, 0.11, 0.04 );
		tintAmt = 0.6 * rust * wear;
	} else if ( c == 11 || c == 21 ) {
		// ---------------- thatch (strands down the fall), hay (crossed strands) ----------------
		if ( c == 11 ) {
			float cv = V + ( kNoise( vec2( U / 0.12, 3.0 ) ) - 0.5 ) * 0.08; // ragged course edge
			d += ( kNoise( vec2( U / 0.04, V / 0.6 ) ) - 0.5 ) * 0.16 * kFade( 0.04, px );
			d += ( kNoise( vec2( U / 0.15, V / 1.5 ) + seed ) - 0.5 ) * 0.10; // bundles
			d -= 0.16 * smoothstep( 0.55, 1.0, fract( cv / 0.3 ) ) * kFade( 0.3, px );
		} else {
			vec2 cell = floor( P / 0.12 );
			float a = ( kHash( cell + seed ) - 0.5 ) * 1.2;
			vec2 r = mat2( cos( a ), -sin( a ), sin( a ), cos( a ) ) * P;
			d += ( kNoise( vec2( r.x / 0.15, r.y / 0.02 ) ) - 0.5 ) * 0.18 * kFade( 0.02, px );
			d += ( kNoise( P / 0.3 ) - 0.5 ) * 0.08;
		}
	} else if ( c == 12 ) {
		// ---------------- glass: sky reflection toward grazing angles, one diagonal glint ----------------
		float fres = pow( 1.0 - facing, 2.0 );
		tint = kitSky;
		tintAmt = 0.25 + 0.4 * fres;
		if ( hasFace ) {
			float x = vKitE.x / W * 0.6 + vKitE.y / H * 0.8;
			float band = smoothstep( 0.55, 0.6, x ) - smoothstep( 0.7, 0.76, x );
			band += 0.6 * ( smoothstep( 0.82, 0.85, x ) - smoothstep( 0.88, 0.91, x ) );
			d += 0.18 * band * kFade( 0.05, pxm );
			d += ( vKitE.y / H - 0.5 ) * 0.12;
		}
	} else if ( c == 26 ) {
		// ---------------- glow: lit windows and lamps; emissive at night only ----------------
		float warm = hasFace ? 1.0 - 0.5 * length( vec2( vKitE.x / W - 0.5, vKitE.y / H - 0.35 ) ) : 1.0;
		d += ( warm - 0.8 ) * 0.2;
		kitEmissive = base * kitNight * ( 0.6 + 0.6 * warm );
	} else if ( c == 13 || c == 27 ) {
		// ---------------- iron (hammered), painted metal (smooth): panel seams, rivets, rust ----------------
		metal = 1.0;
		bool pm = c == 27;
		d += ( kNoise( P / 0.18 + seed * 5.0 ) - 0.5 ) * ( pm ? 0.05 : 0.12 ) * kFade( 0.18, px );
#if KIT_Q == 2
		if ( ! pm ) d += ( kNoise( P / 0.045 ) - 0.5 ) * 0.06 * kFade( 0.045, px );
		// rivets, 5 cm apart, 3.5 cm in from the face edges, on faces big enough to be plates
		if ( hasFace && min( W, H ) > 0.22 && s > 0.6 ) {
			vec2 rq = vec2( ( fract( eAlong / 0.05 ) - 0.5 ) * 0.05, eMin - 0.035 );
			float rv = kDot( rq, 0.009, pxm ) * kFade( 0.05, pxm );
			d += 0.14 * rv;
		}
#endif
		if ( hasFace && max( W, H ) > 1.2 ) d -= 0.12 * kLine( U, 0.9, 0.007, px );
		float streak = kNoise( vec2( U / 0.06, V / 0.8 ) + seed * 3.0 );
		float rust = smoothstep( 0.55, 0.8, streak * 0.7 + kNoise( P / 0.5 ) * 0.5 - ( 1.0 - wear ) * 0.55 );
		if ( pm ) {
			float edgeP = 1.0 - smoothstep( 0.0, 0.05 * s, eMin );
			float chip = smoothstep( 0.0, 0.1, kNoise( P / 0.07 + seed * 9.0 ) - ( 1.0 - edgeP * wear * 0.8 - wear * 0.3 ) );
			tint = vec3( 0.04, 0.04, 0.045 );
			tintAmt = 0.7 * chip * kFade( 0.04, px );
		} else {
			tint = vec3( 0.30, 0.11, 0.04 );
			tintAmt = 0.55 * rust * wear;
		}
	} else if ( c == 14 ) {
		// ---------------- brass, gold, copper, nickel: polished, soft sky reflection, tarnish ----------------
		metal = 1.0;
		vec3 r = reflect( -viewDir, vn );
		d += r.y * 0.10 + pow( 1.0 - facing, 3.0 ) * 0.08;
		d -= smoothstep( 0.55, 0.8, kNoise( P / 0.08 + seed * 4.0 ) ) * 0.12 * wear;
	} else if ( c == 15 ) {
		// ---------------- gun metal: brushed along the part, bluing sheen, bright worn edges ----------------
		metal = 1.0;
		d += ( kNoise( vec2( U / 0.5, V / 0.012 ) + seed * 7.0 ) - 0.5 ) * 0.10 * kFade( 0.012, px );
		d += pow( 1.0 - facing, 2.0 ) * 0.10;
		float edgeW = 1.0 - smoothstep( 0.0, 0.006 * s + pxm, eMin );
		tint = vec3( 0.36, 0.38, 0.42 );
		tintAmt = 0.55 * edgeW * ( 0.4 + wear ) * kFade( 0.01, pxm );
	} else if ( c == 16 || c == 17 || c == 28 ) {
		// ---------------- cloth (fine weave, folds), canvas (coarse weave, seams, stains), felt ----------------
		float wv = c == 17 ? 0.02 : 0.012;
		if ( c != 28 ) {
			float weave = sin( U / wv * 3.1416 ) * sin( V / wv * 3.1416 );
			d += weave * 0.06 * kFade( wv, px );
		}
		d += ( kNoise( vec2( U / 0.3, V / 1.1 ) + seed * 3.0 ) - 0.5 ) * 0.10; // folds and mottle
#if KIT_Q == 2
		d += ( kNoise( P / 0.05 ) - 0.5 ) * ( c == 28 ? 0.06 : 0.03 ) * kFade( 0.05, px );
#endif
		if ( c == 17 ) {
			d -= 0.12 * max( kLine( U + 0.012, 0.9, 0.004, px ), kLine( U - 0.012, 0.9, 0.004, px ) );
			d -= 0.12 * wear * smoothstep( 0.6, 0.8, kNoise( P / 0.45 + seed * 11.0 ) );
		}
	} else if ( c == 18 ) {
		// ---------------- leather: creases, stitching near edges, burnished edges ----------------
		float cr = abs( kNoise( P / 0.06 + seed * 6.0 ) - 0.5 );
		d -= 0.10 * ( 1.0 - smoothstep( 0.0, 0.06, cr ) ) * kFade( 0.04, px );
		d += ( kNoise( P / 0.25 ) - 0.5 ) * 0.08;
		if ( hasFace && min( W, H ) > 0.06 ) {
			float st = kDot( vec2( ( fract( eAlong / ( 0.02 * s ) ) - 0.5 ) * 2.0, ( eMin - 0.012 * s ) / ( 0.0035 * s ) ), 0.9, pxm / ( 0.0035 * s ) );
			d += 0.14 * st * kFade( 0.02 * s, pxm );
		}
		d -= 0.10 * ( 1.0 - smoothstep( 0.0, 0.01 * s + pxm, eMin ) );
	} else if ( c == 19 ) {
		// ---------------- rope: twisted strands ----------------
		float x = fract( ( U + V * 1.2 ) / 0.035 );
		d += ( abs( x - 0.5 ) * 2.0 - 0.5 ) * -0.22 * kFade( 0.035, px );
	} else if ( c == 20 ) {
		// ---------------- paper: faint fibre, foxed edges with wear ----------------
		d += ( kNoise( P / 0.04 ) - 0.5 ) * 0.04 * kFade( 0.04, px );
		d -= 0.14 * wear * ( 1.0 - smoothstep( 0.0, 0.04 * s, eMin ) ) * kNoise( P / 0.03 + 5.0 );
	} else if ( c == 22 ) {
		// ---------------- coal: lumps and glints ----------------
		d += ( kNoise( P / 0.06 + seed ) - 0.5 ) * 0.26 * kFade( 0.06, px );
		d += 0.18 * step( 0.965, kHash( floor( P / 0.025 ) ) ) * kFade( 0.025, px );
	} else if ( c == 24 ) {
		// ---------------- hair: strands ----------------
		d += ( kNoise( vec2( U / 0.006, V / 0.08 ) ) - 0.5 ) * 0.16 * kFade( 0.006, px );
	} else if ( c == 23 || c == 25 ) {
		// ---------------- skin, sign paint: nearly flat, a whisper of brush ----------------
		d += ( kNoise( P / 0.4 + seed * 3.0 ) - 0.5 ) * 0.04;
	}

	// ---------------- shape cues shared by every class ----------------
	int flags = int( vKitB.w + 0.5 );
	if ( hasFace && flags != 0 ) {
		float es[ 4 ];
		es[ 0 ] = e0; es[ 1 ] = e1; es[ 2 ] = e2; es[ 3 ] = e3;
		float bw = mix( 0.022, 0.008, metal ) * s;
		float aw = min( 0.3 * s, 0.35 * min( W, H ) );
		float bev = 0.0;
		float occ = 0.0;
		for ( int i = 0; i < 4; i ++ ) {
			if ( ( ( flags >> i ) & 1 ) != 0 ) bev = max( bev, 1.0 - smoothstep( bw * 0.4, bw, es[ i ] ) );
			if ( ( ( flags >> ( i + 4 ) ) & 1 ) != 0 ) occ = max( occ, 1.0 - smoothstep( 0.0, aw, es[ i ] ) );
		}
		d += bev * mix( 0.10, 0.16, metal ) * smoothstep( 0.4, 1.2, bw / pxe );
		d -= occ * occ * 0.16;
	}

	// distance: patterns are noticed at 3 m and forgotten at 30 m (art.md)
	d *= kitDetail * mix( 1.0, 0.35, smoothstep( kitFadeNear, kitFadeFar, dist ) );
	d = clamp( d, -0.22, 0.18 );

	vec3 col = base * ( 1.0 + d );
	col = mix( col, tint, clamp( tintAmt, 0.0, 1.0 ) );

	// ageing: sun-fade on top faces, grime toward the ground
	float up = clamp( n.y, 0.0, 1.0 );
	float fade = wear * up * 0.6;
	col = mix( col, vec3( kLum( col ) ), 0.06 * fade ) * ( 1.0 + 0.05 * fade );
	if ( vKitW.w > 0.5 ) {
		float gh = 0.7 * s;
		float grime = ( 1.0 - smoothstep( 0.0, gh, vKitP.y ) ) * ( 0.65 + 0.35 * kNoise( vec2( U / 0.25, V / 0.08 ) ) );
		col *= 1.0 - wear * 0.22 * grime * ( 1.0 - up );
	}
	return col;
}
`;
