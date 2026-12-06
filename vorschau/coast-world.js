import * as T from './assets/3d/three.module.js';
import { RGBELoader } from './assets/3d/RGBELoader.js';
import { mergeGeometries } from './assets/3d/BufferGeometryUtils.js';
import { loft,smoothBox,softStamp,foamTexture,detailGeometry,detailTextures } from './assets/neon-detail.js';
import { addStreetModel,streetGeometry,streetMaterials,streetTextures } from './assets/neon-street.js';

export const places = {
  coast: { name:'Palmenbucht', detail:'Küstenstadt', area:'Ocean Avenue', spawn:{x:-4,z:29}, sign:'PALMENBUCHT' },
  harbor: { name:'Korallenhafen', detail:'Fischerdorf', area:'Hafenpromenade', spawn:{x:0,z:32}, sign:'KORALLENHAFEN' },
  sierra: { name:'Sierra Verde', detail:'Dorf am Meer', area:'Marktplatz', spawn:{x:0,z:32}, sign:'SIERRA VERDE' },
};
export const cars = [
  {id:'sun',name:'Sunline', x:-5.6,z:15,a:0,color:0xf0a24f},
  {id:'coral',name:'Coral GT', x:5.7,z:-44,a:Math.PI,color:0xc44c53},
  {id:'mariner',name:'Mariner', x:-35.7,z:12,a:0,color:0x51938d},
  {id:'silver',name:'Silverback', x:53.4,z:32,a:0,color:0xb4c3cb,van:true},
];
export const garage={type:'garage',x:12.8,z:15,label:'Garage',icon:'garage'};
function business(id,label,kind,pay,x,z,w,d,h,color,face=x>0?'w':'e'){
  const direction=face==='w'||face==='n'?-1:1,ns=face==='n'||face==='s';
  return {id,label,kind,pay,type:'shop',icon:kind==='bank'?'bank':kind==='lotto'?'ticket':'shop',
    x:ns?x:x+direction*(w/2+.78),z:ns?z+direction*(d/2+.78):z,angle:ns?(direction>0?Math.PI:0):direction*Math.PI/2,
    building:{x,z,w,d,h,color,store:label.toUpperCase(),front:face,entrance:true,feature:kind,seed:Math.abs(z)+47}};
}
export const shops=[
  {id:'market',type:'shop',x:-10.75,z:-5.2,angle:Math.PI/2,label:'24/7 Market',icon:'shop',pay:180},
  {id:'pier',type:'shop',x:62.15,z:-17.2,angle:-Math.PI/2,label:'Pier-Kiosk',icon:'shop',pay:250},
  {id:'diner',type:'shop',x:-12.65,z:-36,angle:Math.PI/2,label:'Sunset Diner',icon:'shop',pay:225},
  {id:'villa',type:'shop',x:-10.25,z:108.4,angle:Math.PI/2,label:'Villa Azul',icon:'house',pay:280},
  business('meridian-bank','Meridian Bank','bank',32000,-19,-79,15,17,16,0xaab7b0),
  business('harbor-bank','Küstenbank','bank',16000,19,61,15,15,11,0xd3bca5),
  business('palm-lotto','Palmen Lotto','lotto',290,-19,32,13,14,7.5,0xd4b78a),
  business('marina-lotto','Marina Lotto','lotto',410,67.4,62.5,6,9.1,5.1,0xc2b1b0),
  business('sola','Sola Juwelier','jewelry',2250,19,-36,14,14.5,11,0xada2ae),
  business('vinyl','Küstenklang','music',525,19,-79,14,13,8.8,0xa7b8ad),
  business('pixel','Pixel Elektronik','electronics',1175,-19,61,15,13,9.5,0x9fadc0),
  business('surf','Swell Surfshop','surf',740,19,95,14,14,7.4,0xd2b49a),
  business('perla','Perla Juwelen','jewelry',2600,-131,-36.5,14,13,9,0xe9d6c3,'w'),
  business('hallenklang','Hallenklang Records','music',700,-131,-136,16,14,8,0xc3a58f,'w'),
  business('neonwerk','Neonwerk Elektronik','electronics',1400,-171,-139,16,14,9,0xa9b7c9,'e'),
  business('banco-sol','Banco Sol','bank',24000,-19.5,172,15,12,10,0xf1d3a6),
  business('sol-lotto','Sol Lotto','lotto',350,18,172,10,10,6,0xf4d35e),
  business('sandbank','Sandbank Surf','surf',820,50,166,8,7,4.5,0x7fc8c0),
  business('galerie','Galerie Nord','gallery',1800,-131,-158,20,18,15,0xc9a58c,'w'),
  business('montana','Villa Montaña','art',1200,-170,131,16,14,24,0xf6efe3,'e'),
  business('cafe-luna','Café Luna','cafe',380,-119.5,172,11.5,11,12,0xf2a65a,'s'),
  business('farmacia','Farmacia Sol','pharmacy',520,-64.5,172,11.5,11,15,0x9bc1e5,'s'),
  business('panaderia','Panadería Rosa','bakery',310,-94.5,207,11.5,11,11,0xe58f9e,'n'),
  business('barberia','Barbería Neón','barber',290,-69.5,207,11.5,11,17,0xb8e0a6,'n'),
];
export const hotel={id:'mare',type:'hotel',x:-11.05,z:16,angle:Math.PI/2,label:'Hotel Maré',icon:'house'};
export const gate={type:'travel',x:0,z:82,label:'Küstenstrasse',icon:'signpost'};
export const helipad={id:'rescue-heli',type:'heli',x:62.6,z:10.4,label:'Rettungsheli',icon:'heli'};
export const militaryPad={id:'military-heli',type:'heli',x:-70,z:-149.4,label:'Raven Militärheli',icon:'heli',military:true};
export const militaryBase={id:'military-base',type:'landmark',x:-109,z:-185,label:'Fort Meridian',icon:'shield'};
export const baseBounds={x:-120,z:-225,w:70,d:88};
export const baseRunway={x:-120,z:-229,w:23,d:67};
export const baseHelipads=[
  {id:'mantis',type:'heli',x:-101,z:-209,label:'Mantis XH-4',icon:'heli',military:true,variant:'mantis',capacity:220},
  {id:'titan',type:'heli',x:-140,z:-239,label:'Titan S-12',icon:'heli',military:true,variant:'titan',capacity:280},
];
export const atMilitaryBase=(x,z)=>covers(baseBounds,x,z,-1.1)&&z<-188;
export const roads={xs:[-39,0,55.5], zs:[-53,-20,43,78]};
export const airport={id:'airport',type:'landmark',x:-39,z:-119,label:'Flughafen Palmenbucht',icon:'plane'};
export const airfieldBounds={x:-44,z:-172,w:130,d:146};
export const runway={x:-49,z:-184,w:25,d:112};
export const aircraftSpawns=[
  {id:'swift',name:'Petrel Sportflugzeug',x:-44.5,z:-139.5,color:0xe8ae57,kind:'sport',liftSpeed:14.5,cruise:25,topSpeed:33},
  {id:'f118',name:'F-118',x:-54,z:-151.5,color:0x596775,kind:'jet',liftSpeed:20,cruise:39,topSpeed:54},
  {id:'spectre',name:'Spectre X-9',x:-118,z:-214,color:0x34383f,kind:'jet',variant:'spectre',base:true,liftSpeed:19,cruise:49,topSpeed:72,rockets:26,bombs:8},
  {id:'vortex',name:'Vortex R-7',x:-126,z:-239,color:0x637b83,kind:'jet',variant:'vortex',base:true,liftSpeed:21,cruise:47,topSpeed:67,rockets:34,bombs:6},
];
export const prisonSpawn={x:0,z:18.65,angle:0};
export const cellLock={id:'cell-lock',type:'cellLock',x:0,z:16.25,label:'Lichtschloss',icon:'lock'};
export const prisonExits=[
  {id:'workshop',type:'prisonExit',x:-8.75,z:-19.05,label:'Ausgang zur Flughafenstrasse',icon:'plane',arrival:{x:-68,z:-123,angle:1.25}},
  {id:'watch',type:'prisonExit',x:8.75,z:-19.05,label:'Ausgang zum Westend',icon:'door',arrival:{x:-37.3,z:-39.5,angle:0}},
];
export const harborSites=[
  {id:'marina',type:'landmark',x:66.5,z:55,label:'Yachthafen',icon:'anchor',description:'Jetskis und Sportboote'},
  {id:'police-harbor',type:'landmark',x:67.2,z:103,label:'Polizeihafen',icon:'shield',description:'Wache der Wasserpolizei'},
  {id:'cargo-port',type:'landmark',x:63,z:130,label:'Containerhafen',icon:'anchor',description:'Lagerhallen und Frachtkräne'},
  {id:'lighthouse',type:'landmark',x:144,z:41,label:'Leuchtturminsel',icon:'pin',description:'Kleiner Inselsteg und alter Leuchtturm'},
];
export const packagePoint={id:'package',type:'package',x:147.1,z:37.7,label:'Veras Paket',icon:'package'};
export const docks=[
  {id:'marina-north',site:'marina',name:'Yachthafen Nord',x:79,z:55,w:17,d:7},
  {id:'marina-south',site:'marina',name:'Yachthafen Süd',x:79,z:75,w:17,d:7},
  {id:'police-jetty',site:'police-harbor',name:'Polizeisteg',x:78.4,z:103,w:16,d:7},
  {id:'cargo-jetty',site:'cargo-port',name:'Frachtsteg',x:76.7,z:114.5,w:12.7,d:6.6},
  {id:'island-jetty',site:'lighthouse',name:'Leuchtturminsel',x:118.5,z:43,w:19,d:7.4},
];
export const moorings=docks.flatMap(dock=>[-1,1].map(side=>{
  const x=dock.site==='lighthouse'?dock.x-2:dock.x+2;
  return {id:`${dock.id}-${side<0?'n':'s'}`,type:'dock',icon:'anchor',site:dock.site,label:dock.name,
    x,z:dock.z+side*(dock.d/2+2.05),angle:side<0?-Math.PI/2:Math.PI/2,
    access:{x,z:dock.z+side*(dock.d/2-.82)}};
}));
export const craftSpawns=[
  {id:'seabird',name:'Seabird Jetski',kind:'jetski',color:0xf29952,berth:'marina-north-s'},
  {id:'cascade',name:'Cascade Sportboot',kind:'boat',color:0x389990,berth:'marina-north-n'},
  {id:'stingray',name:'Stingray Jetski',kind:'jetski',color:0xf2cb64,berth:'marina-south-s'},
  {id:'bluefin',name:'Bluefin Motorboot',kind:'boat',color:0x5573a2,berth:'island-jetty-s'},
];
export const islandShore=[
  [125,42],[127,33],[131,24],[140,18],[149,16],[159,20],[166,29],[169,42],
  [165,55],[159,63],[149,69],[138,66],[129,58],[125,49],
];
const cargoShip={x:84,z:131,w:8,d:22};
const bridgePositions=[-53,43];
const covers=(rect,x,z,padding=0)=>Math.abs(x-rect.x)<rect.w/2+padding&&Math.abs(z-rect.z)<rect.d/2+padding;
function onIsland(x,z){
  if(x<=125||x>=169||z<=16||z>=69)return false;
  let inside=false;
  for(let i=0,j=islandShore.length-1;i<islandShore.length;j=i++){
    const [ax,az]=islandShore[i],[bx,bz]=islandShore[j];
    if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
  }
  return inside;
}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const boxUnit=new T.BoxGeometry(1,1,1);
const planeUnit=new T.PlaneGeometry(1,1);
const sphere=new T.SphereGeometry(1,14,10);
const cylinder=new T.CylinderGeometry(1,1,1,12);
const capsule=new T.CapsuleGeometry(.5,1,5,10);
const textureLoader=new T.TextureLoader();
const textureCache=new Map();
const colors=new Map();
const modelMaterials=new Set();
let simpleLighting=false;
function material(color,roughness=.8,metalness=0){
  const id=`${color.isColor?color.getHex():color}|${roughness}|${metalness}`;
  if(!colors.has(id)) colors.set(id,simpleLighting?new T.MeshLambertMaterial({color}):new T.MeshStandardMaterial({color,roughness,metalness}));
  return colors.get(id);
}
function tex(name,rx=1,ry=1,linear=false){
  const key=`${name}:${rx}:${ry}:${linear}`;
  if(textureCache.has(key)) return textureCache.get(key);
  const map=textureLoader.load(`assets/3d/${name}.jpg`);
  if(!linear)map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(rx,ry);
  map.anisotropy=16;
  textureCache.set(key,map);
  return map;
}
function painted(color,map,repeatX,repeatY,roughness=.85){
  const surfaces={road:'boulevard',pavement:'promenade',plaster:'stucco'};
  const photoName=surfaces[map]||map;
  const photo=tex(photoName,repeatX,repeatY);
  if(simpleLighting)return new T.MeshLambertMaterial({color,map:photo});
  const rendered=new T.MeshStandardMaterial({color,map:photo,roughness});
  // Foto-Texturen (Poly Haven): Relief und Glanz für jede Oberfläche
  const relief={boulevard:.9,promenade:.8,stucco:1.1,brick:1.2,roof:1.3,grass:.9};
  rendered.normalMap=tex(`${photoName}-normal`,repeatX,repeatY,true);
  rendered.normalScale.setScalar(relief[photoName]??.8);
  rendered.roughnessMap=tex(`${photoName}-rough`,repeatX,repeatY,true);
  rendered.roughness=Math.min(1,roughness*1.12);
  return rendered;
}
function solid(parent,geometry,mat,x,y,z,w,h,d,shadow=true){
  const mesh=new T.Mesh(geometry,mat);
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
  mesh.castShadow=shadow;mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}
const box=(parent,mat,x,y,z,w,h,d,shadow=true)=>solid(parent,boxUnit,mat,x,y,z,w,h,d,shadow);
const round=(parent,mat,x,y,z,w,h,d,shadow=true)=>solid(parent,sphere,mat,x,y,z,w,h,d,shadow);
const tube=(parent,mat,x,y,z,w,h,d,shadow=true)=>solid(parent,cylinder,mat,x,y,z,w,h,d,shadow);
function group(parent,x=0,y=0,z=0,a=0){
  const result=new T.Group();
  result.position.set(x,y,z);result.rotation.y=a;
  parent?.add(result);
  return result;
}
function rng(seed){
  let n=seed;
  return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296;};
}
function photoFloor(parent,name,color,x,z,w,d,tile,roughness=.9,y=-.02){
  const surface=new T.Mesh(new T.PlaneGeometry(w,d),painted(color,name,w/tile,d/tile,roughness));
  surface.rotation.x=-Math.PI/2;
  surface.position.set(x,y,z);
  surface.receiveShadow=true;
  parent.add(surface);
  return surface;
}
const colliders=[];
const surfaces=[];
const waterMats=[];
const streetColors=[0xdcc8af,0xc5d8ce,0xf0c2af,0xffe2c6,0xd7c8c0,0xe7d4bf,0xbecec9,0xf4d9bb];
const concrete=material(0xb7afa3);
const white=material(0xe6ddc5);
const rail=material(0x53606a,.44,.28);
const dark=material(0x2d3037);
const yellow=material(0xe5ac64);
const curb=material(0xa3978a);
const lampGlow=new T.MeshBasicMaterial({color:0xffe1af});
const redGlow=new T.MeshBasicMaterial({color:0xff6952});
const aquaGlow=new T.MeshBasicMaterial({color:0x8ce8d4});
const contactTint=softStamp('27,28,45',[[0,.54],[.42,.33],[.8,.09],[1,0]]);
const softContact=new T.MeshBasicMaterial({map:contactTint,transparent:true,opacity:.86,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
const warmPool=new T.MeshBasicMaterial({
  map:softStamp('255,192,112',[[0,.34],[.29,.22],[.72,.055],[1,0]]),
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,blending:T.AdditiveBlending,
});
const waterFoam=foamTexture();
export function contactShadow(parent,x,y,z,w,d,mat=softContact){
  const mesh=new T.Mesh(planeUnit,mat);
  mesh.rotation.x=-Math.PI/2;
  mesh.position.set(x,y,z);mesh.scale.set(w,d,1);
  parent.add(mesh);
  return mesh;
}
const windowCache=new Map();
const palmMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide});
function palmCanopy(seed){
  const random=rng(seed);
  const verts=[],tint=[];
  const greens=[0x3d654c,0x55704a,0x41684d,0x617c4d,0x4c7555];
  const triangle=(a,b,c,color)=>{
    verts.push(...a,...b,...c);
    for(let i=0;i<3;i++)tint.push(color.r,color.g,color.b);
  };
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6+random()*.32;
    const length=2.2+random()*1.16;
    const arc=.45+random()*.74;
    const p=(t,side=0)=>[
      Math.cos(angle)*t*length-Math.sin(angle)*side,
      Math.sin(t*2.55)*arc-t*t*.97+(i%3)*.07-Math.abs(side)*.18,
      Math.sin(angle)*t*length+Math.cos(angle)*side,
    ];
    for(let j=0;j<10;j++){
      const t=j*.1,n=t+.1;
      const a=p(t),b=p(n);
      const color=new T.Color(greens[i%5]).multiplyScalar(.86+j*.025);
      triangle(a,p(t,.035),b,color);
      for(const side of [-1,1]){
        const spread=Math.sin((t+.06)*Math.PI)*(.38+random()*.14)*side;
        triangle(a,p(t+.11,spread),b,color);
        triangle(a,p(t+.06,spread*.62),p(t+.13,spread*.88),color);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  geometry.computeVertexNormals();
  return geometry;
}
const palmGeometries=[palmCanopy(7),palmCanopy(81),palmCanopy(152)];

function labelTexture(text,{size=40,ink='#fff9ee',bg='#28383a',w=512,h=128,small=''}={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle=ink;ctx.globalAlpha=.45;ctx.lineWidth=3;ctx.strokeRect(5,5,w-10,h-10);ctx.globalAlpha=1;
  ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`bold ${size}px sans-serif`;
  ctx.fillText(text,w/2,small?h*.41:h*.51,w-15);
  if(small){ctx.font='bold 15px sans-serif';ctx.fillText(small,w/2,h*.76,w-19);}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  return tex;
}
function sign(parent,text,x,y,z,w,h,heading=0,opts={}){
  const geo=new T.PlaneGeometry(w,h);
  const map=labelTexture(text,opts);
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false}));
  mesh.position.set(x,y,z);mesh.rotation.y=heading;parent.add(mesh);
  return mesh;
}

