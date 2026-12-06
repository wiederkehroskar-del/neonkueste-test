import * as T from './3d/three.module.js';

const smoothBoxCache=new Map();
export const detailGeometry=new Set();
export const detailTextures=new Set();

function signedPower(n,power){
  return Math.sign(n)*Math.pow(Math.abs(n),power);
}
function cubic(a,b,c,d,t){
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)-a+d)));
}

// Sections contain the longitudinal position, the two half-widths, and the offset
// on the second axis. Each ring shares vertices with the next for smooth shading.
export function loft(sections,{axis='z',segments=22,subdivisions=3,exponent=.78,shade=null}={}){
  const positions=[],uvs=[],colors=[],indices=[];
  let row=0;
  for(let i=0;i<sections.length-1;i++){
    const previous=sections[Math.max(i-1,0)],current=sections[i],next=sections[i+1],after=sections[Math.min(sections.length-1,i+2)];
    const last=i===sections.length-2;
    for(let k=0;k<subdivisions+Number(last);k++){
      const f=k/subdivisions;
      const along=current[0]+(next[0]-current[0])*f;
      const rx=Math.max(.001,cubic(previous[1],current[1],next[1],after[1],f));
      const ry=Math.max(.001,cubic(previous[2],current[2],next[2],after[2],f));
      const offset=cubic(previous[3]||0,current[3]||0,next[3]||0,after[3]||0,f);
      for(let n=0;n<segments;n++){
        const angle=2*Math.PI*n/segments;
        const a=signedPower(Math.cos(angle),exponent)*rx,b=offset+signedPower(Math.sin(angle),exponent)*ry;
        positions.push(...(axis==='y'?[a,along,b]:[a,b,along]));
        uvs.push(n/segments,along);
        if(shade){const [r,g,b]=shade(angle,along);colors.push(r,g,b);}
        if(row>0){
          const x=row*segments+n;
          const nextX=row*segments+(n+1)%segments;
          const lastX=x-segments;
          const lastNext=nextX-segments;
          const face=[lastX,lastNext,nextX,lastX,nextX,x];
          indices.push(...(axis==='y'?face.reverse():face));
        }
      }
      row++;
    }
  }
  for(let i=1;i<segments-1;i++){
    const base=(row-1)*segments;
    if(axis==='y')indices.push(0,i,i+1,base,base+i+1,base+i);
    else indices.push(0,i+1,i,base,base+i,base+i+1);
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  if(shade)mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}

export function smoothBox(width,height,depth,corner=.04){
  const key=[width,height,depth,corner].join(':');
  if(smoothBoxCache.has(key))return smoothBoxCache.get(key);
  const r=Math.min(width*.24,height*.24,corner);
  const bevel=Math.min(r,depth*.22);
  const x=width/2,y=height/2;
  const s=new T.Shape();
  s.moveTo(-x+r,-y);
  s.lineTo(x-r,-y);
  s.quadraticCurveTo(x,-y,x,-y+r);
  s.lineTo(x,y-r);
  s.quadraticCurveTo(x,y,x-r,y);
  s.lineTo(-x+r,y);
  s.quadraticCurveTo(-x,y,-x,y-r);
  s.lineTo(-x,-y+r);
  s.quadraticCurveTo(-x,-y,-x+r,-y);
  const geo=new T.ExtrudeGeometry(s,{depth:depth-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:3,steps:1});
  geo.translate(0,0,-depth/2+bevel);
  smoothBoxCache.set(key,geo);
  detailGeometry.add(geo);
  return geo;
}

export function softStamp(color,stops){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const context=canvas.getContext('2d');
  const glow=context.createRadialGradient(64,64,2,64,64,64);
  for(const [distance,opacity] of stops)glow.addColorStop(distance,`rgba(${color},${opacity})`);
  context.fillStyle=glow;
  context.fillRect(0,0,128,128);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  detailTextures.add(tex);
  return tex;
}

export function foamTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=64;canvas.height=256;
  const ctx=canvas.getContext('2d');
  let random=2295;
  for(let i=0;i<1450;i++){
    random=(Math.imul(random,1664525)+1013904223)>>>0;
    const x=(random&255)/255*64;
    const y=((random>>>9)&255);
    const strength=Math.max(0,1-Math.abs(x-32)/31)*Math.sin(Math.PI*y/256);
    if(strength<.05)continue;
    ctx.fillStyle=`rgba(236,250,243,${strength*(.09+((random>>>22)&15)/33)})`;
    ctx.fillRect(x,y,1+(random&3),2+(random>>>25)%7);
  }
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  detailTextures.add(tex);
  return tex;
}
