import * as THREE from 'three';

import type { AnatomyUniforms, LoadedModel } from './types';

/**
 * Verbatim vertex shader from `source/app.js:32`.
 * Looks up per-structure color (`tC`), visibility/highlight flags (`tS`), and
 * PCA muscle fiber axis (`tA`) using the global vertex structure id (`sid`).
 */
export const ANATOMY_VERTEX_SHADER = /* glsl */ `attribute float sid,ao;uniform sampler2D tC,tS,tA;uniform float uN;varying vec3 vN,vP,vV;varying float vA;varying vec4 vC,vS,vX;void main(){float u=(sid+.5)/uN;vC=texture2D(tC,vec2(u,.5));vS=texture2D(tS,vec2(u,.5));vX=texture2D(tA,vec2(u,.5));vP=position;vA=ao;vec4 m=modelViewMatrix*vec4(position,1.);vV=m.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*m;}`;

/**
 * Verbatim fragment shader from `source/app.js:33-43`.
 *
 * Implements:
 * - Organic animated x-ray lens wobble: `sin(a*3+uT*1.3)` and `sin(a*5-uT*1.9)`
 * - Skin cut-edge rim (`vec3(.93,.92,.905)` -> `vec3(.80,.36,.31)`) & interior back faces
 * - Procedural 3D value-noise muscle fiber striations stretched along PCA axis `vX`
 * - Inner cutaway aperture in pain mode exposing deeper organs/bones
 * - Mode-specific highlight tint & pulse (`sin(uT*3.6)`)
 * - Hemisphere ambient + warm key + cool rim + Blinn-Phong + Fresnel
 * - Reinhard tone compression (`o/(1.+0.16*o)`) & manual gamma (`LinearSRGBColorSpace`)
 *
 * Note: `pow(max(ao, 1e-4), ...)` guards against undefined `pow(0.0, y)` on strict
 * WebGL2 drivers (Metal/ANGLE/SwiftShader) with zero visual difference.
 */
export const ANATOMY_FRAGMENT_SHADER = /* glsl */ `precision highp float;uniform vec4 uL;uniform vec2 uX;uniform float uF,uK,uT,uMid,uM,uW;varying vec3 vN,vP,vV;varying float vA;varying vec4 vC,vS,vX;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec2 q=gl_FragCoord.xy-uL.xy;float a=atan(q.y,q.x),R=uL.z*(1.+.045*sin(a*3.+uT*1.3)+.03*sin(a*5.-uT*1.9)),d=length(q),near=step(-uMid,vV.z);bool ff=gl_FrontFacing;if(vP.x<uX.x||vP.x>uX.y){if(uK>.5)discard;d=1e5;}if(vS.g>.5)discard;float hw=max(uF,uW);vec3 N=normalize(vN);if(!ff)N=-N;vec3 V=normalize(-vV),c=vC.rgb;float hi=vS.r,ao=vA,sp=.12,e=0.;
if(uK<.5){if(d<R&&(near>.5||uM>.5))discard;float w=uL.w*1.5;e=smoothstep(w*3.,0.,d-R)*near;c=mix(vec3(.93,.92,.905),vec3(.80,.36,.31),smoothstep(w*1.6,w*.6,d-R)*near);if(!ff)c=mix(vec3(.62,.61,.60),vec3(.50,.17,.15)*(.55+.45*ao),step(d,R*1.25));ao=mix(.42,1.,ao);sp=.22;}
else if(uK<1.5){float r=R*mix(.60,.80,uF);if(d>R+3.*uL.w)discard;if(uM>1.5||(uM<.5&&d<r&&near>.5&&hi<.5))discard;vec3 x=normalize(vX.xyz);float t=dot(vP,x);float f=mix(ns((vP-x*t)*1500.+x*t*45.),.5,step(.8,c.g)),f2=ns((vP-x*t)*520.+x*t*18.);c*=.80+.30*f+.16*f2;c=mix(c,vec3(.90,.83,.74)*(.85+.2*f),vC.a);ao=mix(.34,1.,pow(max(ao,1e-4),.62));float s=smoothstep(R*.72,R,d)*step(uM,.5);c*=1.-.42*s*(1.-hi);sp=.30;if(!ff&&hi<.5)c*=.5;}
else{if(d>R+3.*uL.w)discard;ao=mix(.30,1.,pow(max(ao,1e-4),.55));float s=smoothstep(R*.45,R*.80,d)*step(uM,.5);c*=1.-.35*s*(1.-hi);sp=uK>2.5?.35:.24;}
c=mix(c,mix(vec3(dot(c,vec3(.33))),c,.72)*.94+.05,uF*(1.-hi)*step(.5,uK));
c=mix(c,uK>2.5?vec3(1.,.80,.10):uK<1.5?c*1.05+vec3(.24,.0,-.02):mix(c,vec3(.98,.20,.11),.5),hw*hi);
c=pow(c,vec3(2.2));vec3 L1=normalize(vec3(-.55,.75,.62)),L2=normalize(vec3(.9,.15,-.10)),HH=normalize(L1+V);float k=max(dot(N,L1),0.),k2=max(dot(N,L2),0.),fr=pow(1.-max(dot(N,V),0.),3.);
vec3 o=c*(mix(vec3(.17,.19,.23),vec3(.44,.48,.54),N.y*.5+.5)*ao+vec3(1.,.95,.88)*k*.86*mix(.55,1.,ao)+vec3(.42,.55,.72)*k2*.55);o+=sp*pow(max(dot(N,HH),0.),42.)*ao+fr*.20*ao*vec3(.75,.88,1.);o+=c*hw*hi*(uK<1.5?.16+.10*sin(uT*3.6):.30+.12*sin(uT*3.6));if(uK>.5&&hi<.5)o*=mix(1.,.92,uF);
o=o/(1.+.16*o);gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(1./2.2)),1.);}`;

export function createAnatomyUniforms(model: LoadedModel): AnatomyUniforms {
  return {
    uL: { value: new THREE.Vector4(0, 0, 1, 1) },
    uX: { value: new THREE.Vector2(-9, 9) },
    uF: { value: 0 },
    uT: { value: 0 },
    uMid: { value: 5 },
    uM: { value: 0 },
    uW: { value: 0 },
    uN: { value: model.totalStructures },
    tC: { value: model.textures.colorTexture },
    tS: { value: model.textures.stateTexture },
    tA: { value: model.textures.axisTexture },
  };
}

export function createLayerMaterial(
  sharedUniforms: AnatomyUniforms,
  layerIndex: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...sharedUniforms,
      uK: { value: layerIndex },
    },
    vertexShader: ANATOMY_VERTEX_SHADER,
    fragmentShader: ANATOMY_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
  });
}