function windowTexture(style){
  if(windowCache.has(style)) return windowCache.get(style);
  const rngWindow=rng(style*721+6);
  const c=document.createElement('canvas');c.width=192;c.height=256;
  const cx=c.getContext('2d');
  const gradient=cx.createLinearGradient(0,5,25,218);
  const warm=style%5===1||style%7===4;
  gradient.addColorStop(0,warm?'#c9c2ae':'#b4d1d8');
  gradient.addColorStop(.38,warm?'#9a8175':'#658897');
  gradient.addColorStop(.61,warm?'#655961':'#354b61');
  gradient.addColorStop(1,'#273644');
  cx.fillStyle=gradient;cx.fillRect(0,0,192,256);
  const skyline=cx.createLinearGradient(0,104,0,250);
  skyline.addColorStop(0,'#5c6d7733');skyline.addColorStop(1,'#203344a1');
  cx.fillStyle=skyline;
  for(let i=0;i<11;i++){
    const x=rngWindow()*185,h=72+rngWindow()*86;
    cx.fillRect(x,229-h,7+rngWindow()*15,h);
  }
  cx.fillStyle='#f7f0e134';cx.beginPath();
  cx.moveTo(0,74);cx.lineTo(192,15);cx.lineTo(192,28);cx.lineTo(0,99);cx.fill();
  if(warm){
    const curtains=cx.createLinearGradient(11,0,55,0);
    curtains.addColorStop(0,'#e5ba8876');curtains.addColorStop(1,'#ae827216');
    cx.fillStyle=curtains;cx.fillRect(9,10,47,235);
    cx.fillRect(146,10,42,233);
  }
  cx.fillStyle='#394c55';cx.fillRect(93,4,6,246);cx.fillRect(2,112,188,6);
  cx.fillStyle='#d2cac1';cx.fillRect(0,5,192,3);cx.fillRect(2,192,188,3);
  cx.strokeStyle='#b4b5ac';cx.lineWidth=8;cx.strokeRect(2,2,188,252);
  cx.strokeStyle='#f4dec44f';cx.lineWidth=1.3;cx.strokeRect(8,8,176,240);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const glow={map,emissive:warm?0x594634:0x233241,emissiveIntensity:warm?.27:.19};
  const mat=simpleLighting?new T.MeshLambertMaterial(glow):new T.MeshStandardMaterial({...glow,roughness:.4,metalness:.19});
  windowCache.set(style,mat);
  return mat;
}
function facadeWall(parent,length,height,floors,tone,seed,storeName){
  const front=group(parent);
  const light=material(tone);
  const trim=material(new T.Color(tone).lerp(new T.Color(0xede3d3),.58));
  const red=material(seed%2===0?0xb85458:0x388982,.63);
  const ground=storeName?3.7:2.95;
  const count=Math.max(2,Math.floor(length/3.25));
  const span=length/count;
  const pixels=simpleLighting?document.createElement('canvas'):null;
  if(pixels){pixels.width=448;pixels.height=448;}
  const brush=pixels?.getContext('2d');
  const sx=pixels?pixels.width/length:1,sy=pixels?pixels.height/height:1;
  const paintRect=(x,y,w,h,mat)=>{
    brush.fillStyle=`#${mat.color.getHexString()}`;
    brush.fillRect((x-w/2+length/2)*sx,(height-y-h/2)*sy,w*sx,h*sy);
  };
  for(let row=0;row<floors;row++){
    const cy=row===0?ground*.56:ground+((height-ground)/(floors-1))*(row-.5);
    const wh=row===0?2.2:1.5;
    for(let col=0;col<count;col++){
      const cx=-length/2+span*(col+.5);
      const ww=row===0?Math.min(span*.74,2.55):Math.min(span*.56,1.56);
      const glass=windowTexture((seed+row*19+col*13)%14);
      if(brush){
        paintRect(cx,cy,ww+.14,wh+.14,trim);
        brush.drawImage(glass.map.image,(cx-ww/2+length/2)*sx,(height-cy-wh/2)*sy,ww*sx,wh*sy);
        paintRect(cx,cy-wh/2-.1,ww+.26,.17,trim);
      }else{
        box(front,material(0x766f66),cx,cy,.018,ww+.16,wh+.17,.05,false);
        const plane=new T.Mesh(planeUnit,glass);
        plane.scale.set(ww,wh,1);
        plane.position.set(cx,cy,.056);plane.receiveShadow=true;front.add(plane);
        box(front,trim,cx,cy-wh/2-.07,.13,ww+.28,.11,.31,false);
        if(row && (seed+col)%4===1) {
          box(front,light,cx,cy-wh/2-.24,.26,ww+.5,.15,.55,false);
          box(front,rail,cx,cy-wh/2+.18,.48,ww+.44,.045,.035,false);
        }
      }
      if(!row&&storeName){
        box(front,red,cx,2.86,.42,span*.96,.15,.82);
        box(front,red,cx,2.74,.82,span*.96,.24,.08,false);
        for(let i=0;i<5;i++){
          if(i%2)box(front,white,cx+(i-2)*span*.185,2.74,.87,span*.16,.235,.015,false);
        }
      }
    }
    const stripeY=row===0?ground-.025:cy+.92,stripeH=row===floors-1?.22:.115;
    if(brush)paintRect(0,stripeY,length,stripeH,trim);
    else box(front,trim,0,stripeY,.096,length+.08,stripeH,.17,false);
  }
  for(const side of [-1,1]) {
    if(brush)paintRect(side*(length/2-.23),height/2,.31,height,trim);
    else {
      box(front,trim,side*(length/2-.23),height/2,.12,.34,height,.23);
      box(front,light,side*(length/2-.74),height/2,.043,.065,height,.07,false);
    }
  }
  if(pixels){
    const map=new T.CanvasTexture(pixels);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const panel=new T.Mesh(planeUnit,new T.MeshLambertMaterial({map,alphaTest:.26}));
    panel.scale.set(length,height,1);
    panel.position.set(0,height/2,.035);front.add(panel);
  }
  if(storeName){
    const opts=storeName==='MARÉ HOTEL'?{ink:'#ffdec7',bg:'#803f59',size:58,small:'OCEAN AVENUE'}:storeName==='GARAGE'?{ink:'#e4e5bd',bg:'#263a36',size:63,small:'AUTO SERVICE'}:
      {ink:'#dffaf1',bg:'#285b60',size:55,small:storeName==='24/7 MARKET'?'OPEN ALL NIGHT':'COAST DISTRICT'};
    sign(front,storeName,0,ground+.23,.32,Math.min(length*.72,9),1.28,0,opts);
  }
  return front;
}

function building(parent,{x,z,w=14,d=14,h=11,color=0xe1cbb5,seed=10,store,front='s',roofed=false,brick=false,entrance=false,feature}){
  const root=group(parent,x,0,z);
  const rough=painted(color,brick?'brick':'plaster',Math.ceil(w/6),Math.ceil(h/4));
  box(root,rough,0,h/2,0,w,h,d);
  const trim=material(new T.Color(color).lerp(new T.Color(0xffede0),.65));
  box(root,trim,0,h+.06,0,w+.52,.29,d+.5);
  box(root,material(color),0,h+.48,0,w+.08,.55,d+.08);
  box(root,material(0x91877c),0,h+.79,0,w+.25,.13,d+.25);
  if(roofed){
    const roof=group(root,0,h+.85);
    for(const side of [-1,1]){
      const tile=box(roof,painted(0xd89f87,'roof',3,2),side*w*.25,w*.15,0,w*.64,.12,d+.7);
      tile.rotation.z=-side*.52;
    }
  } else {
    box(root,concrete,w*.21,h+1.17,d*.18,2.15,.75,1.75);
    box(root,rail,w*.21,h+1.61,d*.18,1.84,.12,1.65);
    addStreetModel(root,'aircon',-w*.22,h+.86,-d*.18,1.05,seed*.37);
    if(w>12)addStreetModel(root,'aircon',-w*.22+1.6,h+.86,-d*.18,1.05,seed*.37);
    if(seed%2)addStreetModel(root,'aircon',w*.25,h+.86,-d*.28,.95,seed*.11+1.57);
  }
  const levels=Math.max(2,Math.round(h/3.45));
  for(const [key,a,n] of [['s',0,w],['n',Math.PI,w],['e',Math.PI/2,d],['w',-Math.PI/2,d]]){
    const wall=facadeWall(root,n,h,levels,color,seed+Math.round(a*8),key===front?store:'');
    wall.rotation.y=a;
    wall.position.set(Math.sin(a)*w/2,0,Math.cos(a)*d/2);
    if(entrance&&key===front)addDoor(wall);
    if(key===front){
      if(feature)decorateBusiness(wall,feature,n,color);
      else if(['MARÉ HOTEL','OCEAN VIEW','SUNSET DINER','GARAGE','PIER-KIOSK','FLUGHAFEN'].includes(store))decorateStore(wall,store,n,h,color);
    }
  }
  if(store==='GARAGE'){
    const bay=group(root,-w/2-.33,0,0,-Math.PI/2);
    box(bay,material(0x384746),0,1.54,0,5.8,3.0,.12);
    for(let y=.22;y<2.98;y+=.18)box(bay,material(0x57645f),0,y,.081,5.68,.055,.034,false);
    box(bay,material(0x99aa92),0,3.11,.1,6,.15,.29);
  }
  if(store==='MARÉ HOTEL'){
    box(root,material(0xe5a297),-w/2-.12,h*.62,0,.31,h*.75,.84);
    const t=sign(root,'MARÉ',-w/2-.3,h*.76,0,1.1,4.2,-Math.PI/2,{ink:'#ffb39a',bg:'#4e405a',size:60,w:192,h:380});
    t.material.color.set(0xffe1d4);
  }
  colliders.push({x,z,w,d,h});
  return root;
}
function decorateBusiness(front,kind,length,color){
  const accent=material({bank:0xaf9b73,lotto:0xd2914f,jewelry:0x8d706a,music:0x597b84,electronics:0x536d87,surf:0x66988a,
    gallery:0x7b5ea7,art:0x8a6f9e,cafe:0x9c5b3f,pharmacy:0x3f8f6b,bakery:0xc58b4a,barber:0x3d5f8f}[kind]??0x6f7f86,.49,.27);
  const stone=material(new T.Color(color).lerp(new T.Color(0xeee7d6),.6),.71);
  box(front,accent,0,3.35,.31,length-.28,.16,.55);
  box(front,stone,0,.082,.36,kind==='bank'?5.7:3.3,.161,.723);
  for(const side of [-1,1]){
    const x=side*(kind==='bank'?2.58:1.37);
    box(front,stone,x,1.55,.198,.28,3.1,.37);
    box(front,accent,x,2.37,.411,.155,.47,.16);
    box(front,lampGlow,x,2.39,.508,.079,.32,.042,false);
    if(kind==='bank'){
      box(front,stone,side*4.42,1.81,.24,.49,3.62,.47);
      box(front,accent,side*4.42,3.41,.35,.67,.15,.54);
    }
  }
  if(kind==='lotto')sign(front,'LOTTO',-1.82,1.78,.277,.83,.63,0,{w:192,h:144,size:57,ink:'#ffd894',bg:'#653840'});
}
function decorateStore(front,store,width,height,color){
  const artDeco=store==='MARÉ HOTEL'||store==='OCEAN VIEW';
  const warm=store==='MARÉ HOTEL'||store==='SUNSET DINER';
  const stone=material(new T.Color(color).lerp(new T.Color(0xf6ede3),.57),.74);
  const accent=material(warm?0xad6b76:0x74959c,.76);
  const neon=new T.MeshBasicMaterial({color:warm?0xffc8ad:0xbbeadd});
  if(artDeco){
    const crown=softPart(front,stone,0,height+.095,.053,width+.21,.289,.62,.085);
    crown.castShadow=true;
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const x=side*(width*.4+i*.22);
        const rise=height-4.6-i*.58;
        softPart(front,i===0?accent:stone,x,4.2+rise/2,.215,i===0?.277:.178,rise,.37,.065);
      }
      softPart(front,stone,side*(width/2-.36),2.1,.354,.45,4.15,.51,.078);
    }
    for(const y of [4.45,4.67,height-.71]){
      box(front,stone,0,y,.155,width*.96,.115,.26);
      box(front,neon,0,y+.054,.293,width*.95,.031,.024,false);
    }
    if(store==='MARÉ HOTEL'){
      const plaque=group(front,-width*.36,height*.61,.51);
      softPart(plaque,accent,0,0,0,1.04,4.55,.508,.10);
      for(const x of [-.46,.46])box(plaque,neon,x,0,.269,.039,4.22,.028,false);
      for(const [i,letter] of [...'MARÉ'].entries()){
        sign(plaque,letter,0,1.53-i*1.03,.281,.63,.88,0,{ink:'#ffe1c5',bg:'#805e68',size:69,w:128,h:187});
      }
    }
  }
  const canopyWidth=Math.min(width*.76,7.4);
  softPart(front,accent,0,2.9,.42,canopyWidth,.26,.88,.076);
  box(front,neon,0,2.847,.885,canopyWidth*.98,.04,.034,false);
  for(const x of [-canopyWidth*.31,canopyWidth*.31]){
    box(front,lampGlow,x,2.748,.56,.77,.029,.131,false);
  }
}
function addDoor(wall){
  box(wall,dark,0,1.2,.21,1.43,2.41,.18);
  box(wall,material(0x3e7778),0,1.25,.315,1.14,2.22,.055);
  box(wall,rail,0,1.25,.35,.053,2.17,.05);
  for(const x of [-.11,.11])box(wall,white,x,1.13,.4,.063,.3,.07,false);
  box(wall,lampGlow,0,2.34,.4,1.07,.052,.047,false);
}

function sidewalk(parent,x,z,w,d){
  box(parent,curb,x,.072,z,w,.16,d,false);
  photoFloor(parent,'pavement',0xc1b7ab,x,z,w,d,4.8,.88,.16);
  surfaces.push({x,z,w,d,y:.16});
}
function road(parent,axis,at,start,end,width=15,cross=axis==='z'?roads.zs:roads.xs){
  const along=(start+end)/2,L=end-start;
  const x=axis==='z'?at:along,z=axis==='z'?along:at;
  photoFloor(parent,'road',0xb2b1ad,x,z,axis==='z'?width:L,axis==='z'?L:width,8.7,.69,.022);
  const lines=[-width*.455,width*.455];
  for(const side of lines){
    box(parent,white,x+(axis==='z'?side:0),.031,z+(axis==='x'?side:0),axis==='z'?.105:L,.008,axis==='z'?L:.105,false);
  }
  for(let p=start+1;p<end-1;p+=4.8){
    if(cross.some(n=>Math.abs(n-p)<7.8))continue;
    box(parent,yellow,axis==='z'?at:p,.037,axis==='z'?p:at,axis==='z'?.12:2.05,.009,axis==='z'?2.05:.12,false);
  }
  for(const side of [-1,1]){
    const off=side*(width/2+1.7);
    sidewalk(parent,x+(axis==='z'?off:0),z+(axis==='x'?off:0),axis==='z'?3.42:L,axis==='z'?L:3.42);
  }
}
function crosswalk(parent,x,z,toward=0){
  const root=group(parent,x,.041,z,toward);
  for(let i=-5;i<=5;i++) box(root,material(0xddd9ca),i*.91,0,0,.5,.008,2.18,false);
}
function lamp(parent,x,z,a){
  const root=group(parent,x,.16,z,a);
  const pole=material(0x485459,.58,.28);
  tube(root,pole,0,2.44,0,.077,4.89,.077);
  tube(root,concrete,0,.16,0,.198,.33,.198);
  tube(root,pole,0,.56,0,.123,.75,.123);
  for(const y of [.39,.77,.94,4.36])tube(root,pole,0,y,0,.142,.063,.142,false);
  const historic=Math.abs(x)<12&&z>-43&&z<40;
  if(historic&&addStreetModel(root,'lantern',.59,3.66,0,1.2,Math.PI/2)){
    rodBetween(root,pole,[0,3.97,0],[.27,4.05,0],.065);
    rodBetween(root,pole,[0,4.61,0],[.48,4.61,0],.052);
    contactShadow(root,.63,.022,.06,4.0,3.2,warmPool);
  }else{
    rodBetween(root,pole,[0,4.57,0],[.91,4.83,0],.046);
    softPart(root,pole,.94,4.89,0,.54,.151,.24,.066);
    box(root,lampGlow,.94,4.793,0,.411,.029,.174,false);
  }
  contactShadow(root,0,.014,0,.79,.74);
}
function palm(parent,x,z,scale=1,seed=7){
  const g=group(parent,x,0,z,seed);
  g.scale.setScalar(scale);
  const trunk=material(0x80715c,.98);
  const bend=.62;
  for(let i=0;i<8;i++){
    const segment=tube(g,trunk,bend*(i/8)**2,.43+i*.67,0,.15-i*.009,.72,.15-i*.009);
    segment.rotation.z=-(i+1)*.025;
  }
  round(g,material(0x6b693f),bend,5.33,0,.3,.31,.3);
  const leaves=new T.Mesh(palmGeometries[Math.abs(Math.round(seed))%3],palmMaterial);
  leaves.castShadow=true;leaves.receiveShadow=true;
  leaves.position.set(bend,5.43,0);g.add(leaves);
}
function sidewalkExtras(root,x,seed){
  const road=-Math.sign(x)||1;
  if(seed%3===0&&addStreetModel(root,'hydrant',road*.85,0,2.7,.82,seed))contactShadow(root,road*.85,.016,2.7,.5,.5);
  if(seed%3===1&&addStreetModel(root,'utility',-road*.55,0,-2.6,1.25,road>0?-Math.PI/2:Math.PI/2))contactShadow(root,-road*.55,.016,-2.6,.9,.7);
  if(seed%4===1)addStreetModel(root,'trashbag',.55,0,2.35,.5,seed*.9);
  if(seed%4===2&&addStreetModel(root,'cafe',-road*.2,0,-2.9,.95,seed*.4))contactShadow(root,-road*.2,.016,-2.9,2.2,2.2);
}
function parkedProps(parent,x,z,seed){
  const random=rng(seed);
  const root=group(parent,x,.16,z);
  sidewalkExtras(root,x,seed);
  const mats=[material(0x7c6160),material(0x5f6e64),material(0x9f7b55),material(0x775349)];
  if(seed%2===0&&addStreetModel(root,'plant',0,0,0,1.38+(random()-.5)*.28,seed*.7)){
    contactShadow(root,0,.015,0,1.3,1.19);
    return;
  }
  if(seed%2!==0&&addStreetModel(root,'bench',0,0,0,1.02,seed%4===1?Math.PI/2:-Math.PI/2)){
    addStreetModel(root,'bin',.17,0,1.66,1.03,seed*.31);
    contactShadow(root,.03,.017,0,1.24,2.25);
    return;
  }
  if(seed%2===0){
    const pot=tube(root,material(0xa49a87),0,.27,0,.68,.54,.68);
    pot.rotation.y=Math.PI/6;
    for(let i=0;i<6;i++)round(root,mats[i%4],(random()-.5)*.9,.63+random()*.38,(random()-.5)*.9,.27,.32,.29,false);
  } else {
    box(root,rail,0,.55,0,1.38,.14,.55);
    box(root,mats[0],0,.84,.25,1.4,.34,.11);
    for (const side of [-1,1]) box(root,rail,side*.53,.29,0,.09,.52,.44);
  }
}
function guardrail(parent,x,z,length,a){
  const root=group(parent,x,.13,z,a);
  for(let i=-length/2;i<=length/2;i+=2.4)box(root,concrete,i,.5,0,.12,.99,.16);
  for(const y of [.43,.77,.98])box(root,white,0,y,0,length,.055,.085,false);
}
function water(parent,x,z,w,d){
  const mat=simpleLighting?new T.MeshPhongMaterial({color:0x367f83,shininess:53,specular:0xaabbcc}):
    new T.MeshPhysicalMaterial({color:0x337d85,roughness:.26,metalness:.29,clearcoat:.44,clearcoatRoughness:.26});
  const image=document.createElement('canvas');image.width=256;image.height=256;
  const cx=image.getContext('2d');
  const tile=cx.createImageData(256,256);
  for(let i=0;i<tile.data.length;i+=4){
    const x=(i/4)%256,y=Math.floor(i/1024);
    const a=x*Math.PI/128,b=y*Math.PI/128;
    tile.data[i]=128+Math.sin(2*a+7*b)*16+Math.cos(4*a-3*b)*10;
    tile.data[i+1]=127+Math.sin(a*5-6*b)*24+Math.cos(a+13*b)*9;
    tile.data[i+2]=251;
    tile.data[i+3]=255;
  }
  cx.putImageData(tile,0,0);
  const n=new T.CanvasTexture(image);
  n.wrapS=n.wrapT=T.RepeatWrapping;n.repeat.set(w/13,d/13);
  mat.normalMap=n;mat.normalScale.set(.58,.67);
  const plane=new T.Mesh(new T.PlaneGeometry(w,d),mat);plane.rotation.x=-Math.PI/2;
  plane.position.set(x,-.33,z);parent.add(plane);
  waterMats.push(n);
}
function bridge(parent,z){
  box(parent,concrete,37.7,-.48,z,18.2,.97,19.4);
  photoFloor(parent,'road',0xbeb5b0,38.5,z,18.4,15.2,10,.84,.046);
  for(const off of [-8.87,8.87]){
    sidewalk(parent,38.5,z+off,18.4,2.5);
    guardrail(parent,38.5,z+Math.sign(off)*9.82,19,0);
  }
  for(let x=31;x<46;x+=3.8)box(parent,yellow,x,.053,z,1.4,.008,.12,false);
}

