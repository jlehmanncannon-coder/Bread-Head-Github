/**
 * Material for the merged mid and far dressing meshes: the plain vertex-coloured Lambert look, plus a
 * vertex-shader test against the per-tile state texture so a tile's vertices only draw at the level
 * that tile currently shows. Lights, fog and the atmosphere's patched chunks are untouched.
 */
import * as THREE from 'three';
import { TILES_X } from '../plan/types';

export function makeLodMaterial(state: THREE.DataTexture, show: number, far: boolean): THREE.Material {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  if (far) {
    // the far ribbon lies on coarse terrain LODs: win the depth test against them
    mat.polygonOffset = true;
    mat.polygonOffsetFactor = -2;
    mat.polygonOffsetUnits = -4;
  }
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.dState = { value: state };
    shader.uniforms.dShow = { value: show };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute float dtag;\nuniform sampler2D dState;\nuniform float dShow;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
	{
		float ti = floor( dtag + 0.5 );
		ivec2 tc = ivec2( int( mod( ti, ${TILES_X}.0 ) ), int( floor( ti / ${TILES_X}.0 ) ) );
		float st = floor( texelFetch( dState, tc, 0 ).r * 255.0 + 0.5 );
		if ( abs( st - dShow ) > 0.5 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
	}`);
  };
  mat.customProgramCacheKey = () => `dressing-lod-${show}`;
  mat.name = `dressing_lod${show}`;
  return mat;
}