function coastal(parent){
  const openSea=new T.Mesh(new T.PlaneGeometry(3200,3200),material(0x397d85,.42,.17));
  openSea.rotation.x=-Math.PI/2;openSea.position.set(71,-.69,-89);parent.add(openSea);
  photoFloor(parent,'grass',0x9b997d,-36.25,20,135.5,258,13,.98,-.085);
  photoFloor(parent,'pavement',0xc3b29b,58.6,20,26.1,258,7,.82,-.085);
  water(parent,37.9,6,15.7,282);
  water(parent,132.5,6,122,300);
  photoFloor(parent,'pavement',0xdec5a2,67.1,20,9.1,258,9,.84,.02);
  for(const x of roads.xs) road(parent,'z',x,x===-39?-126:-111,x===-39?106:143,15.1);
  for(const z of roads.zs){
    road(parent,'x',z,-102,30.5,14.8);
    if(z===-53||z===43)bridge(parent,z);
    if(z!==78)road(parent,'x',z,45.5,68.9,14.8);
  }
  for(const x of [-39,0])for(const z of [-53,-20,43,78]){
    crosswalk(parent,x,z+5.6);
    crosswalk(parent,x-5.6,z,Math.PI/2);
  }
  const landmarks=[
    {x:20,z:15,w:15,d:15,h:6.7,color:0x8fada1,store:'GARAGE',front:'w',seed:21},
    {x:-18.4,z:-5.2,w:13.7,d:16,h:11.15,color:0xe7c7a7,store:'24/7 MARKET',front:'e',seed:22,entrance:true},
    {x:-19,z:16,w:14.4,d:17.5,h:16.85,color:0xc8dddb,store:'MARÉ HOTEL',front:'e',seed:18,entrance:true},
    {x:18.9,z:-4.4,w:14.4,d:17.5,h:15.1,color:0xe9bfa6,store:'OCEAN VIEW',front:'w',seed:20},
    {x:65.8,z:-17.2,w:5.5,d:10,h:5.4,color:0xc6c3a7,store:'PIER-KIOSK',front:'w',seed:23,entrance:true},
    {x:-20,z:-36,w:13,d:14.5,h:6.2,color:0xe9b2a8,store:'SUNSET DINER',front:'e',seed:29,entrance:true},
    {x:-17.4,z:108.4,w:12.7,d:9.5,h:5.8,color:0x8daeb6,store:'VILLA AZUL',front:'e',seed:85,roofed:true,entrance:true},
    ...shops.flatMap(shop=>shop.building?[shop.building]:[]),
  ];
  for(const l of landmarks)building(parent,l);
  for(const z of [103.9,112.9]){
    palm(parent,-9.85,z,.85,193+z);
    box(parent,material(0x78916c),-10.7,.48,z,1.55,.73,1.64);
  }
  const random=rng(275);
  const xs=[-96,-78,-60,-20,19];
  const zs=[-98,-79,-36,1,30,61,95];
  for(const [ix,x] of xs.entries())for(const [iz,z] of zs.entries()){
    const w=11.2+random()*4.15,d=10.5+random()*4, h=7.5+random()*14;
    if(landmarks.some(b=>Math.abs(x-b.x)<(w+b.w)/2+1.5&&Math.abs(z-b.z)<(d+b.d)/2+1.6))continue;
    if(x===19&&z===30)continue;
    building(parent,{x,z,w,d,h,color:streetColors[(ix*2+iz)%streetColors.length],seed:ix*14+iz,front:x>0?'w':'e',brick:ix<3&&iz%4===0,
      store:x===19&&z===-36?'SOLA HOTEL':x===19&&z===-79?'ARCADE':''});
  }
  for(let z=-101;z<100;z+=12){
    for(const x of [-9.7,9.75,-48.7,-29.2,65.9]){
      if(roads.zs.some(c=>Math.abs(c-z)<9))continue;
      if(x===65.9 && Math.abs(z-10)<8)continue;
      palm(parent,x,z,.8+random()*.39,Math.round(random()*130));
    }
  }
  for(let z=-104;z<105;z+=14){
    for(const x of [-8.6,8.6,64]) {
      if(roads.zs.some(c=>Math.abs(c-z)<7.5))continue;
      lamp(parent,x,z,x<0?0:Math.PI);
    }
  }
  for(let z=-68;z<=60;z+=11){
    if(roads.zs.some(n=>Math.abs(n-z)<8))continue;
    parkedProps(parent,z%2?-10.1:10.1,z,z+86);
  }
  for(const [x,z,yaw] of [[-10.75,19.1,0],[-10,1.4,1.57],[10.3,13.8,1.57],[10.4,-7.9,.25],[-10.6,-17.4,-1.2]]){
    addStreetModel(parent,'plant',x,.16,z,1.63,yaw);
    contactShadow(parent,x,.168,z,1.52,1.46);
  }
  const drain=material(0x52565d,.85,.36);
  const rim=material(0x797977,.7,.39);
  for(const [x,z] of [[-3.6,24],[5.8,8.5],[-4.1,-12.75],[3,-35.47],[5.11,-68.2],[-6.5,56.13],[-42.1,9.7]]){
    tube(parent,rim,x,.034,z,.43,.022,.43,false);
    tube(parent,drain,x,.045,z,.38,.021,.38,false);
    for(let i=-3;i<=3;i++)box(parent,rim,x,.055,z+i*.085,.53-i*i*.024,.012,.016,false);
  }
  for(const x of [30.45,45.6])for(const [from,to] of [[-106,-63],[-43,33],[53,145]]){
    guardrail(parent,x,(from+to)/2,to-from,Math.PI/2);
  }
  for(const [from,to] of [[-106,51],[59,71],[79,99],[107,111],[118,120],[140,147]]){
    guardrail(parent,71.2,(from+to)/2,to-from,Math.PI/2);
  }
  const park=group(parent,19,0,32);
  photoFloor(park,'grass',0x9ea17d,0,0,13,13,4,.87,.03);
  for(const x of [-4.5,1.4,4.7])palm(park,x,3,1.1,x+5);
  for(const [x,z,s,k] of [[-5,-4.6,1.2,'shrub'],[-3.6,5.3,1,'shrub2'],[3.4,5.4,1.15,'shrub'],[5.3,-4.8,1,'shrub2'],[-5.4,.6,.9,'shrub2']])
    if(addStreetModel(park,k,x,.03,z,s,x*z))contactShadow(park,x,.035,z,1.6,1.6);
  for(const z of [-2.6,2.6])addStreetModel(park,'planter',-2.3,.03,z,.62,Math.PI/2);
  box(park,curb,0,.15,0,3.1,.32,4.35);
  box(park,material(0x54928e,.32,.45),0,.325,0,2.72,.03,3.97,false);
  addPad(parent,helipad.x,helipad.z);
  sign(parent,'KÜSTENSTRASSE',0,5.1,gate.z-1,9,1.55,Math.PI,{ink:'#ffe3b0',bg:'#30444b',size:45,small:'KORALLENHAFEN  ·  SIERRA VERDE'});
  for(const x of [-4.7,4.7])tube(parent,rail,x,2.6,gate.z-1,.076,5.2,.076);
  terrain(parent);
  buildDistricts(parent);
  buildHarbor(parent);
  buildAirfield(parent);
  buildMilitaryBase(parent);
  skyline(parent);
}
function addPad(parent,x,z){
  const pad=group(parent,x,.08,z);
  tube(pad,concrete,0,.09,0,5.35,.17,5.35);
  tube(pad,material(0x585963),0,.19,0,4.9,.073,4.9);
  const ring=new T.Mesh(new T.TorusGeometry(4.35,.065,5,48),white);
  ring.rotation.x=Math.PI/2;ring.position.y=.232;pad.add(ring);
  for(const side of [-1,1])box(pad,white,side*.48,.245,0,.14,.02,1.62,false);
  box(pad,white,0,.248,0,.94,.02,.14,false);
}
function buildHarbor(parent){
  const quay=material(0x96958a);
  const deck=material(0x846c59);
  for(const dock of docks){
    box(parent,deck,dock.x,.035,dock.z,dock.w,.40,dock.d);
    const planks=painted(0xa08570,'roof',dock.w/3.8,dock.d/3.8);
    box(parent,planks,dock.x,.257,dock.z,dock.w,.044,dock.d);
    surfaces.push({...dock,y:.28});
    for(let x=dock.x-dock.w/2+.55;x<dock.x+dock.w/2;x+=3.1){
      for(const side of [-1,1]){
        const z=dock.z+side*(dock.d/2-.15);
        tube(parent,rail,x,.14,z,.115,1.16,.115);
        tube(parent,quay,x,.753,z,.14,.12,.14);
      }
    }
  }
  for(const [z,text] of [[55,'YACHTHAFEN'],[103,'WASSERPOLIZEI'],[128,'CONTAINERHAFEN']]){
    const board=group(parent,68.2,0,z,-Math.PI/2);
    for(const x of [-1.8,1.8])tube(board,rail,x,1.72,0,.085,3.44,.085);
    sign(board,text,0,3,0,4.25,.84,0,{ink:'#e4f3ee',bg:'#214953',size:41});
  }
  const station=building(parent,{x:64.65,z:93,w:9.6,d:10.8,h:5.1,color:0xb4c5d8,store:'WASSERPOLIZEI',front:'s',seed:198});
  box(station,material(0x466487),0,.82,5.41,9.5,.24,.11);
  tube(station,rail,3,7.2,1,.045,3,.045);
  box(station,white,3,8.01,1,.41,.075,.045,false);
  photoFloor(parent,'pavement',0x9d9b91,62,130,18,28,6.1,.88,.16);
  surfaces.push({x:62,z:130,w:18,d:28,y:.16});
  box(parent,quay,75.9,.02,130,10.8,.39,19);
  surfaces.push({x:75.9,z:130,w:10.8,d:19,y:.215});
  for(const [x,z,w,d,h] of [[63.8,116,10.2,9,5.2],[63.2,141,11,8,6.1]]){
    const g=building(parent,{x,z,w,d,h,color:0xbca58f,store:'LAGERHALLE',front:'w',seed:h*100,brick:true});
    box(g,rail,-w/2-.16,1.53,0,.14,3.05,d*.52);
  }
  const cans=[0xad624d,0x517c79,0xc5a75e,0x777e8b];
  for(const [i,[x,z,stack]] of [[61.8,125,2],[67,125,1],[62,131,1],[69,136,2],[76,124,1]].entries()){
    for(let level=0;level<stack;level++)shippingContainer(parent,x,z,level*1.85+.13,cans[(i+level)%cans.length]);
    colliders.push({x,z,w:2.28,d:5.2,h:stack*1.85});
  }
  for(const z of [120.8,137.7])crane(parent,74,z);
  const ship=group(parent,cargoShip.x,-.32,cargoShip.z);
  box(ship,material(0x3c5360),0,.8,0,7.1,1.7,18.5);
  box(ship,material(0xb16051),0,.31,0,7.23,.58,18.8);
  round(ship,material(0x3c5360),0,.74,-8.65,3.56,.88,2.43);
  box(ship,quay,0,1.69,.05,6.85,.17,17.3);
  box(ship,white,0,2.58,6.35,5.7,2.1,3.5);
  box(ship,dark,0,2.91,4.57,5.46,.65,.13);
  shippingContainer(ship,-1.7,-2.7,1.76,cans[2]);
  shippingContainer(ship,1.6,-1.5,1.76,cans[0]);
  sign(ship,'CALYPSO',3.62,1.14,3.2,4.7,.62,Math.PI/2,{ink:'#fff5e6',bg:'#354b58',size:57});
  beachSurface(parent,islandShore,'pavement',0xf1ddbd,-.051);
  const meadow=islandShore.map(([x,z])=>[146+(x-146)*.77,42+(z-42)*.79]);
  beachSurface(parent,meadow,'grass',0xa4aa6d,.008);
  photoFloor(parent,'pavement',0xe4d0ae,138.5,43,24,3.2,5,.91,.025);
  for(const [i,[x,z]] of [[131,30],[136,54],[134,61],[148,23],[148,57],[159,54],[162,43],[163,25],[156,62]].entries()){
    palm(parent,x,z,.9+(i%3)*.13,21+i*31);
    round(parent,quay,x+1.41,.34,z+.98,.7,.46,.67);
  }
  addLighthouse(parent,153,36);
  building(parent,{x:155,z:51,w:7,d:6,h:3.8,color:0xc8c4a1,roofed:true,seed:85,front:'w'});
  sign(parent,'LEUCHTTURMINSEL',128.6,1.47,45.1,4.8,.75,-Math.PI/2,{ink:'#ffe4ac',bg:'#4a6452',size:43});
  for(const i of [-1,1])parkedProps(parent,133,43+i*3.5,125+i*2);
  photoFloor(parent,'pavement',0xbdab93,-16,121,24,20,7,.88,.035);
  for(let i=0;i<5;i++){
    const x=-25+i*3.9;
    palm(parent,x,114,.83,22+i);
    box(parent,deck,x,.55,121.5,2.6,1.1,1.48);
    box(parent,material(cans[i%4]),x,2.47,121.5,3.3,.14,2.3);
    for(const off of [-1.18,1.18])tube(parent,rail,x+off,1.24,121.5,.057,2.49,.057);
  }
  sign(parent,'PALMENMARKT',-16,2.32,128,5.1,.88,0,{ink:'#ffedd1',bg:'#634840'});
}
function beachSurface(parent,boundary,photo,color,y){
  const outline=new T.Shape();
  for(const [i,[x,z]] of boundary.entries()){
    if(i===0)outline.moveTo(x-146,43-z);
    else outline.lineTo(x-146,43-z);
  }
  outline.closePath();
  const geo=new T.ShapeGeometry(outline);
  const uv=geo.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/44,uv.getY(i)/54);
  const mesh=new T.Mesh(geo,painted(color,photo,5.1,5.6,.93));
  mesh.rotation.x=-Math.PI/2;mesh.position.set(146,y,43);
  mesh.receiveShadow=true;parent.add(mesh);
}
function shippingContainer(parent,x,z,y,color){
  const mat=material(color,.71,.19);
  box(parent,mat,x,y+.92,z,2.22,1.84,5.12);
  for(const side of [-1,1]){
    for(let i=-2.35;i<=2.35;i+=.42)box(parent,mat,x+side*1.13,y+.92,z+i,.051,1.77,.075,false);
    box(parent,rail,x+side*1.12,y+1.82,z,.08,.085,5.2);
  }
}
function crane(parent,x,z){
  const g=group(parent,x,0,z);
  const steel=material(0xc19255,.66,.27);
  for(const [dx,dz] of [[-.8,-.75],[-.8,.75],[.8,-.75],[.8,.75]]){
    box(g,steel,dx,5.3,dz,.13,10.6,.13);
  }
  for(let y=1.5;y<=10;y+=1.5){
    box(g,steel,0,y,-.75,1.7,.11,.11);
    box(g,steel,0,y,.75,1.7,.11,.11);
    for(const side of [-1,1])box(g,steel,0,y-.7,side*.75,2.04,.09,.09).rotation.z=side*.69;
  }
  box(g,steel,3.72,10.75,0,10.8,.33,.42);
  box(g,rail,-1.34,10.45,0,1.45,.72,1.22);
  tube(g,dark,7.7,7.95,0,.032,5.45,.032);
  box(g,steel,7.7,5.2,0,1.1,.23,.23);
}
function addLighthouse(parent,x,z){
  const root=group(parent,x,0,z);
  const masonry=material(0xe3dfcf,.87);
  const ochre=material(0xaf6350,.72);
  tube(root,concrete,0,.28,0,2.6,.54,2.6);
  for(let i=0;i<6;i++)tube(root,[masonry,ochre][i%2],0,.94+i*1.27,0,1.73-i*.075,1.29,1.73-i*.075);
  tube(root,rail,0,8.08,0,1.73,.18,1.73);
  tube(root,material(0x90bac0,.19,.45),0,8.77,0,1.02,1.27,1.02);
  round(root,lampGlow,0,8.78,0,.46,.39,.46,false);
  tube(root,ochre,0,9.51,0,1.29,.23,1.29);
  round(root,ochre,0,9.62,0,1.2,.42,1.2);
  colliders.push({x,z,w:4.8,d:4.8,h:9.4});
}
function skyline(parent){
  const random=rng(364);
  const distant=[0xa9a7a6,0xa7b2b5,0x9796a9,0xcbb8ab,0xa9a1a5,0xb8b0a4];
  for(let i=0;i<27;i++){
    // Nordstadt hinter Flughafen und Fort, auf festem Land
    const x=-196+i*8.2;
    const z=(x>-160&&x<-80?-300:-262)-random()*55;
    const h=8+random()*52;
    const w=5+random()*10,d=6+random()*16;
    const color=distant[i%6];
    const root=group(parent,x,0,z);
    const front=facadeWall(root,w,h,Math.max(2,Math.round(h/5)),color,i);
    front.position.z=d/2+.025;
    box(root,material(color),0,h/2,0,w,h,d,false);
    colliders.push({x,z,w,d,h,far:true});
    if(i%4===0)box(root,concrete,0,h+.6,0,w*.71,1.2,d*.58,false);
  }
}
function village(parent,id){
  const harbor=id==='harbor';
  photoFloor(parent,'grass',harbor?0x9e9d6e:0xa2a466,-14,3,145,242,13,.9,-.09);
  water(parent,92,3,63,247);
  photoFloor(parent,'pavement',0xb09d81,23,6,71,221,10,.89,-.073);
  road(parent,'z',0,-108,99,12.6);
  for(const z of [-53,-20,43,78])road(parent,'x',z,-76,57,11.5);
  const random=rng(harbor?45:558);
  for(const x of [-35,-19,15,31,47])for(const z of [-82,-63,-36,-4,14,29,61,91]){
    const h=4.7+random()*5.6;
    if((x===15||x===31)&&z===29)continue;
    building(parent,{x,z,w:8+random()*4,d:8+random()*4,h,color:streetColors[Math.floor(random()*streetColors.length)],seed:Math.round(random()*85),roofed:true,front:x>0?'w':'e',
      store:x===15&&z===14?(harbor?'CORAL CAFÉ':'SIERRA CAFÉ'):x===-19&&z===14?'TALLER':''});
  }
  for(let z=-101;z<101;z+=9){
    if(roads.zs.some(n=>Math.abs(n-z)<7.5))continue;
    for(const x of [-8.5,8.5,53.3])palm(parent,x,z,.83+random()*.5,Math.round(random()*200));
    if(z%2===0)lamp(parent,8,z,Math.PI);
  }
  for(const x of [-4.7,4.7])tube(parent,rail,x,2.6,gate.z-1,.076,5.2,.076);
  sign(parent,'KÜSTENSTRASSE',0,5.1,gate.z-1,8,1.5,Math.PI,{ink:'#ffe3b0',bg:'#30444b',size:45});
  if(harbor){
    for(let z=-65;z<=45;z+=24){
      const surface=box(parent,painted(0xb7a791,'roof',3,2),63,0,z,15,.24,3.2);
      surface.receiveShadow=true;
      for(const x of [56.5,69.6])for(const side of [-1,1])tube(parent,rail,x,-.02,z+side*1.2,.12,1.1,.12);
    }
  }else{
    for(let i=0;i<9;i++){
      const peak=new T.Mesh(new T.ConeGeometry(20+random()*34,26+random()*43,5),material(0x7d917f));
      peak.position.set(-80+i*15,5+random()*3,-135-random()*23);parent.add(peak);
    }
  }
}

// ---------------------------------------------------------------------------
// Umland und neue Stadtteile: Las Colinas (Westen), Kunsthallen (Norden),
// Barrio Sol (Süden) und Sonnenstrand (Osten). Die Stadt liegt dadurch in einer
// Landschaft mit Hügeln, Wald und Strand statt auf einer Platte im Meer.
// ---------------------------------------------------------------------------
export const districtLand=[
  {x:-145,z:20,w:90,d:250},   // Las Colinas: x -190..-100, z -105..145 (überlappt Innenstadt)
  {x:-149,z:-141,w:82,d:82},  // Kunsthallen: x -190..-108, z -182..-100 (überlappt Flughafen)
  {x:-65,z:180,w:190,d:70},   // Barrio Sol: x -160..30, z 145..215
  {x:70,z:167,w:84,d:40},     // Sonnenstrand: x 28..112, z 147..187
];
export const districtRoads=[];
export const galleryDoor={x:-141.8,z:-158,label:'Galerie Nord',icon:'pin'};
export const warehouseDock={x:-160.6,z:-115,label:'Lagerhalle 3',icon:'package'};
export const plazaMarket={x:-95,z:170,label:'Plaza del Sol',icon:'shop'};
export const villaMontana={x:-161.2,z:130,label:'Villa Montaña',icon:'house'};
export const lifeguardTower={x:86,z:176,label:'Rettungsturm 2',icon:'pin'};
const floorRects=[[-104,31.5,-109,149],[45.5,71.7,-109,149],[-109,21,-245,-99],[-155,-85,-269,-181]];
const flatRects=[[-200,-100,-188,150],[-168,30,143,222],[-205,21,-372,-96],...floorRects];
const pond={x:-122,z:11,w:18,d:11};
let hills=null;
// Höhe des Geländes an einer Stelle (wie das Netz, bilinear zwischen den Rasterpunkten)
function hillHeight(x,z){
  if(!hills||x<=hills.x0||x>=hills.x1||z<=hills.z0||z>=hills.z1)return null;
  const gx=(x-hills.x0)/hills.step,gz=(z-hills.z0)/hills.step;
  const ix=Math.floor(gx),iz=Math.floor(gz),fx=gx-ix,fz=gz-iz,c=hills.cols,h=hills.heights,i=iz*c+ix;
  return (h[i]*(1-fx)+h[i+1]*fx)*(1-fz)+(h[i+c]*(1-fx)+h[i+c+1]*fx)*fz;
}
function onHills(x,z,r){
  const y=hillHeight(x,z);
  if(y===null||y<-.12||x<hills.x0+8||z<hills.z0+8||z>hills.z1-8)return false;
  const slope=Math.hypot(hillHeight(x+1.5,z)-hillHeight(x-1.5,z),hillHeight(x,z+1.5)-hillHeight(x,z-1.5))/3;
  if(slope>1)return false;
  const cell=hills.trees.get(`${Math.floor(x/8)}:${Math.floor(z/8)}`);
  return !cell?.some(([tx,tz,radius])=>Math.hypot(x-tx,z-tz)<radius+r);
}
const rectGap=(x,z,[x0,x1,z0,z1])=>Math.hypot(Math.max(x0-x,0,x-x1),Math.max(z0-z,0,z-z1));
function hash2(x,z){
  const s=Math.sin(x*127.1+z*311.7)*43758.5453;
  return s-Math.floor(s);
}
function noise2(x,z){
  const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz;
  const u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
  const a=hash2(ix,iz),b=hash2(ix+1,iz),c=hash2(ix,iz+1),d=hash2(ix+1,iz+1);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
const fbm=(x,z)=>noise2(x/90,z/90)*.55+noise2(x/37,z/37)*.3+noise2(x/13,z/13)*.15;
function terrainHeight(x,z){
  if(floorRects.some(r=>rectGap(x,z,r)===0))return -.3;
  const p=rectGap(x,z,[pond.x-pond.w/2,pond.x+pond.w/2,pond.z-pond.d/2,pond.z+pond.d/2]);
  if(p<4)return -.95+p/4*.86;
  const gap=Math.min(...flatRects.map(r=>rectGap(x,z,r)));
  if(gap===0)return -.09;
  const t=gap/55,ramp=t*t/(1+t*t); // beginnt flach, damit man vom Stadtrand in die Hügel gehen kann
  const hills=ramp*(14+fbm(x,z)*42)+Math.max(0,gap-160)*.2+fbm(x+400,z)*gap*.025;
  const shore=clamp((x-12)/18,0,1);
  return -.09+hills*(1-shore)-1.4*shore*Math.min(1,gap/14);
}
function terrain(parent){
  const x0=-582,x1=30,z0=-580,z1=440,step=4; // Ausdehnung muss durch step teilbar sein
  const geometry=new T.PlaneGeometry(x1-x0,z1-z0,(x1-x0)/step,(z1-z0)/step);
  geometry.rotateX(-Math.PI/2);
  geometry.translate((x0+x1)/2,0,(z0+z1)/2);
  const position=geometry.attributes.position;
  const cols=(x1-x0)/step+1,heights=new Float32Array(position.count);
  for(let i=0;i<position.count;i++){
    const y=terrainHeight(position.getX(i),position.getZ(i));
    position.setY(i,y);
    heights[Math.round((position.getZ(i)-z0)/step)*cols+Math.round((position.getX(i)-x0)/step)]=y;
  }
  hills={x0,z0,x1,z1,step,cols,heights,trees:new Map()};
  geometry.computeVertexNormals();
  const normal=geometry.attributes.normal,tint=new Float32Array(position.count*3);
  const flat=new T.Color(0x9b997d),meadow=new T.Color(0x8d9a62),woods=new T.Color(0x67784a),rock=new T.Color(0x9c958a),sand=new T.Color(0xd8c79f);
  const c=new T.Color();
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    c.copy(flat).lerp(meadow,clamp(y/3,0,1)).lerp(woods,clamp((y-8)/25,0,1)*(.4+fbm(x,z)*.6));
    c.lerp(rock,clamp((1-normal.getY(i)-.13)*4,0,1)*.85);
    if(y<-.2&&y>-1.6&&x>-200)c.lerp(sand,.8);
    c.multiplyScalar(.93+noise2(x/6,z/6)*.14);
    tint.set([c.r,c.g,c.b],i*3);
  }
  geometry.setAttribute('color',new T.BufferAttribute(tint,3));
  const mat=painted(0xffffff,'grass',(x1-x0)/13,(z1-z0)/13,.97);
  mat.vertexColors=true;
  const ground=new T.Mesh(geometry,mat);
  ground.receiveShadow=true;
  parent.add(ground);
  water(parent,pond.x,pond.z,pond.w+3,pond.d+3);
  colliders.push({x:pond.x,z:pond.z,w:pond.w-1,d:pond.d-1,h:.1,pond:true});
  forest(parent);
}
function treeGeometry(kind){
  const parts=[];
  const add=(geometry,color,x,y,z,sx,sy,sz)=>{
    const g=geometry.toNonIndexed();g.deleteAttribute('uv');
    g.scale(sx,sy,sz);g.translate(x,y,z);
    const shade=new T.Color(color),list=[];
    for(let i=0;i<g.attributes.position.count;i++){
      const k=.84+hash2(i,kind.length)*.3;list.push(shade.r*k,shade.g*k,shade.b*k);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(list,3));
    parts.push(g);
  };
  if(kind==='pine'){
    add(new T.CylinderGeometry(.16,.24,1,6),0x5e4a3a,0,2,0,1,4,1);
    for(const [y,r,h] of [[3.4,2.2,3.2],[5.1,1.7,2.8],[6.6,1.1,2.4]])add(new T.ConeGeometry(1,1,7),0x3f5a3c,0,y,0,r,h,r);
  }else if(kind==='palm'){
    for(let i=0;i<6;i++)add(new T.CylinderGeometry(.13,.15,.95,6),0x80715c,.09*i*i/6,.47+i*.9,0,1,1,1);
    const leaves=palmGeometries[0].clone();leaves.translate(.56,5.45,0);parts.push(leaves);
  }else{
    add(new T.CylinderGeometry(.18,.28,1,6),0x5f4b3b,0,1.4,0,1,2.8,1);
    for(const [x,y,z,r] of [[0,3.9,0,2.1],[1,3.2,.6,1.5],[-.9,3.4,-.5,1.6],[.2,4.7,-.4,1.4]])
      add(new T.IcosahedronGeometry(1,1),kind==='olive'?0x7d8a5d:0x58723f,x,y,z,r,r*.82,r);
  }
  const merged=mergeGeometries(parts);
  merged.computeVertexNormals();
  return merged;
}
const treeKinds=['broad','olive','pine','palm'].map(kind=>({kind,geometry:treeGeometry(kind)}));
for(const tree of treeKinds)detailGeometry.add(tree.geometry);
function forest(parent){
  const random=rng(911);
  const spots=new Map(treeKinds.map(tree=>[tree.kind,[]]));
  for(let x=-560;x<26;x+=7)for(let z=-560;z<430;z+=7){
    const px=x+random()*6,pz=z+random()*6;
    const gap=Math.min(...flatRects.map(r=>rectGap(px,pz,r)));
    if(gap<5)continue;
    const y=terrainHeight(px,pz);
    if(y<.4)continue;
    const density=fbm(px*1.7,pz*1.7);
    if(density<.42+Math.min(.25,gap/900)||random()>.75)continue;
    const kind=gap<26&&random()<.5?'palm':y>34?'pine':density>.62?'broad':random()<.5?'olive':'broad';
    const scale=.75+random()*.7;
    spots.get(kind).push([px,y-.15,pz,scale,random()*6.3]);
    const key=`${Math.floor(px/8)}:${Math.floor(pz/8)}`;
    if(!hills.trees.has(key))hills.trees.set(key,[]);
    hills.trees.get(key).push([px,pz,(kind==='pine'?.24:.28)*scale+.05]);
  }
  // Sparsam: Wald in Kacheln aufteilen (nur sichtbare werden gezeichnet), keine Baumschatten
  const matrix=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
  for(const {kind,geometry} of treeKinds){
    const tiles=new Map();
    for(const tree of spots.get(kind)){
      const key=`${Math.floor(tree[0]/120)}:${Math.floor(tree[2]/120)}`;
      if(!tiles.has(key))tiles.set(key,[]);
      tiles.get(key).push(tree);
    }
    for(const list of tiles.values()){
      const trees=new T.InstancedMesh(geometry,palmMaterial,list.length);
      list.forEach(([x,y,z,s,a],i)=>trees.setMatrixAt(i,matrix.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(up,a),new T.Vector3(s,s,s))));
      trees.receiveShadow=true;
      trees.computeBoundingSphere();
      parent.add(trees);
    }
  }
}
function districtRoad(parent,axis,at,start,end,width,cross){
  road(parent,axis,at,start,end,width,cross);
  const along=(start+end)/2,L=end-start;
  districtRoads.push(axis==='z'?{x:at,z:along,w:width,d:L}:{x:along,z:at,w:L,d:width});
}
function hedge(parent,x,z,w,d){
  box(parent,material(0x56704a,.97),x,.55,z,w,1.1,d);
  colliders.push({x,z,w,d,h:1.1});
}
function villa(parent,x,z,seed,front,{w=12,d=11,color,store=''}={}){
  const random=rng(seed);
  const h=[8,11,15,19,24,29][Math.floor(random()*6)]+random()*3;
  w=11.2+random()*4;d=10.5+random()*3.5;
  building(parent,{x,z,w,d,h,color:color??streetColors[seed%streetColors.length],seed,front,brick:seed%5===0,store});
  const side=front==='e'?-1:1;
  const pool=group(parent,x+side*(w/2+5.2),.0,z+(random()-.5)*3);
  box(pool,material(0xe6dccb,.7),0,.08,0,5.6,.16,8.4,false);
  box(pool,material(0x4fb7c4,.12,.2),0,.12,0,4.6,.1,7.4,false);
  colliders.push({x:pool.position.x,z:pool.position.z,w:5.6,d:8.4,h:.2});
  for(const dz of [-1,1])palm(parent,x+side*(w/2+9.4),z+dz*(d/2+1),.8+random()*.35,seed+dz);
  for(const dz of [-1,1])if(addStreetModel(parent,random()<.5?'shrub':'shrub2',x-side*(w/2+1.3),0,z+dz*(d/2-1.4),1+random()*.4,seed*dz))
    contactShadow(parent,x-side*(w/2+1.3),.02,z+dz*(d/2-1.4),1.4,1.4);
}
function warehouse(parent,x,z,w,d,h,seed,front,store=''){
  building(parent,{x,z,w,d,h,color:[0xb9806a,0x9d6b5c,0xc09276][seed%3],seed,front,brick:true,store});
  const side=front==='w'?-1:1;
  const door=group(parent,x+side*(w/2+.1),0,z-d*.3,side*Math.PI/2);
  box(door,material(0x4b5257,.6,.3),0,1.9,0,4.6,3.8,.12);
  for(let y=.3;y<3.7;y+=.32)box(door,material(0x666e72,.5,.35),0,y,.08,4.5,.06,.04,false);
}
function marketStall(parent,x,z,a,seed){
  const root=group(parent,x,0,z,a);
  const awning=[0xe65f5c,0xf2b134,0x2a9d8f,0x4f7cac,0xf4a5ae][seed%5];
  box(root,material(0x8a6a4f,.8),0,.85,0,2.6,.12,1.3);
  for(const [sx,sz] of [[-1.2,-.55],[1.2,-.55],[-1.2,.55],[1.2,.55]])tube(root,rail,sx,1.15,sz,.06,2.3,.06);
  const roof=box(root,material(awning,.75),0,2.35,0,2.9,.08,1.7);roof.rotation.x=.12;
  const goods=[0xe94f37,0xf6c344,0x7dbb4a,0xf08a24];
  for(let i=0;i<6;i++)round(root,material(goods[(i+seed)%4],.7),-1+i*.4,1.02,(i%2-.5)*.4,.22,.18,.22);
  colliders.push({x,z,w:2.8,d:1.6,h:2.4});
}
function fountain(parent,x,z){
  const root=group(parent,x,0,z);
  tube(root,material(0xe6dccb,.6),0,.3,0,4.2,.6,4.2);
  tube(root,material(0x4fb7c4,.1,.2),0,.58,0,3.8,.05,3.8,false);
  tube(root,material(0xe6dccb,.6),0,1.3,0,.5,2.2,.5);
  tube(root,material(0xe6dccb,.6),0,2.4,0,1.6,.2,1.6);
  colliders.push({x,z,w:4.4,d:4.4,h:1});
}
function lifeguard(parent,x,z,seed){
  const root=group(parent,x,0,z,Math.PI);
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])tube(root,material(0xd9d2c3),sx*.9,1.1,sz*.9,.12,2.2,.12);
  box(root,material(0xe8584f,.7),0,2.9,0,2.6,1.4,2.4);
  box(root,material(0xf2efe6,.6),0,3.75,0,3,.18,2.8);
  box(root,material(0xd9d2c3),0,.9,1.8,1.2,.08,2.2).rotation.x=-.75;
  sign(root,`TURM ${seed}`,0,2.9,1.22,1.6,.42,0,{ink:'#ffffff',bg:'#c43b3b',size:52});
  colliders.push({x,z,w:2.2,d:2.2,h:3});
}
function umbrella(parent,x,z,seed){
  const colors=[0xf25c54,0xf7b267,0x6fbfbf,0xf4f1de,0x7e9cd8];
  const root=group(parent,x,0,z,seed);
  tube(root,material(0xe9e4d8),0,1.2,0,.05,2.4,.05);
  const top=new T.Mesh(new T.ConeGeometry(1.5,.5,8),material(colors[seed%5],.8));
  top.position.y=2.4;top.castShadow=true;root.add(top);
  for(const s of [-1,1]){
    const lounger=box(root,material(0xf4f1de,.8),s*1.1,.28,.6,.62,.08,1.9);
    lounger.rotation.x=-.08;
  }
}
function beach(parent){
  const x0=24,x1=150,z0=144,z1=236;
  const geometry=new T.PlaneGeometry(x1-x0,z1-z0,63,46);
  geometry.rotateX(-Math.PI/2);geometry.translate((x0+x1)/2,0,(z0+z1)/2);
  const position=geometry.attributes.position;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i);
    const t=Math.max(0,(z-176)/22,(x-104)/24)+Math.sin(x*.13)*.06;
    position.setY(i,.04-t*.75-Math.max(0,t-1)*.8+Math.max(0,(30-x)/6)*.2);
  }
  geometry.computeVertexNormals();
  const sand=painted(0xfff4e0,'sand',(x1-x0)/6,(z1-z0)/6,.97);
  const mesh=new T.Mesh(geometry,sand);mesh.receiveShadow=true;parent.add(mesh);
  water(parent,180,236,300,160);
  box(parent,concrete,37.9,-.1,147.4,16.6,.6,1.2);
  const wood=painted(0xa77d58,'roof',2,12,.9);
  box(parent,wood,70,.12,153.5,84,.14,4);
  surfaces.push({x:70,z:153.5,w:84,d:4,y:.19});
  for(let x=32;x<=110;x+=11)palm(parent,x,150.4,.85+(x%3)*.1,x);
  for(let x=40;x<=104;x+=8)umbrella(parent,x,166+((x/8)%2)*5,x);
  for(const [x,n] of [[56,1],[86,2]])lifeguard(parent,x,176,n);
  const net=group(parent,100,0,163);
  for(const s of [-1,1])tube(net,rail,s*4,1.25,0,.07,2.5,.07);
  box(net,material(0xf4f1de),0,2.25,0,8,.8,.03,false);
}
function buildDistricts(parent){
  // Westen und Norden: Colinas-Allee
  districtRoad(parent,'z',-150,-168,197.4,15.1,[-53,-20,43,78,190]);
  for(const z of roads.zs)districtRoad(parent,'x',z,-157.5,-102,14.8,[-150]);
  // Süden: Calle Sol und Verlängerung der Nord-Süd-Strassen
  districtRoad(parent,'x',190,-157.5,22,14.8,[-150,-39,0]);
  districtRoad(parent,'z',-39,106,197.4,15.1,[190]);
  districtRoad(parent,'z',0,143,197.4,15.1,[190]);
  for(const x of [-150,-39,0])crosswalk(parent,x,190-5.6);
  for(let z=-160;z<190;z+=15){
    if([...roads.zs,190].some(c=>Math.abs(c-z)<8))continue;
    lamp(parent,-159.2,z,0);lamp(parent,-140.8,z+7,Math.PI);
  }
  // Las Colinas: Villen am Hang, Westpark mit Teich
  const lots=[[-92,'w'],[-73,'w'],[-36.5,'e'],[-2,'e'],[22,'e'],[60.5,'w'],[60.5,'e'],[96,'w'],[96,'e'],[114,'w'],[114,'e'],[150,'w'],[150,'e'],[-92,'e'],[-73,'e']];
  lots.forEach(([z,front],i)=>villa(parent,front==='w'?-131:-169,z,i*7+3,front));
  const park=group(parent,-122,0,11);
  for(const [x,z,s] of [[-14,-17,1.1],[13,-16,1],[-15,18,1.2],[14,17,.9],[0,-19,1.05]])palm(park,x,z,s,x*z);
  for(const [x,z] of [[-9,-10],[9,10],[-12,8],[10,-11]])if(addStreetModel(park,'bench',x,0,z,1,Math.atan2(x,z)+Math.PI))contactShadow(park,x,.02,z,1.2,2);
  for(let i=0;i<14;i++){
    const a=i/14*Math.PI*2;
    if(addStreetModel(park,i%2?'shrub':'shrub2',Math.cos(a)*13.5,0,Math.sin(a)*9.5,1.1+(i%3)*.2,i))contactShadow(park,Math.cos(a)*13.5,.02,Math.sin(a)*9.5,1.4,1.4);
  }
  sign(parent,'WESTPARK',-137.5,2,11,4,.8,Math.PI/2,{ink:'#f3ead0',bg:'#3f5a44',size:52});
  for(const x of [-137.5])for(const dz of [-1.9,1.9])tube(parent,rail,x,1,11+dz,.06,2,.06);
  // Kunsthallen: Lagerhallen mit Wandbildern
  warehouse(parent,-131,-115,22,18,16,1,'w');
  warehouse(parent,-171,-115,20,17,13,5,'e','LAGER 3');
  warehouse(parent,-171,-162,22,20,19,6,'e');
  const plaza=group(parent,-150,0,-178);
  photoFloor(plaza,'pavement',0xc9b69e,0,0,26,8,6,.85,.03);
  for(let i=0;i<3;i++){
    const piece=box(plaza,material([0xff6f91,0xffc75f,0x00c9a7][i],.5,.2),-3+i*3,1.5+i*.4,0,1.2,3+i*.8,1.2);
    piece.rotation.y=i*.6;
  }
  colliders.push({x:-150,z:-178,w:9,d:2,h:4});
  // Barrio Sol: bunte Häuserzeilen, Plaza del Sol mit Markt
  const sol=[0xf2a65a,0x7fc8c0,0xf4d35e,0xe58f9e,0x9bc1e5,0xb8e0a6,0xf6bd9c];
  const shopsAt=new Set(['-119.5:172','-64.5:172','-94.5:207','-69.5:207']);
  const row=(from,to,z,front,seed)=>{
    for(let x=from,i=0;x<to;x+=12.5,i++){
      if(!shopsAt.has(`${x}:${z}`))building(parent,{x,z,w:11+((i+seed)%3)*.5,d:10.5+((i*5+seed)%3)*.5,h:[8,22,13,27,10,18,31][(i*3+seed)%7],color:sol[(i+seed)%sol.length],seed:seed+i,front,brick:(i+seed)%6===0});
      const awning=box(parent,material(sol[(i+seed+3)%sol.length],.8),x,3.3,z+(front==='s'?6.4:-6.4),7,.12,1.8);
      awning.rotation.x=front==='s'?.25:-.25;
    }
  };
  row(-132,-111,172,'s',2);row(-77,-55,172,'s',5);
  row(-132,-55,207,'n',8);row(-18.6,-18,207,'n',3);
  const plazaFloor=photoFloor(parent,'pavement',0xe0c49a,-95,168,32,20,5,.85,.03);
  plazaFloor.receiveShadow=true;
  fountain(parent,-95,166);
  for(let i=0;i<6;i++)marketStall(parent,-108+i*5.2,i%2?159.5:174.5,i%2?0:Math.PI,i);
  for(const [x,z] of [[-110,160],[-80,160],[-110,176],[-80,176]])palm(parent,x,z,1,x+z);
  // Sonnenstrand
  beach(parent);
}

export function newWorld(scene,id){
  const root=group(scene);
  colliders.length=0;surfaces.length=0;waterMats.length=0;hills=null;
  if(id==='coast')coastal(root);else village(root,id);
  if(simpleLighting)bakedShadows(root);
  batchTown(root);
  return root;
}
function bakedShadows(root){
  const corners=[];
  for(const {x,z,w,d,h} of colliders){
    const a=[x-w/2,.186,z-d/2],b=[x+w/2,.186,z-d/2];
    const c=[x+w/2,.186,z+d/2],dx=h*.79,dz=-h*.47;
    const a2=[a[0]+dx,a[1],a[2]+dz],b2=[b[0]+dx,b[1],b[2]+dz],c2=[c[0]+dx,c[1],c[2]+dz];
    corners.push(...a,...b,...b2,...a,...b2,...a2,...b,...c,...c2,...b,...c2,...b2);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(corners,3));
  const shadow=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x30273d,transparent:true,opacity:.155,depthWrite:false,side:T.DoubleSide}));
  root.add(shadow);
}
function batchTown(root){
  root.updateMatrixWorld(true);
  const batches=new Map();
  const reusable=new Set([boxUnit,planeUnit,cylinder,sphere,...palmGeometries]);
  root.traverse(node=>{
    if(!node.isMesh||(!reusable.has(node.geometry)&&!node.userData.coastalProp))return;
    const x=simpleLighting?0:Math.floor(node.matrixWorld.elements[12]/48);
    const z=simpleLighting?0:Math.floor(node.matrixWorld.elements[14]/48);
    const key=`${x}:${z}:${node.geometry.id}:${node.material.id}:${node.castShadow}`;
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push(node);
  });
  for(const batch of batches.values()){
    if(batch.length<3)continue;
    const sample=batch[0];
    const instances=new T.InstancedMesh(sample.geometry,sample.material,batch.length);
    instances.castShadow=sample.castShadow;instances.receiveShadow=true;
    for(const [index,mesh] of batch.entries()){
      instances.setMatrixAt(index,mesh.matrixWorld);
      mesh.removeFromParent();
    }
    instances.computeBoundingSphere();
    root.add(instances);
  }
}
export function worldHeight(x,z){
  let y=0;
  for(const p of surfaces)if(Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)y=Math.max(y,p.y);
  const ground=hillHeight(x,z);
  return ground!==null&&ground>y?ground:y;
}
export function canMove(id,x,z,r=.4){
  if(id==='coast'){
    const onDock=docks.some(dock=>covers(dock,x,z,-.15));
    const onQuay=x>70.5&&x<81.25&&Math.abs(z-130)<9.15;
    const inTown=z>-103&&z<148&&x>-101&&x<71.45&&
      (x<=30.05||x>=45.75||bridgePositions.some(bridgeZ=>Math.abs(z-bridgeZ)<8.4));
    if(!(inTown||districtLand.some(rect=>covers(rect,x,z))||onHills(x,z,r)||onDock||onQuay||onIsland(x,z)||covers(airfieldBounds,x,z,-.12)||covers(baseBounds,x,z,-.12)))return false;
  }else if(x<-73||x>57.5||z<-103||z>98)return false;
  return !colliders.some(p=>Math.abs(x-p.x)<p.w/2+r&&Math.abs(z-p.z)<p.d/2+r);
}
export function onRunway(x,z){
  return covers(runway,x,z,-.9)||covers(baseRunway,x,z,-.9);
}
export function canSail(x,z,r=.56){
  return x>71.75+r&&x<192-r&&z>-132+r&&z<153-r&&!onIsland(x,z)&&
    !onIsland(x+r,z)&&!onIsland(x-r,z)&&!onIsland(x,z+r)&&!onIsland(x,z-r)&&
    !covers(cargoShip,x,z,r)&&!covers({x:75.9,z:130,w:10.8,d:19},x,z,r)&&
    !docks.some(dock=>covers(dock,x,z,r));
}
export function worldRects(){return colliders;}
export function updateWorld(t){
  for(const n of waterMats){n.offset.x=t*.017;n.offset.y=-t*.011;}
}
export function disposeWorld(root){
  const liveGeometry=new Set([boxUnit,planeUnit,sphere,cylinder,capsule,...detailGeometry,...palmGeometries,...streetGeometry]);
  const liveMaterial=new Set([...colors.values(),...windowCache.values(),palmMaterial,lampGlow,redGlow,aquaGlow,whiteLamp,tailLight,
    softContact,warmPool,tire,metal,windowGlass,bumper,...modelMaterials,...streetMaterials]);
  const liveTextures=new Set([...textureCache.values(),...detailTextures,...streetTextures,...[...windowCache.values()].map(mat=>mat.map)]);
  const geometries=new Set(),materials=new Set();
  root.traverse(node=>{
    if(!node.isMesh)return;
    if(node.isInstancedMesh)node.dispose();
    if(!liveGeometry.has(node.geometry))geometries.add(node.geometry);
    if(!liveMaterial.has(node.material))materials.add(node.material);
  });
  for(const geo of geometries)geo.dispose();
  for(const mat of materials){
    for(const tex of [mat.map,mat.normalMap,mat.roughnessMap])if(tex&&!liveTextures.has(tex))tex.dispose();
    mat.dispose();
  }
  root.removeFromParent();
}
export function setupScene(renderer,lightweight=false){
  simpleLighting=lightweight;
  const scene=new T.Scene();
  scene.background=new T.Color(0xa9c8e4);
  scene.fog=new T.FogExp2(0xbfd3e3,.003);
  scene.add(new T.HemisphereLight(0xd6e9ff,0x9c8f7d,lightweight?1.9:1.25));
  const sun=new T.DirectionalLight(0xfff0d8,lightweight?2.8:3.6);
  const sunOffset=new T.Vector3(-47,34,27);
  sun.position.copy(sunOffset);
  sun.target.position.set(1,0,4);
  sun.castShadow=true;
  sun.shadow.mapSize.set(lightweight?1024:4096,lightweight?1024:4096);
  sun.shadow.camera.left=-54;sun.shadow.camera.right=54;sun.shadow.camera.top=54;sun.shadow.camera.bottom=-54;
  sun.shadow.camera.far=178;sun.shadow.normalBias=.058;sun.shadow.bias=-.00016;sun.shadow.radius=1.4;
  scene.add(sun,sun.target);
  scene.userData.sun=sun;
  scene.userData.sunOffset=sunOffset;
  if(lightweight){
    textureLoader.load('assets/3d/miami-sky.jpg',jpg=>{
      jpg.mapping=T.EquirectangularReflectionMapping;
      jpg.colorSpace=T.SRGBColorSpace;
      scene.background=jpg;scene.backgroundRotation.y=1.25;
    });
  }else new RGBELoader().load('assets/3d/miami-sky.hdr',hdr=>{
    hdr.mapping=T.EquirectangularReflectionMapping;
    scene.background=hdr;scene.backgroundIntensity=.95;scene.backgroundBlurriness=0;scene.backgroundRotation.y=1.25;
    const pmrem=new T.PMREMGenerator(renderer);
    scene.environment=pmrem.fromEquirectangular(hdr).texture;
    scene.environmentIntensity=.75;
    scene.environmentRotation.y=1.25;
    pmrem.dispose();
  },undefined,()=>{});
  return scene;
}
export function placeSunShadows(scene,x,z){
  const {sun,sunOffset}=scene.userData;
  sun.target.position.set(Math.round(x/8)*8,0,Math.round(z/8)*8);
  sun.position.copy(sun.target.position).add(sunOffset);
}
const tire=material(0x262328,.96),metal=material(0xb0b5b9,.31,.62);
const windowGlass=new T.MeshStandardMaterial({color:0x3d5664,roughness:.06,metalness:.72});
const bumper=material(0x343840,.69);
const whiteLamp=new T.MeshStandardMaterial({color:0xfff5de,emissive:0xffe8bc,emissiveIntensity:.64,roughness:.28});
const tailLight=new T.MeshStandardMaterial({color:0xc73e54,emissive:0xc21e31,emissiveIntensity:.52,roughness:.29});
const smokedChrome=material(0x777883,.35,.49);
const amberLamp=new T.MeshBasicMaterial({color:0xf5a36a});
const cabGlass=new T.MeshStandardMaterial({color:0x56707f,vertexColors:true,roughness:.05,metalness:.7});
const carShell=new Map();
const carPaint=new Map();
const tireProfile=[[.259,-.15],[.376,-.165],[.413,-.149],[.433,-.107],[.443,-.066],[.443,.066],[.431,.114],[.411,.149],[.378,.167],[.26,.15]];
const tireGeometry=new T.LatheGeometry(tireProfile.map(([x,y])=>new T.Vector2(x,y)),36);
detailGeometry.add(tireGeometry);
modelMaterials.add(cabGlass);
modelMaterials.add(amberLamp);
function shellOf(profile){
  if(carShell.has(profile))return carShell.get(profile);
  const sporty=profile==='sport';
  const van=profile==='van';
  const contours=loft([
    [-2.29,.68,.159,.666],[-2.19,.855,.227,.70],[-2.04,.951,.297,.717],[-1.37,1.008,.31,.725],
    [-.7,.974,.331,.732],[.05,.944,.332,.724],[.92,.957,.328,.723],[1.41,1.006,.319,.724],
    [1.99,.944,.269,.705],[2.17,.821,.201,.69],[2.235,.718,.166,.675],
  ],{segments:28,exponent:.49,subdivisions:3,shade:(a,z)=>{
    const upper=.83+Math.max(0,Math.sin(a))*.17;
    const cool=z>.9?.98:1;
    return [upper,upper*cool,upper];
  }});
  const height=van?1.87:sporty?1.48:1.64;
  const glass=loft([
    [1.02,.86,van?1.61:1.22,.10],
    [1.15,.825,van?1.40:1.02,.12],
    [height-.155,van?.791:.687,van?1.23:.735,.20],
    [height-.05,van?.759:.643,van?1.18:.65,.23],
    [height,.58,van?1.12:.57,.23],
  ],{axis:'y',segments:30,exponent:.47,shade:(a,y)=>{
    const line=Math.max(0,Math.sin(a*2+.6))*.16;
    const top=(y-1)*.66;
    return [.36+top+line,.48+top+line,.55+top+line];
  }});
  const roof=loft([
    [height-.061,van?.767:.656,van?1.174:.662,.231],
    [height+.018,van?.743:.622,van?1.132:.615,.231],
    [height+.061,van?.677:.545,van?1.065:.539,.228],
  ],{axis:'y',segments:28,exponent:.51,shade:()=>[.97,.98,1]});
  const trim=new T.TorusGeometry(.462,.029,6,25,Math.PI);
  for(const geometry of [contours,glass,roof,trim])detailGeometry.add(geometry);
  const bundle={contours,glass,roof,trim,height};
  carShell.set(profile,bundle);
  return bundle;
}
function softPart(parent,mat,x,y,z,w,h,d,corner=.04,shadow=true){
  const mesh=new T.Mesh(smoothBox(w,h,d,corner),mat);
  mesh.position.set(x,y,z);mesh.castShadow=shadow;mesh.receiveShadow=true;parent.add(mesh);
  return mesh;
}
function mergeSolidParts(parent,keep=new Set()){
  const groups=new Map();
  for(const part of parent.children){
    if(!part.isMesh||part.isInstancedMesh||part.material.transparent||keep.has(part))continue;
    const key=`${part.material.id}:${part.castShadow}`;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(part);
  }
  for(const parts of groups.values()){
    if(parts.length<3)continue;
    const element=parts[0];
    const copies=parts.map(part=>{
      part.updateMatrix();
      const geometry=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone();
      const attrs=['position','normal','uv',...(element.material.vertexColors?['color']:[])];
      for(const key of Object.keys(geometry.attributes))if(!attrs.includes(key))geometry.deleteAttribute(key);
      return geometry.applyMatrix4(part.matrix);
    });
    const geometry=mergeGeometries(copies);
    for(const copy of copies)copy.dispose();
    if(!geometry)continue;
    const unified=new T.Mesh(geometry,element.material);
    unified.castShadow=element.castShadow;unified.receiveShadow=true;
    for(const part of parts)part.removeFromParent();
    parent.add(unified);
  }
}
function autoPaint(color){
  const key=`${simpleLighting}:${color}`;
  if(!carPaint.has(key)){
    const surface=simpleLighting
      ?new T.MeshPhongMaterial({color,vertexColors:true,specular:0xd6ccc4,shininess:61})
      :new T.MeshPhysicalMaterial({color,vertexColors:true,roughness:.36,metalness:.45,clearcoat:1,clearcoatRoughness:.06});
    carPaint.set(key,surface);
    modelMaterials.add(surface);
  }
  return carPaint.get(key);
}
function rodBetween(parent,mat,start,end,radius){
  const a=new T.Vector3(...start),b=new T.Vector3(...end);
  const center=a.clone().lerp(b,.5);
  const mesh=tube(parent,mat,center.x,center.y,center.z,radius,a.distanceTo(b),radius,false);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
  return mesh;
}
function detailedWheel(root,x,z,outer){
  const hub=group(root,x,.43,z);
  hub.rotation.z=Math.PI/2;
  const barrel=new T.Mesh(tireGeometry,tire);
  barrel.receiveShadow=true;barrel.castShadow=true;hub.add(barrel);
  tube(hub,bumper,0,outer*.159,0,.309,.067,.309);
  tube(hub,metal,0,outer*.193,0,.285,.033,.285);
  tube(hub,smokedChrome,0,outer*.212,0,.196,.034,.196);
  const spokes=new T.InstancedMesh(boxUnit,metal,7);
  const spoke=new T.Object3D();
  for(let i=0;i<7;i++){
    const a=i*2*Math.PI/7;
    spoke.position.set(Math.cos(a)*.128,outer*.232,Math.sin(a)*.128);
    spoke.rotation.y=-a;
    spoke.scale.set(.196,.024,.038);
    spoke.updateMatrix();spokes.setMatrixAt(i,spoke.matrix);
  }
  hub.add(spokes);
  tube(hub,metal,0,outer*.242,0,.083,.036,.083,false);
  return hub;
}

export function vehicle(parent,data,police=false){
  const paint=autoPaint(data.color);
  const profile=data.van?'van':data.id==='sport'||data.id==='coral'?'sport':data.id==='compact'?'compact':'saloon';
  const shape=shellOf(profile);
  const root=group(parent,data.x||0,.01,data.z||0,-(data.a||0));
  const body=group(root);
  const length=profile==='compact'?.87:profile==='van'?1.04:1;
  body.scale.z=length;
  contactShadow(root,0,.038,.035,2.52,5.2*length);
  solid(body,shape.contours,paint,0,0,0,1,1,1);
  solid(body,shape.glass,cabGlass,0,0,0,1,1,1,false);
  solid(body,shape.roof,paint,0,0,0,1,1,1);
  softPart(body,bumper,0,.525,-2.14,1.91,.17,.30,.053);
  softPart(body,bumper,0,.52,2.12,1.90,.18,.28,.053);
  softPart(body,smokedChrome,0,.635,-2.27,1.36,.16,.057,.054);
  softPart(body,bumper,0,.635,-2.316,1.25,.104,.033,.043,false);
  for(let i=-4;i<=4;i++)box(body,smokedChrome,i*.115,.633,-2.344,.018,.082,.015,false);
  softPart(body,bumper,0,.736,2.189,1.69,.164,.105,.039);
  for(const s of [-1,1]){
    softPart(body,smokedChrome,s*.628,.801,-2.157,.494,.246,.11,.066);
    softPart(body,whiteLamp,s*.645,.804,-2.222,.37,.143,.038,.045,false);
    softPart(body,amberLamp,s*.861,.788,-2.128,.082,.10,.045,.028,false);
    softPart(body,tailLight,s*.621,.762,2.263,.432,.123,.062,.035,false);
    softPart(body,redGlow,s*.681,.791,2.296,.233,.028,.015,.01,false);
    softPart(body,smokedChrome,s*.953,1.177,-.81,.255,.107,.203,.051);
    softPart(body,windowGlass,s*1.006,1.173,-.703,.192,.066,.012,.025,false);
    rodBetween(body,smokedChrome,[s*.845,1.069,-1.02],[s*.848,1.07,1.23],.017);
    rodBetween(body,bumper,[s*.944,.454,-.89],[s*.955,.454,.92],.026);
    rodBetween(body,bumper,[s*.973,.52,.38],[s*.937,1.028,.42],.009);
    rodBetween(body,smokedChrome,[s*.828,1.094,.396],[s*.65,shape.height+.013,.45],.023);
    rodBetween(body,smokedChrome,[s*.84,1.098,-.78],[s*.64,shape.height+.007,-.39],.020);
    softPart(body,metal,s*.96,1.012,.72,.026,.035,.16,.012,false);
    softPart(body,metal,s*.948,1.014,.277,.026,.035,.138,.011,false);
    for(const z of [-1.36,1.39]){
      const fender=solid(body,shape.trim,smokedChrome,s*.974,.42,z,1,1,1,false);
      fender.rotation.y=sideAngle(s);
    }
  }
  const plates=[[-2.312,Math.PI],[2.302,0]];
  for(const [z,angle] of plates){
    const plate=sign(body,police?'PBC 07':'PB-196',0,z<0?.532:.715,z,.421,.117,angle,{w:192,h:62,ink:'#263844',bg:'#e5e2c8',size:32});
    plate.material.toneMapped=true;
  }
  const wheels=[];
  for(const s of [-1,1])for(const z of [-1.36,1.39])wheels.push(detailedWheel(root,s*.958,z*length,-s));
  const lights=[];
  if(data.id==='taxi'||data.id==='sun'){
    softPart(body,bumper,0,shape.height+.09,.23,.49,.07,.241,.045);
    softPart(body,amberLamp,0,shape.height+.165,.23,.41,.139,.185,.037);
    sign(body,'TAXI',0,shape.height+.171,.337,.32,.091,0,{w:142,h:43,ink:'#31292a',bg:'#f3bc69',size:34});
  }
  if(police){
    softPart(body,bumper,0,shape.height+.086,.08,1.02,.1,.22,.044);
    lights.push(softPart(body,redGlow,-.34,shape.height+.188,.08,.31,.117,.22,.04));
    lights.push(softPart(body,aquaGlow,.34,shape.height+.188,.08,.31,.117,.22,.04));
    sign(body,'POLIZEI',-.98,.87,-.09,1.35,.24,-Math.PI/2,{ink:'#fff',bg:'#415c80',size:49});
    sign(body,'POLIZEI',.98,.87,-.09,1.35,.24,Math.PI/2,{ink:'#fff',bg:'#415c80',size:49});
  }
  mergeSolidParts(body,new Set(lights));
  return {root,body,wheels,lights};
}
function sideAngle(side){return side*Math.PI/2;}

const tailored=new Map();
function garment(name,sections,segments=16){
  if(!tailored.has(name)){
    const geo=loft(sections,{axis:'y',segments,subdivisions:3,exponent:.82});
    tailored.set(name,geo);
    detailGeometry.add(geo);
  }
  return tailored.get(name);
}
function shaped(parent,name,sections,mat,x=0,y=0,z=0,segments=16){
  const mesh=new T.Mesh(garment(name,sections,segments),mat);
  mesh.position.set(x,y,z);
  mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
  return mesh;
}
function face(parent,skin,hair){
  const head=group(parent,0,1.714,-.012);
  shaped(head,'head',[
    [-.121,.036,.037,-.022],[-.096,.065,.065,-.018],[-.054,.091,.086,-.006],
    [.015,.113,.101,.009],[.075,.118,.108,.009],[.119,.100,.098,.016],[.149,.064,.058,.016],[.157,.018,.018,.016],
  ],skin,0,0,0,24);
  shaped(head,'hair',[
    [.039,.107,.067,.045],[.073,.12,.087,.024],[.111,.116,.101,.015],[.147,.086,.084,.016],[.167,.027,.023,.014],
  ],hair,0,0,0,23);
  for(const side of [-1,1]){
    round(head,skin,side*.113,-.007,.014,.018,.036,.024,false);
    softPart(head,material(0x3e3634),side*.049,.026,-.087,.052,.019,.012,.006,false);
    round(head,material(0x322f35),side*.049,.025,-.099,.009,.008,.004,false);
  }
  round(head,skin,0,-.013,-.099,.021,.027,.039,false);
  softPart(head,material(0x8b685d),0,-.069,-.081,.043,.009,.007,.004,false);
  return head;
}
export function person(parent,options={}){
  const isPolice=options.police;
  const security=options.security;
  const jacket=material(options.coat??(options.player?0x42656b:0x594c4f),.88);
  const cuff=material(isPolice?0x304052:options.player?0x344d56:0x544c50,.88);
  const pants=material(options.pants??0x303847,.89);
  const skin=material(options.skin??0xb48262,.9);
  const shoe=material(0x333136,.74);
  const sole=material(isPolice?0x26323c:0xa29f95,.95);
  const hair=material(options.hair??0x373030);
  const root=group(parent);
  const shade=contactShadow(root,0,.021,-.035,.86,.66);
  const rig=group(root);
  const legs=[];
  const arms=[];
  shaped(rig,'hip',[[.773,.151,.106,.01],[.856,.171,.132,0],[.954,.168,.128,0],[.982,.128,.10,0]],pants);
  shaped(rig,'tailored-jacket',[
    [.901,.165,.112,.01],[.959,.174,.134,.014],[1.065,.181,.136,.008],[1.222,.211,.147,-.005],
    [1.388,.243,.134,.006],[1.47,.212,.122,.006],[1.519,.138,.104,.012],
  ],jacket,0,0,0,22);
  shaped(rig,'neck',[[1.489,.064,.053,-.01],[1.579,.067,.062,-.013],[1.645,.065,.06,-.01]],skin);
  const head=face(rig,skin,hair);
  rodBetween(rig,cuff,[0,.932,-.108],[0,1.448,-.124],.011);
  if(isPolice){
    softPart(head,material(security?0x59634a:0x2e3d4e),0,.148,.001,.259,.087,.251,.045);
    softPart(head,material(0x354660),0,.121,-.109,.227,.033,.14,.021,false);
    softPart(rig,material(security?0x4d5547:0x2b3849),0,1.22,.136,.28,.315,.045,.025);
    softPart(rig,material(0x3b4a56),0,1.028,.025,.338,.083,.255,.024);
    sign(rig,security?'MERIDIAN':'POLIZEI',0,1.32,.169,.225,.071,0,{w:180,h:55,ink:'#ffffff',bg:'#293848',size:36});
  }else if(options.player){
    const strap=material(0x524744);
    const pack=material(0x8e705a);
    const seams=material(0xb9956e,.84);
    const rucksack=group(rig,.094,1.055,.145);
    rucksack.rotation.z=.22;
    softPart(rucksack,pack,0,0,0,.194,.26,.106,.055);
    softPart(rucksack,strap,0,.079,.054,.155,.125,.022,.018);
    softPart(rucksack,seams,0,.021,.076,.14,.019,.018,.012,false);
    softPart(rucksack,material(0xab9a78),0,.044,.07,.036,.047,.028,.006,false);
    rodBetween(rig,strap,[-.161,1.447,.09],[.091,1.161,.188],.023);
    rodBetween(rig,strap,[-.153,1.442,-.09],[.119,1.063,-.119],.022);
    rodBetween(rig,strap,[-.172,1.443,-.093],[-.159,1.466,.091],.021);
    rodBetween(rig,cuff,[-.078,1.488,.093],[-.138,1.458,.076],.043);
    rodBetween(rig,cuff,[.078,1.488,.093],[.138,1.458,.076],.043);
    softPart(rig,material(0xb9a178),-.084,1.298,.149,.037,.046,.008,.006,false);
  }
  for(const side of [-1,1]){
    const leg=group(rig,side*.105,.895,0);
    shaped(leg,'thigh',[
      [-.466,.065,.072,.004],[-.401,.072,.083,.005],[-.301,.077,.089,0],
      [-.182,.086,.103,0],[-.088,.091,.104,.004],[.011,.084,.084,.015],
    ],pants);
    const shin=group(leg,0,-.409,0);
    shaped(shin,'shin',[
      [-.395,.052,.064,.004],[-.331,.059,.066,.003],[-.245,.065,.077,.008],
      [-.132,.069,.078,.009],[-.057,.068,.083,.003],[.026,.066,.079,-.006],
    ],pants);
    softPart(shin,shoe,0,-.393,-.061,.148,.116,.254,.042);
    softPart(shin,sole,0,-.437,-.074,.154,.036,.264,.026,false);
    softPart(shin,pants,0,-.33,.052,.104,.083,.05,.018,false);
    legs.push({leg,shin});
    const arm=group(rig,side*.226,1.42,.006);
    arm.rotation.z=side*.137;
    shaped(arm,'jacket-upper-arm',[
      [-.302,.054,.061,0],[-.246,.062,.069,0],[-.152,.067,.073,0],[-.051,.076,.082,0],[.027,.06,.057,0],
    ],jacket);
    const forearm=group(arm,0,-.269,0);
    shaped(forearm,'jacket-lower-arm',[
      [-.243,.047,.046,-.003],[-.198,.053,.05,-.004],[-.13,.057,.053,0],[-.044,.063,.057,.002],[.027,.057,.052,0],
    ],jacket);
    softPart(forearm,cuff,0,-.221,.002,.096,.058,.095,.024,false);
    round(forearm,skin,0,-.275,-.009,.047,.073,.039);
    round(forearm,skin,side*-.037,-.269,-.024,.016,.036,.023,false);
    arms.push({arm,forearm});
  }
  const gear=group(arms[1].forearm,0,-.245,-.054);
  gear.rotation.x=Math.PI/2;
  const flame=round(gear,lampGlow,0,-.005,-.34,.05,.044,.16,false);
  flame.visible=false;
  mergeSolidParts(head);
  mergeSolidParts(rig);
  return {root,rig,legs,arms,head,gear,flame,shade,at:0,fade:0};
}
const weaponModels=new Map();
const weaponProfiles={
  0:{length:.314,body:0x585d69,trim:0xa5adb8,pistol:true},
  1:{length:.745,body:0x6a5346,trim:0xac855d,twin:true},
  2:{length:.465,body:0x4c6068,trim:0x88aaa8,compact:true},
  3:{length:.816,body:0x555b66,trim:0x959792,optic:true},
  4:{length:.602,body:0x5f5373,trim:0xbf95cc,energy:true},
  7:{length:.682,body:0x526d78,trim:0x9ec5d1,compact:true},
  8:{length:.863,body:0x65705f,trim:0xc5b988,optic:true},
};
function weaponModel(index){
  if(weaponModels.has(index))return weaponModels.get(index);
  const root=group();
  const frame=material(0x292d34,.38,.47),grip=material(0x333036,.91);
  if(index===5){
    for(const side of [-.061,0,.061]){
      tube(root,material(0xa3524e,.81),side,-.008,-.05,.043,.195,.043,false).rotation.x=Math.PI/2;
      tube(root,material(0xce945f,.64),side,-.008,-.149,.041,.023,.041,false).rotation.x=Math.PI/2;
    }
    softPart(root,material(0x5f6259),0,0,-.055,.177,.095,.065,.022,false);
  }else if(index===6){
    round(root,material(0x5d506f,.55,.24),0,-.009,-.071,.096,.107,.128,false);
    softPart(root,frame,0,.029,-.07,.127,.037,.139,.017,false);
    round(root,material(0xe3a76b,.53,.29),0,.063,-.063,.035,.038,.039,false);
  }else{
    const {length,body,trim,pistol,twin,compact,optic,energy}=weaponProfiles[index];
    const receiver=material(body,.38,.46),edge=material(trim,.31,.52);
    const front=-length*.76;
    const upper=length*(pistol?.78:.57);
    const thickness=pistol?.071:energy?.109:.087;
    softPart(root,frame,0,-.018,-upper*.27,thickness,.061,upper,.017,false);
    softPart(root,receiver,0,.024,-upper*.35,thickness*.92,pistol?.063:.103,upper,.023,false);
    softPart(root,edge,0,.064,-upper*.36,thickness*.76,.027,upper*.88,.014,false);
    const handle=softPart(root,grip,0,-.068,.006,thickness*.76,.115,.066,.017,false);
    handle.rotation.x=-.26;
    for(let n=0;n<3;n++)box(root,frame,0,-.076-n*.024,.038-n*.006,thickness*.82,.003,.031,false);
    const loop=new T.Mesh(new T.TorusGeometry(.042,.007,5,15),frame);
    loop.scale.set(.98,.7,1);loop.rotation.y=Math.PI/2;loop.position.set(0,-.059,-.066);root.add(loop);
    detailGeometry.add(loop.geometry);
    if(!pistol){
      softPart(root,receiver,0,.014,.058,thickness*.93,.076,compact?.12:.231,.023,false);
      softPart(root,grip,0,-.006,compact?.122:.187,thickness*.96,.111,.03,.015,false);
      if(!twin){
        const cell=softPart(root,energy?edge:frame,0,-.072,-length*.29,.064,energy?.14:.133,.089,.027,false);
        cell.rotation.x=.26;
      }
    }
    const tubes=twin?[-.026,.026]:[0];
    for(const x of tubes){
      const barrel=tube(root,frame,x,.029,front+upper*.21,.026,upper*.53,.026,false);
      barrel.rotation.x=Math.PI/2;
      const end=tube(root,edge,x,.029,front-.012,.031,.048,.031,false);
      end.rotation.x=Math.PI/2;
      round(root,dark,x,.029,front-.039,.017,.017,.004,false);
    }
    if(!pistol&&!twin){
      softPart(root,receiver,0,.029,front+.107,thickness*.86,.066,.174,.023,false);
      for(let n=0;n<4;n++)box(root,energy?aquaGlow:grip,0,.059,front+.058+n*.024,thickness,.009,.013,false);
    }
    for(const z of [-upper*.26,-upper*.62])box(root,frame,0,.085,z,.038,.018,.026,false);
    if(optic){
      box(root,frame,0,.087,-upper*.35,.041,.046,.083,false);
      tube(root,edge,0,.119,-upper*.37,.032,.13,.032,false).rotation.x=Math.PI/2;
      round(root,cabGlass,0,.119,-upper*.37-.069,.024,.025,.008,false);
    }
  }
  mergeSolidParts(root);
  root.traverse(node=>{if(node.isMesh)detailGeometry.add(node.geometry);});
  weaponModels.set(index,root);
  return root;
}
export function setWeapon(actor,index){
  for(const child of [...actor.gear.children])if(child!==actor.flame)child.removeFromParent();
  actor.gear.visible=index>=0;
  if(index<0)return;
  actor.gear.add(weaponModel(index).clone());
  actor.flame.position.set(0,.012,-(weaponProfiles[index]?.length||.36)*.84);
}
export function weaponPickup(parent,point,index){
  const root=group(parent,point.x,worldHeight(point.x,point.z)+.058,point.z);
  const ring=new T.Mesh(new T.TorusGeometry(.44,.023,6,28),material(0xefa968,.43,.33));
  ring.rotation.x=-Math.PI/2;root.add(ring);
  const cradle=group(root,0,.26,0);
  const pickup=weaponModel(index).clone();
  pickup.scale.setScalar(1.37);
  pickup.rotation.z=-.48;
  cradle.add(pickup);
  return {root,cradle};
}
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// Kampfanimationen: Schlag-Kombination, beidhändiges Zielen mit Rückstoss, Trefferreaktion, Sturz
export function animatePerson(actor,time,{speed=0,attack=0,shoot=0,dead=false,policeAim=false,riding=false,hurt=0}={}){
  actor.shade.visible=!riding;
  const [left,right]=actor.arms;
  const base=side=>side*.137;
  if(dead){
    if(!actor.fallSide){actor.fallSide=Math.random()<.5?-1:1;actor.fallDir=Math.random()<.55?1:-1;}
    actor.fade=Math.min(1,actor.fade+.067);
    const f=Math.sin(actor.fade*Math.PI/2);
    actor.rig.rotation.set(-Math.PI*.49*f*actor.fallDir,0,actor.fallSide*.22*f);
    actor.rig.position.y=.125*actor.fade;
    actor.shade.scale.set(.91,.76+actor.fade*.81,1);
    for(const [i,{arm,forearm}] of actor.arms.entries()){
      const side=i?1:-1;
      arm.rotation.set(mix(0,-2.5*actor.fallDir+(i?.5:-.3),f*.8),0,base(side)+side*1.1*f);
      forearm.rotation.x=-.3*f;
    }
    for(const [i,{leg,shin}] of actor.legs.entries()){leg.rotation.set((i?.25:-.15)*f,0,(i?.18:-.12)*f);shin.rotation.x=(i?.5:.15)*f;}
    if(actor.head)actor.head.rotation.set(.35*f*actor.fallDir,.4*actor.fallSide*f,0);
    return;
  }
  actor.fade=0;actor.fallSide=0;
  actor.rig.rotation.set(0,0,0);
  actor.rig.position.y=0;
  if(actor.head)actor.head.rotation.set(0,0,0);
  const run=clamp(speed/7,0,1.2);
  if(run>.02)actor.at+=.19*run+.05;
  const t=actor.at;
  for(const [i,{leg,shin}] of actor.legs.entries()){
    const offset=t+i*Math.PI;
    leg.rotation.set(Math.sin(offset)*run*.75,0,0);
    shin.rotation.x=Math.max(0,Math.sin(offset-.65))*run*.66;
  }
  for(const [i,{arm,forearm}] of actor.arms.entries()){
    arm.rotation.set(-Math.sin(t+i*Math.PI)*run*.62,0,base(i?1:-1));
    forearm.rotation.x=-.125;
  }
  const still=1-clamp(run,0,1);
  // Schlagen
  if(attack>(actor.prevAttack||0)+.2){actor.punch=(actor.punch||0)+1;actor.guardUntil=time+.75;}
  actor.prevAttack=attack;
  const guard=clamp(((actor.guardUntil||0)-time)/.25,0,1);
  if(guard>0){
    for(const [i,{arm,forearm}] of actor.arms.entries()){
      const side=i?1:-1;
      arm.rotation.x=mix(arm.rotation.x,-.42,guard);
      arm.rotation.z=mix(arm.rotation.z,base(side)-side*.42,guard);
      forearm.rotation.x=mix(forearm.rotation.x,-2.2,guard);
    }
  }
  if(attack>0){
    const u=1-attack,combo=actor.punch%3;
    const hand=combo===1?left:right,sign=combo===1?-1:1;
    const upper=combo===2;
    let armX,foreX,twist,lean;
    if(u<.2){const k=smooth(u/.2);armX=mix(-.42,-.25,k);foreX=mix(-2.2,-2.35,k);twist=-.28*k;lean=.03*k;}
    else if(u<.45){const k=smooth((u-.2)/.25);armX=mix(-.25,upper?-2.35:-1.62,k);foreX=mix(-2.35,upper?-1.25:-.04,k);twist=mix(-.28,.55,k);lean=mix(.03,upper?.05:-.16,k);}
    else{const k=smooth((u-.45)/.55);armX=mix(upper?-2.35:-1.62,-.42,k);foreX=mix(upper?-1.25:-.04,-2.2,k);twist=mix(.55,0,k);lean=mix(upper?.05:-.16,0,k);}
    hand.arm.rotation.x=armX;hand.forearm.rotation.x=foreX;
    hand.arm.rotation.z=base(sign)-sign*(upper?.25:.12);
    actor.rig.rotation.y=twist*sign;
    actor.rig.rotation.x=lean;
    const front=actor.legs[sign>0?0:1],back=actor.legs[sign>0?1:0];
    const step=Math.sin(clamp(u/.45,0,1)*Math.PI*.5)*(1-smooth((u-.5)/.5))*still;
    front.leg.rotation.x+=-.38*step;front.shin.rotation.x+=.22*step;
    back.leg.rotation.x+=.24*step;back.shin.rotation.x+=.1*step;
    if(actor.head)actor.head.rotation.y=-twist*sign*.4;
  }else if(shoot>0||policeAim||(actor.aimUntil||0)>time){
    // Schiessen: beidhändiger Anschlag, Rückstoss, Waffe bleibt kurz oben
    if(shoot>(actor.prevShoot||0)+.02)actor.shotAt=time;
    if(shoot>0||policeAim)actor.aimUntil=time+(policeAim?.25:1.1);
    const aim=clamp(((actor.aimUntil||0)-time)/.3,0,1);
    const rt=time-(actor.shotAt??-9);
    const kick=rt>=0&&rt<.32?(1-rt/.32)**2:0;
    right.arm.rotation.x=mix(right.arm.rotation.x,-1.5-kick*.42,aim);
    right.arm.rotation.z=mix(right.arm.rotation.z,base(1)-.2,aim);
    right.forearm.rotation.x=mix(right.forearm.rotation.x,-.06-kick*.34,aim);
    left.arm.rotation.x=mix(left.arm.rotation.x,-1.36-kick*.36,aim);
    left.arm.rotation.z=mix(left.arm.rotation.z,base(-1)+.62,aim);
    left.forearm.rotation.x=mix(left.forearm.rotation.x,-.5-kick*.22,aim);
    actor.rig.rotation.y=mix(0,.16,aim);
    actor.rig.rotation.x=kick*.09;
    if(actor.head){actor.head.rotation.y=-.12*aim;actor.head.rotation.x=kick*.12;}
    if(still>0){actor.legs[0].leg.rotation.x+=-.14*aim*still;actor.legs[1].leg.rotation.x+=.12*aim*still;}
  }
  actor.prevShoot=shoot;
  actor.flame.visible=shoot>.065;
  if(actor.flame.visible)actor.flame.rotation.z=Math.random()*Math.PI;
  // Getroffen: zurückzucken, Kopf und Arme schlagen aus
  const h=clamp(hurt,0,1);
  if(h>0){
    const jolt=Math.sin(h*Math.PI)*.9+h*.3;
    actor.rig.rotation.x+=.2*jolt;
    actor.rig.rotation.z+=(actor.hurtSide||(actor.hurtSide=Math.random()<.5?-1:1))*.12*jolt;
    for(const [i,{arm,forearm}] of actor.arms.entries()){
      const side=i?1:-1;
      arm.rotation.x=mix(arm.rotation.x,-.75+side*.25,jolt);
      arm.rotation.z=mix(arm.rotation.z,base(side)+side*.75,jolt);
      forearm.rotation.x=mix(forearm.rotation.x,-.9,jolt);
    }
    if(actor.head)actor.head.rotation.x+=.45*jolt;
  }else actor.hurtSide=0;
  actor.rig.position.y=Math.abs(Math.sin(t))*run*.037;
  if(riding){
    actor.rig.position.y=-.49;
    for(const {leg,shin} of actor.legs){leg.rotation.x=-.99;shin.rotation.x=1.55;}
    for(const {arm,forearm} of actor.arms){arm.rotation.x=-.85;forearm.rotation.x=-.62;}
  }
}

const rotorFuselage=loft([
  [-2.36,.285,.202,1.25],[-2.13,.59,.392,1.26],[-1.73,.92,.647,1.3],
  [-.83,1.151,.755,1.29],[.10,1.17,.797,1.325],[1.05,.998,.672,1.34],
  [1.67,.63,.439,1.43],[2.16,.29,.247,1.52],
],{segments:28,subdivisions:4,exponent:.69});
const rotorCanopy=loft([
  [-2.34,.29,.13,1.37],[-2.10,.61,.193,1.52],[-1.76,.894,.284,1.627],
  [-1.22,1.108,.372,1.686],[-.81,1.14,.381,1.65],[-.63,1.088,.292,1.613],
],{segments:28,subdivisions:3,exponent:.62,shade:(a,z)=>{
  const shine=Math.max(0,Math.sin(a))*.29+(z+2.34)*.08;
  return [.5+shine,.62+shine,.68+shine];
}});
const rotorTail=loft([
  [1.76,.371,.36,1.46],[2.26,.29,.302,1.498],[2.97,.218,.277,1.57],
  [3.67,.153,.215,1.64],[4.31,.12,.153,1.716],[4.51,.101,.125,1.75],
],{segments:20,subdivisions:3,exponent:.68});
for(const geometry of [rotorFuselage,rotorCanopy,rotorTail])detailGeometry.add(geometry);
export function helicopter(parent,military=false,variant){
  const root=group(parent);
  const mantis=variant==='mantis',titan=variant==='titan';
  const paint=material(mantis?0x424956:titan?0x827b5d:military?0x4d6052:0xe4d9ca,.44,.29);
  const accent=material(mantis?0xcd8552:titan?0xb6a47d:military?0x788276:0xc35653,.55,.23);
  const trim=material(0x3d4950,.49,.31);
  const skirt=material(military?0x394843:0x78606a,.55,.22);
  const shadow=contactShadow(parent,0,.035,0,3.87,7.65);
  solid(root,rotorFuselage,paint,0,0,0,1,1,1);
  solid(root,rotorCanopy,cabGlass,0,0,0,1,1,1,false);
  solid(root,rotorTail,accent,0,0,0,1,1,1);
  if(mantis){
    round(root,skirt,0,.904,-2.32,.28,.23,.264);
    round(root,cabGlass,0,.873,-2.546,.139,.126,.031,false);
  }
  if(titan){
    root.scale.set(1.16,1.05,1.26);
    softPart(root,paint,0,1.16,1.42,1.76,1.2,1.9,.23);
    softPart(root,trim,0,1.21,2.36,1.22,.72,.16,.12);
  }
  rodBetween(root,trim,[0,1.48,-2.29],[0,2.035,-.92],.033);
  softPart(root,paint,0,1.982,.797,1.32,.571,1.49,.133);
  softPart(root,trim,0,2.178,.88,1.12,.27,1.041,.117);
  for(const side of [-1,1]){
    const sideWindow=softPart(root,windowGlass,side*1.125,1.605,.24,.064,.471,1.191,.121,false);
    sideWindow.rotation.z=side*.185;
    for(const z of [-.46,.30,.85])rodBetween(root,trim,[side*1.151,1.37,z],[side*1.075,1.91,z],.019);
    rodBetween(root,accent,[side*1.073,1.159,-.66],[side*1.083,1.15,.67],.069);
    rodBetween(root,skirt,[side*1.073,.925,-.57],[side*.983,.905,.91],.049);
    softPart(root,metal,side*1.167,1.279,.56,.032,.037,.216,.026,false);
    const skid=tube(root,trim,side*.95,.25,.13,.058,3.52,.058);
    skid.rotation.x=Math.PI/2;
    rodBetween(root,trim,[side*.955,.25,-1.65],[side*.955,.48,-1.93],.055);
    for(const z of [-.79,.91])rodBetween(root,trim,[side*.96,.252,z],[side*.70,.739,z],.068);
    const badge=sign(root,mantis?'MANTIS':titan?'TITAN':military?'RAVEN 07':'RETTUNG',side*1.121,1.02,.29,1.18,.229,side*Math.PI/2,
      {ink:'#f6eddb',bg:military?'#566758':'#b95d55',size:61,w:320,h:74});
    badge.material.toneMapped=true;
    round(root,side<0?redGlow:aquaGlow,side*1.144,.926,.93,.11,.07,.067,false);
    if(military){
      softPart(root,accent,side*1.191,.99,-.545,.338,.132,.804,.075);
      const pod=round(root,trim,side*1.343,.905,-.54,.194,.147,.51);
      pod.rotation.y=side*.07;
      round(root,bumper,side*1.351,.902,-1.023,.122,.112,.104);
    }
  }
  const fin=softPart(root,paint,0,1.933,4.134,.141,.948,.855,.114);
  fin.rotation.x=-.53;
  rodBetween(root,accent,[-.71,1.623,3.49],[.71,1.623,3.49],.073);
  tube(root,metal,0,2.32,.528,.105,.63,.105);
  tube(root,trim,0,2.594,.528,.167,.191,.167);
  const rotor=group(root,0,2.65,.528);
  for(let i=0;i<4;i++){
    const blade=group(rotor,0,0,0,i*Math.PI/2);
    softPart(blade,trim,2.137,0,0,3.72,.031,.151,.021);
    box(blade,accent,3.97,0,0,.25,.034,.153,false);
  }
  const tail=group(root,.138,1.98,4.36);
  for(const a of [0,Math.PI/2]){
    const blade=softPart(tail,trim,.02,0,0,.038,1.31,.10,.027);
    blade.rotation.x=a;
  }
  const rearRotor=titan?rotor.clone():null;
  if(rearRotor){
    rearRotor.position.set(0,2.63,2.36);rearRotor.scale.setScalar(.79);root.add(rearRotor);
    tube(root,trim,0,2.38,2.36,.11,.49,.11);
  }
  mergeSolidParts(root);
  return {root,rotor,tail,shadow,rearRotor};
}

export const roomExit={id:'room-exit',type:'roomExit',x:0,z:5.55,label:'Ausgang',icon:'door'};
export function buildInterior(scene,place){
  const lounge=place.id===hotel.id;
  const diner=place.id==='diner';
  const bank=place.kind==='bank';
  const lotto=place.kind==='lotto';
  const kiosk=place.id==='pier'||lotto;
  const villa=place.id==='villa';
  const w=bank?17:kiosk?9:13,d=bank?19:13,h=bank?5.3:4.2;
  const root=group(scene);
  const exit=bank?{...roomExit,z:d/2-.95}:roomExit;
  const room={root,place,bounds:{x:0,z:0,w,d},obstacles:[],exit,spots:[exit]};
  const floorTint=bank?0xd7c7ad:lounge?0xa36d58:villa?0xc3a386:diner?0xe0d1ae:0x978d79;
  photoFloor(root,lounge?'roof':'pavement',floorTint,0,0,w,d,3.5,.85,.01);
  const wall=villa?material(0xb4c7b6,.89):painted(lounge?0x9d8579:diner?0xe5bbab:0xd8cfac,'plaster',2,1,.91);
  const trim=material(lounge?0x693f40:villa?0x4f726e:diner?0x50928c:0x626c68);
  const countertop=material(lounge?0x806253:0xbba38b);
  for(const x of [-w/2,w/2]){
    box(root,wall,x,h/2,0,.29,h,d);
    box(root,trim,x,.4,0,.31,.78,d);
  }
  for(const z of [-d/2,d/2]){
    box(root,wall,0,h/2,z,w,h,.28);
    box(root,trim,0,.4,z,w,.78,.31);
  }
  box(root,material(lounge?0x5a494d:0xd4c5a7),0,h,0,w,.13,d);
  const door=group(root,0,0,d/2-.21,Math.PI);
  addDoor(door);
  sign(root,'AUSGANG',0,2.74,d/2-.244,1.5,.29,Math.PI,{size:47,ink:'#e0f6dd',bg:'#3a6b52'});
  for(const x of [-w*.28,0,w*.28])for(const z of [-3.7,2.1]){
    const fixture=group(root,x,bank?4.87:3.83,z);
    box(fixture,trim,0,.10,0,1.83,.13,.22);
    box(fixture,lampGlow,0,.023,0,1.64,.049,.18,false);
  }
  const obstacle=(x,z,width,depth)=>room.obstacles.push({x,z,w:width,d:depth});
  if(bank){
    buildVaultLobby(room,w,d);
  }else if(lounge){
    box(root,material(0x7f4146),0,.031,-.2,4.5,.024,7.5,false);
    for(const z of [0,-3.55]){
      const booth=group(root,-3.6,0,z);
      box(booth,trim,0,.49,0,2.5,.73,1.34);
      box(booth,material(0x9a5a51),0,1.04,-.55,2.5,.84,.29);
      obstacle(-3.6,z,2.5,1.4);
      tube(root,countertop,-3.55,.89,z+1.26,.71,.11,.71);
      tube(root,rail,-3.55,.41,z+1.26,.065,.85,.065);
      obstacle(-3.55,z+1.26,1.42,1.42);
    }
    box(root,trim,3.96,.61,-2.84,2.25,1.22,5.14);
    box(root,countertop,3.96,1.27,-2.84,2.4,.11,5.31);
    obstacle(3.96,-2.84,2.44,5.36);
    for(let i=0;i<9;i++){
      tube(root,material(i%2?0x638272:0xb88c5b,.31),5.26,1.67,-5+i*.44,.073,.41,.073);
    }
    sign(root,'MARÉ LOUNGE',0,2.91,-d/2+.16,6.3,1.23,0,{ink:'#ffc89d',bg:'#6a414c',size:56,small:'HOTEL MARÉ'});
    room.service={id:'vera',type:'mafia',x:.9,z:-3.75,label:'Vera Costa',icon:'talk'};
    room.hostAt={x:1.55,z:-4.52};
  }else if(villa){
    const sofa=material(0xb8806e,.92);
    box(root,material(0xbd9b77),-2.5,.031,-.65,4.9,.028,6.1,false);
    box(root,trim,-3.7,.37,-1.43,2.71,.67,1.17);
    box(root,sofa,-3.7,.62,-1.25,2.7,.23,.78);
    box(root,sofa,-3.7,.95,-1.91,2.7,.58,.34);
    obstacle(-3.7,-1.43,2.71,1.18);
    box(root,countertop,-3.65,.53,.4,1.71,.11,1.04);
    for(const x of [-4.32,-2.99])box(root,trim,x,.25,.41,.062,.48,.73);
    obstacle(-3.65,.4,1.71,1.04);
    box(root,trim,3.8,.61,-3.19,1.57,1.22,2.65);
    box(root,countertop,3.8,1.25,-3.19,1.7,.12,2.76);
    box(root,dark,3.54,1.47,-2.9,.61,.37,.56);
    box(root,yellow,3.218,1.45,-2.9,.047,.14,.103,false);
    obstacle(3.8,-3.19,1.72,2.76);
    sign(root,'VILLA AZUL',0,2.94,-d/2+.16,5.2,1.08,0,{ink:'#efead5',bg:'#3e6662',size:60});
    room.service={id:'villa-box',type:'register',x:2.25,z:-2.9,label:'Schmuckkassette',icon:'package'};
    room.hostAt={x:4.99,z:-3.2};
  }else{
    const counterX=kiosk?2.69:3.49;
    box(root,trim,counterX,.56,-2.2,1.38,1.13,3.75);
    box(root,countertop,counterX,1.17,-2.2,1.6,.13,3.89);
    box(root,dark,counterX-.2,1.43,-1.93,.48,.38,.57).rotation.y=-Math.PI/2;
    box(root,material(0x81b2a0,.31),counterX-.451,1.46,-1.93,.026,.146,.35);
    obstacle(counterX,-2.2,1.62,3.88);
    if(diner){
      for(const z of [-3.75,.09,3.51]){
        const x=-3.4;
        box(root,material(0xab675e),x,.42,z,2.3,.51,1.31);
        box(root,trim,x,.94,z-.48,2.32,.62,.22);
        box(root,countertop,x,.84,z+1.07,1.66,.10,1.04);
        tube(root,rail,x,.408,z+1.07,.085,.77,.085);
        obstacle(x,z+.34,2.34,2.21);
        tube(root,white,x,.91,z+1.08,.21,.11,.21);
      }
    }else if(lotto){
      sign(root,'LOSE · GEWINNE',-2.6,2.28,-d/2+.152,2.8,.77,0,{ink:'#fff1b1',bg:'#664458',size:47,small:'PALMENBUCHT'});
      for(let n=0;n<5;n++){
        const x=-3.75+n*.57;
        box(root,material(n%2?0xc87560:0xe6b879),x,1.37,-d/2+.24,.39,.56,.049,false);
        box(root,lampGlow,x,1.49,-d/2+.271,.26,.055,.019,false);
      }
    }else if(place.kind){
      addShopDisplays(root,place.kind,obstacle);
    }else{
      for(const x of (kiosk?[-2.69]:[-4.05,-1.73])){
        box(root,rail,x,.91,-1.74,.8,1.82,5.42);
        for(let row=0;row<3;row++){
          box(root,white,x,.36+row*.57,-1.74,1.0,.055,5.45);
          for(let i=0;i<7;i++){
            box(root,material(streetColors[(i+row)%streetColors.length]),x+.46,.53+row*.57,-4.1+i*.74,.23,.29,.36);
          }
        }
        obstacle(x,-1.74,1.05,5.47);
      }
    }
    sign(root,place.label.toUpperCase(),0,2.94,-d/2+.16,w*.56,1.08,0,{
      ink:'#fff4dd',bg:diner?'#814750':'#3a6965',size:50,
    });
    room.service={id:`cash-${place.id}`,type:'register',x:counterX-1.48,z:-1.85,label:lotto?'Lotto-Schalter':'Kasse',icon:lotto?'ticket':'wallet'};
    room.hostAt={x:counterX+1.01,z:-2.19};
  }
  batchTown(root);
  const host=person(root,{coat:lounge?0x704e62:diner?0x9c604c:0x638980,skin:0xbd8b70,hair:lounge?0x352b30:0x50413a});
  setWeapon(host,-1);
  host.root.position.set(room.hostAt.x,0,room.hostAt.z);
  host.root.rotation.y=lounge?0:Math.PI/2;
  room.host=host;
  room.spots.push(room.service);
  if(lounge){
    const lookout=person(root,{coat:0x353d46,skin:0xac8068,hair:0x302523});
    setWeapon(lookout,-1);
    lookout.root.position.set(2.09,0,2.17);
    lookout.root.rotation.y=.74;
    room.spots.push({id:'rafael',type:'talk',line:'rafael',x:2.09,z:2.17,label:'Rafael Costa',icon:'talk'});
  }
  return room;
}
function buildVaultLobby(room,w,d){
  const {root,place,obstacles}=room;
  const stone=material(0xc3baab,.48,.14);
  const bronze=material(0xba9764,.34,.57);
  const vault=material(0x4a565c,.41,.57);
  const rug=material(place.id==='meridian-bank'?0x5e3841:0x395b60,.96);
  box(root,rug,0,.033,1.4,2.65,.024,13.6,false);
  for(const side of [-1,1]){
    for(const z of [-2.9,2.94]){
      const x=side*4.4;
      tube(root,stone,x,2.56,z,.33,4.9,.33);
      tube(root,bronze,x,.19,z,.429,.32,.429);
      tube(root,bronze,x,4.82,z,.429,.21,.429);
      obstacles.push({x,z,w:.84,d:.84});
    }
    const x=side*5.61;
    box(root,vault,x,.53,-4.9,3.35,1.04,1.1);
    box(root,bronze,x,1.09,-4.9,3.52,.08,1.21);
    box(root,material(0x79a4af,.23,.41),x,1.56,-5.28,3.28,.8,.088,false);
    obstacles.push({x,z:-4.9,w:3.55,d:1.25});
    box(root,bronze,side*1.97,.066,1.4,.051,.016,13.6,false);
  }
  const back=-d/2+.26;
  box(root,stone,0,2.32,back,5.7,4.4,.66);
  const disk=group(root,0,1.89,back+.36);
  for(const [radius,depth,mat] of [[1.54,.24,bronze],[1.39,.27,vault],[.95,.3,metal]]){
    const outer=tube(disk,mat,0,0,depth,radius,depth,radius);
    outer.rotation.x=Math.PI/2;
  }
  const wheel=new T.Mesh(new T.TorusGeometry(.34,.038,8,30),bronze);
  wheel.position.z=.53;disk.add(wheel);
  for(let n=0;n<8;n++){
    const angle=n*Math.PI/4;
    tube(disk,bronze,Math.cos(angle)*1.23,Math.sin(angle)*1.23,.443,.063,.081,.063).rotation.x=Math.PI/2;
  }
  box(root,vault,2.04,1.52,back+.46,.44,.56,.16);
  box(root,aquaGlow,2.04,1.63,back+.56,.27,.12,.039,false);
  sign(root,place.label.toUpperCase(),0,4.39,back+.39,5.9,.68,0,{ink:'#f9e4b8',bg:'#434b49',size:50});
  room.hostAt={x:5.78,z:-5.8};
  room.service={id:`vault-${place.id}`,type:'vault',x:0,z:back+1.55,label:'Tresor',icon:'lock'};
  obstacles.push({x:0,z:back+.31,w:5.25,d:.94});
}
function addShopDisplays(root,kind,obstacle){
  const trim=material(0x4e555c,.62);
  for(const z of [-3.65,-.65,2.35]){
    const x=-3.8;
    box(root,trim,x,.43,z,1.6,.82,1.6);
    box(root,kind==='jewelry'?material(0x7a9a9d,.27,.3):white,x,.87,z,1.73,.069,1.67);
    obstacle(x,z,1.73,1.67);
    if(kind==='surf'){
      for(const [i,color] of [0xe18768,0x5eab9e,0xe4c278].entries())
        round(root,material(color,.49),x+(i-1)*.47,1.67,z,.176,.9,.24,false).rotation.z=-.19;
    }else if(kind==='jewelry'){
      for(const zOffset of [-.38,0,.38])tube(root,yellow,x,.989,z+zOffset,.172,.068,.172);
    }else if(kind==='electronics'){
      box(root,dark,x,1.28,z,.18,.65,1.15);
      box(root,material(0x438995,.23,.21),x+.1,1.31,z,.022,.49,.91,false);
    }else{
      for(let n=0;n<5;n++)box(root,material(streetColors[n]),x,.999,z-.46+n*.19,.61,.28,.063).rotation.x=.21;
    }
  }
}
export function canWalkInside(room,x,z,r=.36){
  return covers(room.bounds,x,z,-r)&&!room.obstacles.some(obstacle=>covers(obstacle,x,z,r));
}

function hullShape(w,d){
  const shape=new T.Shape();
  shape.moveTo(-w*.43,-d*.47);
  shape.lineTo(w*.43,-d*.47);
  shape.quadraticCurveTo(w*.5,-d*.12,w*.36,d*.12);
  shape.quadraticCurveTo(w*.23,d*.37,0,d*.5);
  shape.quadraticCurveTo(-w*.23,d*.37,-w*.36,d*.12);
  shape.quadraticCurveTo(-w*.5,-d*.12,-w*.43,-d*.47);
  return shape;
}
export function watercraft(parent,data){
  const jet=data.kind==='jetski';
  const width=jet?1.29:2.35,length=jet?3.43:5.25;
  const root=group(parent);
  const buildHull=(w,d,depth,y,mat)=>{
    const shape=hullShape(w,d);
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.105,bevelSize:.085,bevelSegments:2,steps:1});
    geo.rotateX(-Math.PI/2);
    const mesh=new T.Mesh(geo,mat);
    mesh.position.y=y;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
    return mesh;
  };
  buildHull(width,length,jet?.35:.55,-.18,material(data.color,.35,.23));
  buildHull(width*.92,length*.95,.073,jet?.24:.443,material(0xeee3cb,.67));
  const lights=[];
  if(jet){
    round(root,material(data.color,.46,.16),0,.48,-.59,.49,.34,.73);
    box(root,dark,0,.45,.25,.46,.24,1.25);
    tube(root,rail,0,.72,-.69,.075,.43,.075).rotation.x=-.28;
    box(root,dark,0,.90,-.75,.82,.071,.073);
    softPart(root,material(0x554b49),0,.48,.45,.482,.19,1.21,.078);
    softPart(root,material(0xebe1d0),0,.699,-.78,.424,.107,.21,.036);
    softPart(root,windowGlass,0,.731,-.786,.256,.025,.104,.023,false);
    for(const s of [-1,1])softPart(root,material(0x39474c),s*.427,.32,.365,.19,.04,1.44,.037,false);
  }else{
    box(root,material(0x859da2,.24,.25),0,.8,-.64,1.68,.47,.098).rotation.x=-.36;
    box(root,rail,-.81,.78,-.64,.047,.47,.075).rotation.x=-.36;
    box(root,rail,.81,.78,-.64,.047,.47,.075).rotation.x=-.36;
    box(root,material(0xb9a994),0,.61,.51,1.52,.205,.67);
    box(root,material(0xb9a994),0,.83,.83,1.52,.4,.12);
    box(root,dark,0,.39,length*.48,.47,.82,.63);
    softPart(root,material(0xe9dfc6),0,.515,.24,1.508,.112,1.35,.062);
    for(const side of [-1,1]){
      rodBetween(root,metal,[side*.91,.515,1.59],[side*.85,.554,-1.36],.027);
      softPart(root,windowGlass,side*.595,.727,-.866,.051,.31,.716,.047,false);
      softPart(root,material(0x9a9186),side*.387,.842,.76,.569,.265,.166,.06);
    }
    if(data.kind==='police'){
      const cabin=box(root,material(0x98a6af),0,1.16,.54,1.56,.19,1.00);
      cabin.castShadow=true;
      lights.push(box(root,redGlow,-.47,1.305,.53,.25,.12,.22));
      lights.push(box(root,aquaGlow,.47,1.305,.53,.25,.12,.22));
      sign(root,'POLIZEI',0,.30,length*.48+.082,1.72,.35,0,{ink:'#eff9fb',bg:'#395880',size:51});
    }
  }
  const wakeRoot=group(parent);
  const wakes=[];
  for(const side of [-1,1]){
    const foam=new T.MeshBasicMaterial({color:0xd1f1e6,map:waterFoam,transparent:true,opacity:0,depthWrite:false});
    const wake=new T.Mesh(new T.PlaneGeometry(jet?.36:.53,1),foam);
    wake.rotation.x=-Math.PI/2;wake.rotation.z=side*.12;
    wake.position.set(side*width*.36,.009,length*.45);
    wakeRoot.add(wake);wakes.push(wake);
  }
  mergeSolidParts(root,new Set(lights));
  return {root,wakeRoot,wakes,lights};
}
export function updateCraft(model,{x,z,angle,speed},t,moored=false){
  model.root.position.set(x,-.29+Math.sin(t*2.45+x*.16)*.043,z);
  model.root.rotation.set(moored?-.025:Math.min(Math.abs(speed)*.004,.11),-angle,Math.cos(t*1.5)*.018);
  model.wakeRoot.position.set(x,-.29,z);
  model.wakeRoot.rotation.y=-angle;
  for(const wake of model.wakes){
    const length=1+Math.min(Math.abs(speed)*.36,6.8);
    wake.scale.y=length;
    wake.position.z=1.4+length*.5;
    wake.material.opacity=moored?0:Math.min(.75,Math.abs(speed)*.036);
  }
  for(const [i,light] of model.lights.entries())light.visible=Math.floor(t*6+i)%2===0;
}
export function supplyCase(parent,point){
  const model=group(parent,point.x,.15,point.z);
  box(model,material(0xa7784f),0,.14,0,.72,.37,.52);
  for(const side of [-1,1])box(model,rail,side*.217,.318,0,.071,.047,.54);
  box(model,material(0xffc47b),0,.326,0,.17,.052,.19);
  return model;
}

function buildAirfield(parent){
  photoFloor(parent,'grass',0x919674,airfieldBounds.x,airfieldBounds.z,airfieldBounds.w,airfieldBounds.d,18,.93,-.09);
  photoFloor(parent,'road',0x858b91,runway.x,runway.z,runway.w,runway.d,11,.71,.049);
  photoFloor(parent,'pavement',0xbaad9c,-70.5,-150,43,55,8,.91,.025);
  photoFloor(parent,'road',0xa5a19a,-37.5,-125,39,17,9,.78,.037);
  addPad(parent,militaryPad.x,militaryPad.z);
  sign(parent,'RAVEN · STELLPLATZ',-70,1.2,-142.9,4.3,.64,0,{ink:'#f3ead0',bg:'#4b574c',size:46});
  const edge=material(0xe4e4d6);
  const amber=material(0xe4b970);
  for(const side of [-1,1]){
    const x=runway.x+side*(runway.w/2-1.05);
    box(parent,edge,x,.059,runway.z,.19,.009,runway.d-2,false);
    for(let z=-238;z<=-133;z+=7.5){
      solid(parent,sphere,z===-238?lampGlow:aquaGlow,x+side*1.24,.16,z,.12,.12,.12,false);
      box(parent,rail,x+side*1.24,.056,z,.27,.11,.26,false);
    }
  }
  for(let z=-226;z<-138;z+=8.4)box(parent,edge,runway.x,.062,z,.42,.01,3.9,false);
  for(const end of [-235.4,-131.4]){
    for(let i=-4;i<=4;i++){
      if(i===0)continue;
      box(parent,edge,runway.x+i*1.92,.063,end,.79,.009,3.6,false);
    }
  }
  box(parent,amber,-74,.057,-150,.145,.012,41,false);
  box(parent,amber,-65,.057,-132,24,.012,.145,false);
  for(const slot of aircraftSpawns.filter(plane=>!plane.base)){
    for(const side of [-1,1])box(parent,amber,slot.x+side*3.7,.062,slot.z,.09,.009,6,false);
  }
  const terminal=building(parent,{x:-22,z:-128,w:18,d:12.4,h:6.4,seed:184,color:0xa4bdca,store:'FLUGHAFEN',front:'w'});
  const awning=group(terminal,-10.5,0);
  box(awning,material(0x7297a4),0,3.48,0,3.1,.27,11.8);
  for(const z of [-5.2,0,5.2])tube(awning,rail,0,1.75,z,.12,3.5,.12);
  for(const [x,z,label] of [[-78.7,-176,'HANGAR A'],[-77.6,-198,'HANGAR B']]){
    const hanger=building(parent,{x,z,w:21,d:15,h:7,seed:251+z,color:0xa8a49a,store:label,front:'e',roofed:true});
    box(hanger,material(0x626e76),10.53,2.56,0,.12,4.95,10.8);
    for(let i=-4.8;i<=4.8;i+=.8)box(hanger,rail,10.63,2.56,i,.07,4.8,.076,false);
  }
  const tower=group(parent,-23,0,-165);
  box(tower,concrete,0,6,0,3.4,12,3.45);
  box(tower,white,0,11.23,0,5.7,.65,5.5);
  box(tower,material(0x668593,.32,.37),0,12.65,0,5.34,2.26,5.11);
  box(tower,material(0x89a0a3),0,13.98,0,5.88,.49,5.69);
  tube(tower,rail,0,15.3,0,.051,2.46,.051);
  round(tower,redGlow,0,16.6,0,.125,.14,.125,false);
  colliders.push({x:-23,z:-165,w:4,d:4,h:14.5});
  for(const z of [-139,-158,-179,-207,-227])lamp(parent,-67,z,0);
  for(const x of [-99.5,-91,-82.5,-74]){
    box(parent,concrete,x,1.49,-115.5,8.14,2.98,.47);
    colliders.push({x,z:-115.5,w:8.14,d:.47,h:2.98});
  }
  const gatehouse=building(parent,{x:-96,z:-133,w:11,d:12,h:7,color:0x888d8f,seed:93,store:'ZELLENTRAKT',front:'e'});
  box(gatehouse,material(0x697987),0,7.23,0,5.6,1.4,4.9);
  sign(parent,'FLUGHAFEN',-36.7,2.85,-115,5.9,.99,0,{ink:'#fff6d5',bg:'#3c6676',size:56});
  for(const side of [-1,1])tube(parent,rail,-36.7+side*2.65,1.44,-115,.075,2.87,.075);
  sign(parent,'VORFELD',-60.5,1.1,-133,3.15,.61,Math.PI/2,{ink:'#282e34',bg:'#e5b865',size:49});
}
function buildHangar(parent,{x,z,w,d,h,store,front,color}){
  const root=group(parent,x,0,z);
  const skin=material(color,.6,.23),edge=material(0xb6b8b1,.59,.28);
  box(root,skin,0,h/2,0,w,h,d);
  for(const side of [-1,1]){
    const roof=box(root,painted(0xa29a8b,'roof',3,3,.76),side*w*.247,h+.58,0,w*.53,.16,d+.55);
    roof.rotation.z=-side*.13;
    for(let z=-d/2+.24;z<d/2;z+=.77)box(root,edge,side*(w/2+.005),h-.63,z,.031,.16,.38,false);
    box(root,edge,side*(w/2+.07),.52,0,.15,.91,d+.07);
  }
  const side=front==='e'?1:-1;
  const door=group(root,side*(w/2+.115),0,0,side*Math.PI/2);
  box(door,edge,0,2.17,0,d*.78,4.34,.201);
  box(door,material(0x505d62,.61,.35),0,2.12,.13,d*.72,4.24,.15);
  for(let x=-d*.34;x<=d*.34;x+=.39)box(door,skin,x,2.12,.233,.067,4.17,.047,false);
  for(const x of [-d*.4,d*.4]){
    box(door,material(0xb78b57),x,1.09,.255,.167,2.17,.161);
    box(door,aquaGlow,x,4.52,.227,.153,.16,.149,false);
  }
  sign(door,store,0,h-.73,.15,Math.min(d*.83,8.4),.82,0,{ink:'#e5e3c9',bg:'#3c4b50',size:55});
  colliders.push({x,z,w,d,h:h+1.1});
}
function buildMilitaryBase(parent){
  const {x,z,w,d}=baseBounds;
  photoFloor(parent,'grass',0x808c6c,x,z,w,d,12,.92,-.084);
  photoFloor(parent,'pavement',0xa49f90,x,z,w-7,d-9,8,.9,.031);
  const runway=baseRunway;
  photoFloor(parent,'road',0x747f85,runway.x,runway.z,runway.w,runway.d,12,.78,.049);
  const border=material(0xa7a499,.77,.25),field=material(0xd0bb81);
  for(const offset of [-runway.w/2+.71,runway.w/2-.71]){
    box(parent,white,runway.x+offset,.062,runway.z,.16,.012,runway.d-1,false);
    for(let z=-258;z<-195;z+=6.5)round(parent,aquaGlow,runway.x+offset,.14,z,.087,.104,.087,false);
  }
  for(let z=-255;z<-199;z+=5.5)box(parent,white,runway.x,.064,z,.24,.009,2.42,false);
  for(const spot of baseHelipads){
    addPad(parent,spot.x,spot.z);
    sign(parent,spot.label.toUpperCase(),spot.x,1.14,spot.z+6.8,3.8,.48,0,{ink:'#dddcc3',bg:'#363f42',size:51});
  }
  for(const item of [
    {x:-140,z:-204,w:16,d:13,h:6.4,store:'HANGAR M1',front:'e',color:0x949289},
    {x:-99,z:-252,w:13,d:17,h:7,store:'HANGAR M2',front:'w',color:0x8f9aa0},
    {x:-144,z:-255,w:11,d:10,h:5.4,store:'RADAR',front:'s',color:0xa39b89},
  ]){
    if(item.store!=='RADAR'){buildHangar(parent,item);continue;}
    const tower=building(parent,item);
    tube(tower,rail,0,8.5,0,.16,5,.16);
    for(const [i,y] of [9.1,10.1,10.7].entries()){
      box(tower,i===1?field:border,0,y,0,3.6-i*.35,.11,.13).rotation.y=i*.82;
    }
    round(tower,redGlow,0,11.1,0,.19,.15,.19,false);
  }
  for(const [cx,cz,span,vertical] of [[-133.5,-188,34,false],[-93.5,-188,13,false],[-151,-228,79,true],
    [-87,-228,79,true],[-119,-266.5,64,false]]){
    const fence=group(parent,cx,0,cz,vertical?Math.PI/2:0);
    for(const y of [.35,1.03,1.7,2.37])box(fence,border,0,y,0,span,.047,.05);
    for(let i=-span/2;i<=span/2+.1;i+=1){
      box(fence,i%4?border:rail,i,1.2,0,i%4?.028:.088,2.51,.086,false);
    }
    colliders.push({x:cx,z:cz,w:vertical?.32:span,d:vertical?span:.32,h:2.6});
  }
  for(const x of [-116,-102]){
    box(parent,concrete,x,1.45,-187.5,.55,2.9,.57);
    round(parent,redGlow,x,3,-187.5,.135,.15,.135,false);
    for(let i=0;i<4;i++)box(parent,i%2?dark:field,x+(x<-109?1:-1)*i*.71,.107,-188.1,.52,.018,.74,false).rotation.y=.25;
  }
  box(parent,border,-109,3.75,-188,14.5,.29,.56);
  sign(parent,'FORT MERIDIAN',-109,4,-187.59,10.2,1.26,0,{ink:'#f4dfad',bg:'#373b38',size:58,small:'MILITÄRBASIS'});
  for(const [x,z] of [[-137,-228],[-94,-219],[-138,-217],[-98,-196],[-140,-246]])lamp(parent,x,z,0);
}

const jetBody=loft([
  [-4.19,.047,.057,.207],[-3.75,.21,.108,.258],[-2.76,.553,.199,.253],
  [-1.55,.843,.317,.234],[-.47,1.004,.365,.252],[.61,1.063,.321,.242],
  [1.55,.925,.287,.227],[2.51,.728,.224,.203],[3.18,.583,.154,.174],
],{segments:26,subdivisions:4,exponent:.64});
const jetCanopy=loft([
  [-2.46,.039,.045,.37],[-2.09,.291,.111,.495],[-1.72,.475,.253,.514],
  [-1.18,.512,.289,.527],[-.617,.394,.241,.503],[-.27,.087,.075,.419],
],{segments:25,exponent:.73,shade:(a)=>{
  const light=Math.max(0,Math.sin(a))*.4;
  return [.29+light,.4+light,.53+light];
}});
const sportBody=loft([
  [-3.27,.267,.303,.181],[-2.84,.559,.476,.221],[-2,.627,.534,.247],[-.74,.659,.588,.294],
  [.37,.641,.582,.291],[1.26,.501,.416,.255],[2.59,.257,.267,.321],[2.92,.096,.144,.394],
],{segments:24,exponent:.71,subdivisions:4});
const sportCanopy=loft([
  [-1.92,.059,.041,.568],[-1.43,.394,.165,.664],[-.92,.504,.245,.691],
  [-.04,.533,.278,.689],[.52,.505,.243,.675],[.94,.294,.104,.599],
],{segments:22,exponent:.59,shade:(a)=>{
  const light=Math.max(0,Math.sin(a))*.41;
  return [.38+light,.49+light,.57+light];
}});
for(const geometry of [jetBody,jetCanopy,sportBody,sportCanopy])detailGeometry.add(geometry);
export function makeAircraft(parent,data){
  const jet=data.kind==='jet',root=group(parent);
  const stealth=data.variant==='spectre',vortex=data.variant==='vortex';
  const paint=material(data.color,.38,.26);
  const trim=material(jet?0xb3c2cc:0xffecd1,.44,.16);
  const stripe=material(stealth?0x5b616d:vortex?0xb79e6b:jet?0x6f8291:0xab6151,.56,.21);
  const main=group(root,0,.49,0);
  const shadow=contactShadow(parent,0,.047,0,jet?9.1:7.1,jet?10.8:7.7);
  const scale=jet?1.19:1;
  main.scale.set(stealth?scale*1.15:scale,stealth?scale*.78:scale,vortex?scale*1.11:scale);
  const wing=(points,mat,y)=>{
    const shape=new T.Shape();
    points.forEach(([x,z],i)=>(i===0?shape.moveTo(x,-z):shape.lineTo(x,-z)));
    shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth:.105,bevelEnabled:false});
    geo.rotateX(-Math.PI/2);
    const mesh=new T.Mesh(geo,mat);
    mesh.castShadow=true;mesh.receiveShadow=true;mesh.position.y=y;main.add(mesh);
  };
  if(jet){
    const outline=stealth?
      [[0,-4.5],[-1.43,-2.55],[-4.55,1.84],[-3.63,2.54],[-1.46,2.04],[0,3.18],[1.46,2.04],[3.63,2.54],[4.55,1.84],[1.43,-2.55]]:
      [[0,-4.23],[-.92,-2.42],[-1.27,-1.57],[-4.2,1.21],[-3.46,2.09],[-1.4,2.02],[-.78,3.06],[.78,3.06],
        [1.4,2.02],[3.46,2.09],[4.2,1.21],[1.27,-1.57],[.92,-2.42]];
    wing(outline,paint,.13);
    solid(main,jetBody,paint,0,0,0,1,1,1);
    solid(main,jetCanopy,cabGlass,0,0,0,1,1,1,false);
    rodBetween(main,smokedChrome,[0,.505,-2.21],[0,.773,-1.12],.021);
    rodBetween(main,stripe,[0,.31,-3.87],[0,.439,-2.58],.017);
    for(const side of [-1,1]){
      if(!stealth){
        const fin=softPart(main,stripe,side*1.01,.686,2.12,.113,1.26,1.44,.083);
        fin.rotation.z=-side*.29;fin.rotation.x=-.47;
        const tip=softPart(main,trim,side*1.23,1.221,2.32,.104,.158,.436,.04,false);
        tip.rotation.z=-side*.29;tip.rotation.x=-.47;
      }
      softPart(main,bumper,side*.963,.262,-.589,.253,.202,.70,.064,false);
      softPart(main,smokedChrome,side*.919,.262,-.896,.259,.193,.147,.069,false);
      const nozzle=tube(main,smokedChrome,side*.451,.198,3.146,.22,.33,.22);
      nozzle.rotation.x=Math.PI/2;
      const inside=tube(main,bumper,side*.451,.198,3.318,.159,.038,.159,false);
      inside.rotation.x=Math.PI/2;
      const rim=tube(main,metal,side*.451,.198,3.253,.221,.045,.221,false);
      rim.rotation.x=Math.PI/2;
      rodBetween(main,stripe,[side*1.48,.245,1.77],[side*3.8,.247,1.46],.018);
      rodBetween(main,stripe,[side*.845,.281,.53],[side*1.42,.267,1.37],.014);
      box(main,trim,side*2.55,.245,1.29,.59,.024,.114,false);
      box(main,trim,side*2.55,.245,1.43,.59,.024,.081,false);
    }
    if(vortex)wing([[-1.29,-1.85],[-.53,-2.68],[.53,-2.68],[1.29,-1.85]],stripe,.23);
  }else{
    solid(main,sportBody,paint,0,0,0,1,1,1);
    solid(main,sportCanopy,cabGlass,0,0,0,1,1,1,false);
    rodBetween(main,trim,[0,.65,-1.75],[0,.916,-.712],.02);
    wing([[-4.12,-.98],[-.7,-1.35],[.7,-1.35],[4.12,-.98],[4.12,-.02],[.62,.33],[-.62,.33],[-4.12,-.02]],trim,.31);
    wing([[-1.68,1.97],[-.3,1.7],[.3,1.7],[1.68,1.97],[1.59,2.63],[-1.59,2.63]],trim,.41);
    softPart(main,paint,0,.8,2.26,.143,1.22,.927,.087).rotation.x=-.41;
    for(const side of [-1,1]){
      box(main,paint,side*3.82,.426,-.55,.46,.022,.836,false);
      rodBetween(main,stripe,[side*.82,.426,.245],[side*3.76,.426,-.13],.019);
      rodBetween(main,stripe,[side*.611,.257,-2.04],[side*.565,.274,.97],.035);
      softPart(main,trim,side*.625,.405,-.05,.053,.119,.207,.038,false);
    }
  }
  const propeller=jet?null:group(main,0,.19,-3.17);
  if(propeller){
    tube(propeller,rail,0,0,0,.105,.2,.105).rotation.x=Math.PI/2;
    box(propeller,dark,0,0,0,.116,1.45,.058);
    box(propeller,trim,0,.69,0,.118,.14,.061,false);
  }
  for(const side of [-1,1]){
    tube(main,rail,side*(jet?.84:1.02),-.127,.61,.057,.41,.057);
    const wheel=tube(main,dark,side*(jet?.84:1.02),-.26,.61,.123,.102,.123);
    wheel.rotation.z=Math.PI/2;
    const x=side*(jet?3.97:4.01);
    round(main,side<0?redGlow:aquaGlow,x,.32,jet?1.19:-.5,.084,.057,.083,false);
  }
  const wheel=tube(main,dark,0,-.26,-1.89,.14,.077,.14);wheel.rotation.z=Math.PI/2;
  mergeSolidParts(main);
  return {root,main,propeller,shadow};
}
export function drawAircraft(craft,dt){
  const model=craft.model;
  const base=craft.altitude<.014?worldHeight(craft.x,craft.z):0;
  model.root.position.set(craft.x,.03+craft.altitude+base,craft.z);
  model.root.rotation.y=-craft.angle;
  model.main.rotation.set(craft.pitch||0,0,craft.bank||0);
  if(model.propeller)model.propeller.rotation.z+=dt*(craft.speed*.84+4.5);
  const x=craft.x+.37*craft.altitude,z=craft.z-.22*craft.altitude;
  model.shadow.position.set(x,worldHeight(x,z)+.051,z);
  model.shadow.rotation.z=craft.angle;
  model.shadow.visible=craft.altitude<29&&canMove('coast',x,z,.1);
}

const cellGate={x:0,z:15.72,w:2.55,d:.24};
export function buildPrison(scene){
  const root=group(scene);
  const bounds={x:0,z:.62,w:33.5,d:45.4};
  const prison={root,bounds,obstacles:[],hazards:[],released:false,retries:0};
  const cement=material(0x838989,.82);
  const frame=material(0x464f5b,.58,.33);
  const mint=material(0x829ba3,.88);
  const yellowStripe=material(0xd6ac64);
  const teal=material(0x4b7276);
  const burgundy=material(0x74575c);
  const signal=new T.MeshBasicMaterial({color:0xf37153});
  const iceGlow=new T.MeshBasicMaterial({color:0xc6e2e3});
  const glow=new T.MeshBasicMaterial({color:0xffcb87});
  const wallSkin=material(0x87959a,.96);
  photoFloor(root,'pavement',0x868b91,0,bounds.z,33.5,45.4,4.6,.93,.006);
  photoFloor(root,'road',0x818993,-8.7,-5.1,10.5,27.2,5.25,.91,.013);
  photoFloor(root,'pavement',0x839391,8.7,-5.1,10.4,27.2,4.15,.92,.017);
  box(root,mint,0,4.65,.62,33.7,.18,45.58);
  const wall=(x,z,w,d,h=4.55)=>{
    box(root,wallSkin,x,h/2,z,w,h,d);
    box(root,frame,x,.32,z,w+.047,.63,d+.047);
    box(root,mint,x,1.15,z,w+.029,.19,d+.029,false);
    prison.obstacles.push({x,z,w,d,h});
  };
  wall(-16.62,.62,.30,45.6);wall(16.62,.62,.30,45.6);
  wall(0,-21.98,33.5,.32);wall(0,23.2,33.5,.35);
  wall(0,-6.82,6.45,27.85);
  for(const side of [-1,1]){
    wall(side*14.22,-6.99,.38,29.65);
    wall(side*15.47,7.7,2.2,.33);
    wall(side*3.78,19.47,.25,7.53,3.86);
    const lightBand=group(root,side*13.73,3.97,-5);
    box(lightBand,side<0?glow:iceGlow,0,0,0,.041,.08,26.2,false);
    for(let z=-15;z<9;z+=5.5){
      box(root,side<0?glow:iceGlow,side*8.9,4.48,z,2.65,.052,.173,false);
    }
  }
  wall(-2.58,cellGate.z,2.53,.25,3.5);wall(2.58,cellGate.z,2.53,.25,3.5);
  const metalGate=group(root,0,0,cellGate.z);
  for(let i=-5;i<=5;i++)tube(metalGate,frame,i*.219,1.63,0,.043,3.26,.043);
  for(const y of [.11,1.25,3.14])box(metalGate,frame,0,y,0,2.54,.071,.128);
  prison.gate=metalGate;
  box(root,frame,1.47,1.37,cellGate.z+.19,.43,.55,.14);
  prison.lockSignal=box(root,signal,1.47,1.45,cellGate.z+.269,.151,.114,.033,false);
  prison.openSignal=iceGlow;
  sign(root,'ZELLE 07',0,3.64,cellGate.z+.157,2.33,.54,0,{ink:'#f1eddd',bg:'#43525c',size:52});
  sign(root,'ZELLENTRAKT',0,3.66,cellGate.z-.16,2.9,.52,Math.PI,{ink:'#efe4bc',bg:'#354851',size:50});
  const bed=group(root,-2.55,0,20.03);
  box(bed,frame,0,.45,0,1.31,.16,2.37);
  box(bed,material(0xb6b6a5),0,.57,0,1.25,.20,2.28);
  box(bed,teal,0,.69,.2,1.26,.053,1.78);
  box(bed,white,0,.73,-.75,.84,.11,.37);
  for(const x of [-.53,.53])for(const z of [-1.02,1.02])box(bed,frame,x,.24,z,.087,.49,.083);
  prison.obstacles.push({x:-2.55,z:20.03,w:1.33,d:2.38,h:.72});
  const wash=group(root,2.9,0,21.35);
  tube(wash,cement,0,.36,0,.24,.71,.255);
  round(wash,white,0,.66,-.14,.39,.15,.47);
  box(wash,cement,0,.89,.25,.61,.89,.22);
  prison.obstacles.push({x:2.9,z:21.35,w:1.1,d:1.21,h:1.4});
  sign(root,'LICHTFOLGE',3.61,2.17,19.68,1.69,.62,-Math.PI/2,{ink:'#365057',bg:'#d9e3dd',size:47,small:'2   ·   1   ·   3'});
  box(root,iceGlow,-.1,4.47,19.9,1.61,.058,.18,false);
  box(root,iceGlow,0,4.46,10.39,3.68,.064,.18,false);
  for(const side of [-1,1]){
    const tone=side<0?yellowStripe:teal;
    box(root,tone,side*8.75,.035,8.4,7.35,.018,1.1,false);
    sign(root,side<0?'WERKSTATT':'WACHGANG',side*8.75,3.28,7.47,6.5,.78,0,
      {ink:'#f9edd4',bg:side<0?'#563f31':'#244d56',size:54,small:side<0?'ROLLENDE BARRIEREN':'LICHTSCHRANKEN'});
    for(const dx of [-4.85,4.85])box(root,frame,side*8.75+dx,1.72,7.45,.295,3.44,.28);
    const exit=prisonExits[side<0?0:1];
    sign(root,side<0?'FLUGHAFENSTRASSE':'WESTEND',exit.x,3.4,-20.55,5.5,.69,0,{ink:'#e9f4e1',bg:'#35685e',size:51});
    box(root,frame,exit.x,1.54,-20.78,3.45,3.08,.25);
    box(root,teal,exit.x,1.56,-20.625,3.11,2.8,.07);
    box(root,iceGlow,exit.x,2.44,-20.574,1.24,.11,.047,false);
    box(root,material(0x567f71),exit.x,.044,-19.52,3.04,.036,1.94,false);
  }
  // Only the static part is batched so the gate and barriers can animate independently.
  metalGate.removeFromParent();
  batchTown(root);
  root.add(metalGate);
  for(const [i,z] of [2.95,-4.4,-11.6].entries()){
    const cart=group(root,-8.75,0,z);
    const width=3.25+i*.31;
    box(cart,frame,0,.27,0,width,.37,1.53);
    box(cart,cement,0,.85,0,width,.85,1.43);
    box(cart,yellowStripe,0,1.24,0,width+.07,.12,1.49);
    for(let x=-width/2+.31;x<width/2;x+=.57){
      box(cart,yellowStripe,x,.78,.74,.234,.43,.045,false).rotation.z=-.54;
    }
    for(const x of [-width*.37,width*.37])for(const dir of [-1,1]){
      const roller=tube(cart,dark,x,.141,dir*.54,.138,.085,.138);
      roller.rotation.z=Math.PI/2;
    }
    box(cart,glow,0,1.35,0,.22,.086,.15,false);
    prison.hazards.push({kind:'cart',model:cart,x:-8.75,z,w:width,d:1.47,phase:i*2.14,rate:1.05+i*.22});
  }
  for(const [i,z] of [1.5,-5.55,-13.55].entries()){
    const left=group(root,0,0,z),right=group(root,0,0,z);
    for(const screen of [left,right]){
      const haze=new T.MeshBasicMaterial({color:0xf97058,transparent:true,opacity:.43,depthWrite:false});
      box(screen,haze,0,.65,0,1,1.14,.101,false);
      for(const height of [.22,.65,1.07])box(screen,signal,0,height,0,1,.029,.039,false);
      box(screen,haze,0,.027,0,1,.017,.28,false);
    }
    for(const x of [3.54,13.96]){
      box(root,frame,x,.76,z,.21,1.51,.28);
      box(root,signal,x,1.49,z,.129,.14,.165,false);
    }
    prison.hazards.push({kind:'beam',left,right,x:8.75,z,w:2.7,d:.42,phase:i*2.36,rate:.87+i*.17});
  }
  return prison;
}
export function canWalkInPrison(prison,x,z,r=.36){
  if(!covers(prison.bounds,x,z,-r))return false;
  if(z<7.45&&(Math.abs(x)<3.26+r||Math.abs(x)>14.06-r))return false;
  if(!prison.released&&covers(cellGate,x,z,r))return false;
  return !prison.obstacles.some(obstacle=>covers(obstacle,x,z,r));
}
export function updatePrison(prison,t,player){
  prison.gate.position.x+=((prison.released?2.72:0)-prison.gate.position.x)*.14;
  if(prison.released)prison.lockSignal.material=prison.openSignal;
  for(const h of prison.hazards){
    const wave=Math.sin(t*h.rate+h.phase);
    if(h.kind==='cart'){
      h.x=-8.75+wave*3.16;
      h.model.position.x=h.x;
    }else{
      h.x=8.75+wave*3.82;
      const a=h.x-h.w/2,b=h.x+h.w/2;
      h.left.scale.x=Math.max(.03,a-3.48);
      h.left.position.x=(3.48+a)/2;
      h.right.scale.x=Math.max(.03,14.02-b);
      h.right.position.x=(b+14.02)/2;
    }
  }
  return player&&touchesPrisonHazard(prison,player);
}
export function touchesPrisonHazard(prison,player){
  return prison.hazards.some(h=>h.kind==='cart'?covers(h,player.x,player.z,.31):
    player.x>3.47&&player.x<14.04&&Math.abs(player.z-h.z)<h.d&&Math.abs(player.x-h.x)>h.w/2-.28);
}
