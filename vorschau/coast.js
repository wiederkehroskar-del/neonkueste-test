import * as T from './assets/3d/three.module.js';
import { fillIcons,icon,svg } from './icons.js';
import { places,cars,garage,shops,hotel,gate,helipad,militaryPad,roads,harborSites,docks,moorings,craftSpawns,packagePoint,islandShore,
  setupScene,newWorld,worldHeight,canMove,canSail,worldRects,updateWorld,disposeWorld,vehicle,person,setWeapon,animatePerson,helicopter,
  buildInterior,canWalkInside,watercraft,updateCraft,supplyCase,airport,runway,aircraftSpawns,makeAircraft,drawAircraft,onRunway,
  prisonSpawn,cellLock,prisonExits,buildPrison,canWalkInPrison,updatePrison,touchesPrisonHazard,placeSunShadows,
  militaryBase,baseBounds,baseRunway,baseHelipads,atMilitaryBase,weaponPickup,districtRoads,
  galleryDoor,warehouseDock,plazaMarket,villaMontana,lifeguardTower } from './coast-world.js';
import { loadStreetModels } from './assets/neon-street.js';
import { dialogue } from './assets/neon-dialogue.js';

const $=id=>document.getElementById(id);
const stage=$('stage'),sceneHost=$('scene'),modal=$('modal'),content=$('modal-content');
const soundtrack=$('soundtrack');
const gameTracks=[soundtrack.getAttribute('src'),'assets/neon-coast-alternate.mp3'];
let gameTrack=0;
soundtrack.volume=.22;
const voice=new Audio();
voice.volume=.87;
const key='neonkueste-3d-save';
const soundKey='neonkueste-sound';
const oldKey='berlin-berge-save-v1';
const nearest=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const ease=(rate,dt)=>1-Math.exp(-rate*dt);
const theme={
  fist:{name:'Fäuste',description:'Nahkampf',gap:.43,force:34},
  guns:[
    {name:'Kestrel',description:'Pistole',max:12,stock:96,gap:.28,force:30,range:60,sound:151},
    {name:'Boreal',description:'Schrotblaster',max:6,stock:42,gap:.72,force:68,range:23,sound:119},
    {name:'Mistral',description:'Kompaktblaster',max:25,stock:125,gap:.115,force:16,range:49,sound:190},
    {name:'Longview',description:'Gewehr',max:20,stock:100,gap:.21,force:39,range:83,sound:138},
    {name:'Ion Arc',description:'Impulswerfer',max:5,stock:30,gap:.83,force:95,range:45,sound:260},
    {name:'Dynamit',description:'Wurfgegenstand',max:3,stock:9,gap:.75,explosive:'dynamite'},
    {name:'Bombe',description:'Wurfgegenstand',max:2,stock:6,gap:.93,explosive:'bomb'},
    {name:'Arc-9',description:'Dienstkarabiner',max:24,stock:72,gap:.16,force:36,range:67,sound:175,loot:true},
    {name:'Aster',description:'Wachgewehr',max:18,stock:54,gap:.23,force:52,range:86,sound:131,loot:true},
  ],
};
function read(name){
  try{return JSON.parse(localStorage.getItem(name))||{};}catch{return {};}
}
const storage=read(key);
const legacy=Object.hasOwn(storage,'cash')?{}:read(oldKey);
const oldIds={taxi:'sun',sport:'coral',compact:'mariner',van:'silver'};
const ownedIds=new Set((Array.isArray(storage.owned)?storage.owned:Array.isArray(legacy.collected)?legacy.collected.map(id=>oldIds[id]):[]).filter(id=>cars.some(c=>c.id===id)));
const region=storage.jailed!==true&&ownedIds.size===4&&Object.hasOwn(places,storage.region)?storage.region:'coast';
const missionSteps=['meet','pickup','return','done'];
// Weitere Aufträge von Vera, nach dem ersten Paket. Jeder Schritt ist ein Ziel (at) oder „Fahndung abschütteln“ (lose).
const jobs=[
  {id:'ware',title:'Frische Ware',reward:600,offer:'jobWare',steps:[
    {at:warehouseDock,title:'Ware abholen',detail:'Hol die Kiste bei der Lagerhalle 3 in den Kunsthallen.',guide:'Weg zur Lagerhalle'},
    {at:plazaMarket,title:'Ab zum Markt',detail:'Bring die Kiste zur Plaza del Sol in Barrio Sol, bevor die Ware verdirbt.',guide:'Weg zur Plaza',timer:95},
  ]},
  {id:'bild',title:'Das Gemälde',reward:900,offer:'jobBild',steps:[
    {at:galleryDoor,title:'Gemälde holen',detail:'Hol das Gemälde bei der Galerie Nord in den Kunsthallen.',guide:'Weg zur Galerie',wanted:2},
    {at:villaMontana,title:'Zur Villa Montaña',detail:'Bring das Bild zur Villa Montaña in Las Colinas.',guide:'Weg zur Villa'},
  ]},
  {id:'tour',title:'Testfahrt',reward:700,offer:'jobTour',steps:[
    {at:{x:-150,z:-53,label:'Start · Colinas-Allee',icon:'pin'},car:true,title:'Zum Start',detail:'Fahr mit einem Auto zum Start an der Colinas-Allee.',guide:'Weg zum Start'},
    {at:{x:-150,z:190,label:'Kontrollpunkt 1',icon:'pin'},car:true,timer:28,title:'Kontrollpunkt 1',detail:'Fahr die Colinas-Allee hinunter bis zur Calle Sol.',guide:'Weg zum Kontrollpunkt'},
    {at:{x:0,z:190,label:'Kontrollpunkt 2',icon:'pin'},car:true,timer:20,title:'Kontrollpunkt 2',detail:'Weiter über die Calle Sol nach Osten.',guide:'Weg zum Kontrollpunkt'},
    {at:{x:0,z:43,label:'Kontrollpunkt 3',icon:'pin'},car:true,timer:20,title:'Kontrollpunkt 3',detail:'Hoch über die Ocean Avenue.',guide:'Weg zum Kontrollpunkt'},
    {at:{x:-150,z:-150,label:'Ziel · Kunsthallen',icon:'pin'},car:true,timer:34,title:'Ins Ziel',detail:'Ab ins Ziel bei den Kunsthallen.',guide:'Weg zum Ziel'},
  ]},
  {id:'koffer',title:'Heisse Ware',reward:1500,offer:'jobKoffer',steps:[
    {at:lifeguardTower,title:'Koffer am Strand',detail:'Hol den Koffer beim Rettungsturm 2 am Sonnenstrand.',guide:'Weg zum Strand',wanted:3},
    {lose:true,title:'Polizei abschütteln',detail:'Die Polizei sucht dich. Versteck dich, bis die Fahndung vorbei ist.',guide:'Fahndung abwarten'},
    {at:hotel,title:'Zurück zu Vera',detail:'Bring den Koffer ins Hotel Maré.',guide:'Weg zum Hotel'},
  ]},
];
for(const job of jobs)job.steps.forEach((step,i)=>{if(step.at)step.marker={...step.at,id:`job-${job.id}-${i}`,type:'job'};});
const footState=()=>({mode:'foot',speed:0,attack:0,shoot:0,car:null,boat:null,plane:null,heli:null,flying:0});
const startingPlayer=()=>({...places[region].spawn,...footState(),angle:0,hp:100,lastHit:-20,blockedUntil:0});
function arsenal(recovered=[]){
  const unlocked=new Set();
  const ammo=theme.guns.map((gun,index)=>{
    if(gun.loot&&!recovered.includes(index))return {rounds:0,stock:0};
    unlocked.add(index);
    return {rounds:gun.max,stock:gun.stock};
  });
  return {weapon:0,unlocked,ammo,reloadUntil:0,lastAttack:-10};
}
const savedCooldowns=Array.isArray(storage.robberies)?storage.robberies.filter(entry=>
  Array.isArray(entry)&&shops.some(shop=>shop.id===entry[0])&&Number.isFinite(entry[1])&&entry[1]>Date.now()):[];
const player=startingPlayer();
const game={
  region,owned:ownedIds,cash:Math.max(0,Number(storage.cash??legacy.cash)||0),
  jailed:storage.jailed===true,wanted:0,crimeAt:-60,lastSeen:-60,police:[],cruisers:[],civilians:[],cars:[],traffic:[],
  mission:missionSteps.includes(storage.mission)?storage.mission:'meet',interior:null,
  job:Number.isInteger(storage.job)?Math.max(0,Math.min(jobs.length,storage.job)):0,
  jobStep:Number.isInteger(storage.jobStep)&&storage.jobStep>=0?storage.jobStep:-1,jobUntil:0,crafts:[],patrol:null,caseModel:null,
  prison:null,fleeing:false,aircraft:[],helicopters:[],
  route:[],goal:null,nearby:null,pendingCar:null,
  ...arsenal(Array.isArray(storage.recovered)?storage.recovered:[]),
  cooldowns:new Map(savedCooldowns),effects:[],projectiles:[],helipad:null,overlays:new Map(),guards:[],drops:[],dropNumber:0,
};
const view={angle:0,pitch:-.025,ready:false,freeUntil:0};
const held=new Set();
let time=0;
let activeModal='';
let world;
let hero;
let scene;
let renderer;
let camera;
let audio;
let sound=read(soundKey).enabled!==false;
let toastTimer;
let speechTimer;
let hudFrame=0;
let radarFrame=0;
let pointer=null;
let drain=0;
const markers=$('markers');
const reticle=$('reticle');
const ray=new T.Vector3();
const cameraCenter=new T.Vector3();
const cameraFocus=new T.Vector3();
const hitOverlay=$('hit');
const money=new Intl.NumberFormat('de-CH');
const radar=$('radar').getContext('2d');
const panes=[$('pane-one'),$('pane-two')];
const lead={player,view,held,inventory:game,reticle,radar,hit:hitOverlay};
const guest={
  player:startingPlayer(),view:{...view},held:new Set(),
  inventory:arsenal(Array.isArray(storage.guestRecovered)?storage.guestRecovered:[]),reticle:$('reticle-two'),
  radar:$('radar-two').getContext('2d'),hit:$('hit-two'),camera:new T.PerspectiveCamera(55,1,.085,720),
};
const guestAppearance={player:true,coat:0x9b5849,skin:0xa26c51,hair:0x242021,pants:0x414252};
let dialogActor=lead;
const solo=[lead],pair=[lead,guest];
let participants=solo;
const partnerOf=actor=>participants===pair?(actor===lead?guest:lead):null;
const streetActors=()=>[...game.civilians,...game.police,...game.guards];
const occupied=vehicle=>participants.some(({player})=>[player.car,player.boat,player.heli,player.plane].includes(vehicle));
function resetView(actor,angle=actor.player.angle){
  Object.assign(actor.view,{angle,pitch:-.025,ready:false,freeUntil:0});
}
function clearInputs(){for(const actor of participants)actor.held.clear();}
function placeActor(actor,point,weapon=actor.inventory.weapon){
  Object.assign(actor.player,footState(),{x:point.x,z:point.z,angle:point.angle??0,blockedUntil:0});
  const {player,hero}=actor;
  hero.root.visible=true;
  hero.root.position.set(player.x,game.interior||game.prison?0:worldHeight(player.x,player.z),player.z);
  hero.root.rotation.y=-player.angle;
  setWeapon(hero,weapon);
  resetView(actor);
}
function beside(point,fallback=point){
  for(const [dx,dz] of [[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]]){
    const x=point.x+dx,z=point.z+dz;
    if(isWalkable(x,z,.39))return {x,z,angle:point.angle};
  }
  return fallback;
}
function parkGuest(){
  const {car,boat,plane,heli}=guest.player;
  if(car){car.speed=0;car.available=true;car.model.body.rotation.z=0;}
  if(boat){
    const berth=moorings.find(slot=>slot.id===guest.berth&&!game.crafts.some(craft=>craft.berth===slot.id))||
      sailingSpots(guest.player)[0];
    if(berth)tieUpCraft(boat,berth);
  }
  if(plane){
    if(plane.altitude>.01)Object.assign(plane,guest.planeParking);
    Object.assign(plane,{speed:0,altitude:0,pitch:0,bank:0});drawAircraft(plane,0);
  }
  if(heli){
    const {root,shadow}=heli.model;
    root.position.set(heli.x,worldHeight(heli.x,heli.z)+.1,heli.z);
    root.rotation.set(0,-heli.angle,0);
    shadow.visible=true;
    shadow.position.set(heli.x,worldHeight(heli.x,heli.z)+.035,heli.z);
  }
  Object.assign(guest.player,footState());
}
function toggleCoop(){
  if(!world)return;
  const joining=participants===solo;
  if(joining){
    participants=pair;
    const room=game.prison||game.interior;
    guest.hero=person(room?.root||world,guestAppearance);
    const spawn=game.prison?prisonSpawn:game.interior?{x:0,z:game.interior.exit.z-.8}:places[game.region].spawn;
    const point=player.mode==='foot'||isWalkable(player.x,player.z,.39)?beside(player,spawn):spawn;
    placeActor(guest,point,game.prison?-1:guest.inventory.weapon);
    guest.player.hp=100;guest.player.lastHit=-20;
    message('Spieler 2 ist dabei · Pfeiltasten und J zum Interagieren');
  }else{
    parkGuest();
    disposeWorld(guest.hero.root);
    guest.hero=null;
    participants=solo;
    message('Einzelspieler aktiv');
  }
  clearInputs();guest.held.clear();pointer=null;
  stage.classList.toggle('coop',joining);
  $('view-coop').setAttribute('aria-pressed',String(joining));
  panes[0].querySelector('.player-tag').hidden=!joining;
  for(const id of ['pane-two','split-divider','coop-keys'])$(id).hidden=!joining;
  $('solo-keys').hidden=joining;
  syncMarkers();resize();focusStage();
}
const effectGeo=new T.SphereGeometry(.04,5,4);
// Blut: Spritzer auf dem Boden und Lachen unter Getroffenen
const splatGeo=new T.CircleGeometry(1,16);splatGeo.rotateX(-Math.PI/2);
const bloodMat=new T.MeshStandardMaterial({color:0x4a0509,roughness:.5,metalness:0,envMapIntensity:.25,transparent:true,opacity:.92,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const groundAt=(x,z)=>game.interior?0:worldHeight(x,z);
// Autos sinken auf Trottoirs leicht ein; auf Hügeln stehen sie auf dem Gelände.
const carY=(x,z,sink)=>{const y=worldHeight(x,z);return y<=.16?y*sink:y-.16*(1-sink);};
function bloodSplat(x,z,size,pool=false){
  const mesh=new T.Mesh(splatGeo,bloodMat);
  mesh.position.set(x,groundAt(x,z)+(pool?.035:.03+Math.random()*.004),z);
  mesh.scale.set(size*(.7+Math.random()*.6),1,size*(.7+Math.random()*.6));
  mesh.rotation.y=Math.random()*Math.PI;
  if(pool)mesh.scale.multiplyScalar(.08);
  mesh.renderOrder=1;
  (game.interior?.root||world).add(mesh);
  game.effects.push({mesh,t:pool?75:50,splat:true,grow:pool?size:0});
  const splats=game.effects.filter(e=>e.splat);
  if(splats.length>160){const old=splats[0];old.t=0;}
}
const projectileGeo=new T.SphereGeometry(1,10,7);
const armaments={
  pulse:{color:0x9ae3ff,size:.145,speed:34,life:1.15,radius:1.25,damage:29},
  tracer:{color:0xffd89b,size:.101,speed:46,life:.89,radius:.76,damage:19},
  rocket:{color:0xffcf83,size:.186,speed:39,life:1.45,radius:3,damage:60},
  dynamite:{color:0xe37d67,size:.17,speed:8,life:.92,radius:3.35,damage:68},
  bomb:{color:0xce86dd,size:.219,speed:7,life:1.26,radius:4.2,damage:83},
  drop:{color:0xeead9a,size:.24,speed:0,life:3.5,radius:5.3,damage:88},
};
for(const type of Object.values(armaments))type.material=new T.MeshBasicMaterial({color:type.color});
const effectColors={
  brick:new T.MeshBasicMaterial({color:0xd5b38b}),
  red:new T.MeshBasicMaterial({color:0x7a0a12}),
  light:new T.MeshBasicMaterial({color:0xffd99b}),
  dust:new T.MeshBasicMaterial({color:0xdec0a8}),
};
function save(){
  const robberies=[...game.cooldowns].filter(([,until])=>until>Date.now());
  const recovered=[...game.unlocked].filter(index=>theme.guns[index].loot);
  const guestRecovered=[...guest.inventory.unlocked].filter(index=>theme.guns[index].loot);
  try{localStorage.setItem(key,JSON.stringify({owned:[...game.owned],cash:game.cash,region:game.region,jailed:game.jailed,
    mission:game.mission,job:game.job,jobStep:game.jobStep,robberies,recovered,guestRecovered}));}catch{}
}
function message(text){
  clearTimeout(toastTimer);
  $('toast').textContent=text;
  $('toast').classList.add('show');
  toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2800);
}
function rememberSound(enabled){
  sound=enabled;
  try{localStorage.setItem(soundKey,JSON.stringify({enabled}));}catch{}
}
function playGameMusic(){
  soundtrack.play().catch(error=>{
    if(sound&&error.name!=='AbortError')message('Die Hintergrundmusik konnte nicht gestartet werden.');
  });
}
function updateGameSound(){
  const button=$('sound');
  button.innerHTML=svg(sound?'sound':'mute');
  const label=sound?'Musik und Ton ausschalten':'Musik und Ton einschalten';
  button.title=label;
  button.setAttribute('aria-label',label);
  if(sound){
    playGameMusic();
  }else{
    soundtrack.pause();
    voice.pause();
    soundtrack.volume=.22;
  }
}
soundtrack.addEventListener('ended',()=>{
  gameTrack=(gameTrack+1)%gameTracks.length;
  soundtrack.src=gameTracks[gameTrack];
  if(sound)playGameMusic();
});
function stopSpeech(){
  clearTimeout(speechTimer);
  voice.pause();
  soundtrack.volume=.22;
  $('speech').hidden=true;
}
function speak(id,caption=true){
  const line=dialogue[id];
  if(!line)return;
  stopSpeech();
  if(caption){
    $('speaker').textContent=line.speaker;
    $('speech-text').textContent=line.text;
    $('speech').hidden=false;
    speechTimer=setTimeout(()=>$('speech').hidden=true,Math.max(3800,line.text.length*63));
  }
  if(sound){
    voice.src=`assets/voices/${id}.mp3`;
    soundtrack.volume=.084;
    voice.play().catch(()=>{if(voice.paused)soundtrack.volume=.22;});
  }
}
for(const event of ['ended','error'])voice.addEventListener(event,()=>soundtrack.volume=.22);
function audioTone(from,to,duration=.125,kind='triangle',gain=.069){
  if(!sound)return;
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume();
    const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;
    o.type=kind;o.frequency.setValueAtTime(from,now);o.frequency.exponentialRampToValueAtTime(to,now+duration);
    g.gain.setValueAtTime(gain,now);g.gain.exponentialRampToValueAtTime(.001,now+duration);
    o.connect(g).connect(audio.destination);o.start(now);o.stop(now+duration);
  }catch{}
}
function refresh(){
  const complete=game.owned.size===cars.length;
  $('cash').textContent=`${money.format(game.cash)} €`;
  const job=currentJob(),task=jobStepNow();
  const onMission=game.region==='coast'&&(game.mission!=='done'||Boolean(job));
  const total=game.mission==='done'&&job?job.steps.length:3;
  const step=game.mission==='done'?Math.max(0,game.jobStep):missionSteps.indexOf(game.mission);
  const [title,detail,guide]=game.mission==='done'?(task?[task.title,jobDetail(task),task.guide]:
    job?[`Neuer Auftrag: ${job.title}`,'Vera hat neue Arbeit für dich. Triff sie in der Lounge des Hotel Maré.','Weg zu Vera']:[]):{
    meet:['Die Familie Costa','Triff Vera in der Lounge des Hotel Maré.','Weg zu Vera'],
    pickup:['Paket am Leuchtturm','Hol Veras Paket auf der Leuchtturminsel. Die Boote liegen im Yachthafen.','Weg zur Insel'],
    return:['Zurück zu Vera','Bring das Paket zur Lounge im Hotel Maré.','Weg zum Hotel'],
  }[game.mission]||[];
  const progress=onMission?step:game.owned.size;
  $('inventory').textContent=onMission?`${step+1} / ${total}`:`${game.owned.size} / ${cars.length}`;
  $('progress').style.gridTemplateColumns=onMission?`repeat(${total},1fr)`:'repeat(4,1fr)';
  $('progress').innerHTML=Array.from({length:onMission?total:cars.length},(_,index)=>`<i class="${index<progress?'done':''}"></i>`).join('');
  $('mission-title').textContent=onMission?title:complete?'Freie Fahrt':'Füll die Garage';
  $('mission-detail').textContent=onMission?detail:complete?'Fahr über die Küstenstrasse nach Korallenhafen oder Sierra Verde.':'Sammle vier verschiedene Autos und schalte die Küstenstrasse frei.';
  $('district').textContent=places[game.region].sign;
  $('guide-text').textContent=player.mode==='car'&&!game.owned.has(player.car.id)?'Zur Garage fahren':onMission?guide:
    complete?(player.mode==='car'?'Zur Küstenstrasse':game.region==='coast'?'Auto auswählen':'Zum Auto'):game.owned.size?'Nächstes Auto finden':'Erstes Auto finden';
  $('stars').innerHTML=Array.from({length:3},(_,i)=>icon('star',i<game.wanted?'wanted':'')).join('');
  $('stars').setAttribute('aria-label',`${game.wanted} von 3 Fahndungssternen`);
  for(const id of ['view-harbor','view-airport','view-garage'])$(id).disabled=Boolean(game.prison);
  if(game.prison){
    const unlocked=game.prison.released;
    $('district').textContent='ZELLENTRAKT';
    $('mission-title').textContent=unlocked?'Finde einen Ausgang':'Aus der Zelle';
    $('mission-detail').textContent=unlocked?'Wähle die Werkstatt oder den Wachgang. Weiche den Hindernissen aus.':'Dein Bargeld wurde eingezogen. Geh zum Lichtschloss an der Zellentür.';
    $('guide-text').textContent='Fluchtwege ansehen';
    $('inventory').textContent=unlocked?'2 / 2':'1 / 2';
    $('progress').style.gridTemplateColumns='repeat(2,1fr)';
    $('progress').innerHTML=`<i class="${unlocked?'done':''}"></i><i></i>`;
  }else if(game.fleeing&&game.wanted){
    $('mission-title').textContent='Flucht aus Palmenbucht';
    $('mission-detail').textContent='Am Flughafen stehen das Sportflugzeug und die F-118 bereit.';
    $('guide-text').textContent=player.mode==='plane'?'Flugsteuerung':'Zur F-118';
  }
  updateWeapon();
}
function updateWeapon(){
  const selected=game.weapon;
  const weapon=theme.guns[selected]||theme.fist;
  const stock=game.ammo[selected];
  const boating=player.mode==='boat';
  const flying=player.mode==='plane',rotor=player.mode==='heli';
  $('weapon-name').textContent=flying?player.plane.name:boating?player.boat.name:rotor?player.heli.label:game.prison?'Zelle 07':weapon.name;
  $('weapon-slots').hidden=flying||rotor||Boolean(game.prison);
  $('altitude-controls').hidden=!(flying||rotor);
  $('touch-combat').hidden=Boolean(game.prison);
  $('touch-melee').hidden=flying||rotor;
  $('touch-drop').hidden=!flying;
  $('reticle').hidden=Boolean(game.prison);
  const ridingGun=(player.mode==='car'||boating)&&selected>=0&&!weapon.explosive;
  const inVehicle=player.mode!=='foot'&&!game.prison;
  $('flight-payload').hidden=!inVehicle;
  // Geschwindigkeit und Schüsse in jedem Fahrzeug
  const kmh=Math.round(Math.abs(player.speed)*(player.mode==='car'?4.4:3.6));
  const tempo=boating?`Tempo ${Math.round(Math.abs(player.speed)*1.94)} kn`:`Tempo ${kmh} km/h`;
  $('flight-payload').textContent=!inVehicle?'':
    flying?`${tempo} · Höhe ${Math.round(Math.max(0,player.flying))} m\nF · Raketen ${player.plane.rockets}    B · Bomben ${player.plane.bombs}`:
    rotor?`${tempo} · Höhe ${Math.round(player.flying)} m\nF · ${player.heli.military?'MG':'Schüsse'}: ${player.heli.rounds} übrig`:
    ridingGun&&stock?`${tempo}\nF · ${weapon.name}: ${stock.rounds} Schuss · ${stock.stock} Reserve`:`${tempo}\nKeine Schusswaffe · 1–9 wählen`;
  const driving=player.mode==='car'||player.mode==='boat';
  const craft=player.mode==='boat'?player.boat:player.car;
  $('weapon-kind').textContent=boating?(craft.kind==='jetski'?'JETSKI':'SPORTBOOT'):driving?craft.name.toUpperCase():
    rotor?'FLUGHÖHE':weapon.description.toUpperCase();
  $('weapon-icon').innerHTML=svg(driving?player.mode:player.mode==='heli'?'heli':selected<0?'spark':'target');
  $('ammo').textContent=driving?`${Math.round(Math.abs(player.speed)*(player.mode==='boat'?1.94:4.4))}`:player.mode==='heli'?`${Math.round(player.flying)}`:stock?stock.rounds:'';
  $('reserve').textContent=driving?(player.mode==='boat'?' kn':' km/h'):player.mode==='heli'?' m':stock?` / ${stock.stock}`:'';
  if(flying){
    $('weapon-kind').textContent=player.flying>0?'FLUGHÖHE':'STARTBAHN';
    $('weapon-icon').innerHTML=svg('plane');
    $('ammo').textContent=String(Math.round(player.flying>0?player.flying:player.speed*3.6));
    $('reserve').textContent=player.flying>0?' m':' km/h';
  }else if(game.prison){
    $('weapon-kind').textContent='GEFÄNGNIS';
    $('weapon-icon').innerHTML=svg('lock');
    $('ammo').textContent=game.prison.retries>0?String(game.prison.retries):'';
    $('reserve').textContent=game.prison.retries>0?' Fehlversuche':'';
  }
  for(const button of $('weapon-slots').children){
    const index=Number(button.dataset.weapon);
    button.classList.toggle('selected',index===selected);
    button.disabled=index>=0&&!game.unlocked.has(index);
  }
}
for(const [index,w] of [theme.fist,...theme.guns].entries()){
  const button=document.createElement('button');
  button.type='button';
  button.dataset.weapon=String(index-1);
  button.title=w.loot?`${w.name} · Von einer Spielfigur aufhebbar`:w.name;
  button.setAttribute('aria-label',w.name);
  button.textContent=index||'G';
  button.addEventListener('click',()=>select(index-1));
  $('weapon-slots').append(button);
}
function select(index,actor=lead){
  const {player,hero,inventory}=actor;
  if(index<-1||index>=theme.guns.length||!hero||game.jailed||player.mode==='plane')return;
  if(index>=0&&!inventory.unlocked.has(index))return;
  if(index!==inventory.weapon)inventory.lastAttack=-10;
  inventory.weapon=index;inventory.reloadUntil=0;
  setWeapon(hero,player.mode==='boat'?-1:index);
  if(actor===lead)updateWeapon();
}
function focusStage(){stage.focus({preventScroll:true});}
function closeModal(){if(modal.open)modal.close();}
function openModal(kind,title,kicker,markup,locked=false){
  activeModal=kind;
  $('modal-title').textContent=title;
  $('modal-kicker').textContent=kicker;
  $('modal-close').hidden=locked;
  content.innerHTML=markup;
  clearInputs();
  if(!modal.open)modal.showModal();
}
function showHelp(){
  openModal('help','Steuerung','NEONKÜSTE · SPIELMENÜ',`
    <div class="modal-rows">
      <div class="modal-row"><span>Vorwärts und rückwärts</span><span><kbd>W</kbd> <kbd>S</kbd></span></div>
      <div class="modal-row"><span>Drehen und lenken</span><span><kbd>A</kbd> <kbd>D</kbd></span></div>
      <div class="modal-row"><span>Umsehen</span><span>Maus ziehen oder <kbd>Q</kbd> / <kbd>C</kbd></span></div>
      <div class="modal-row"><span>Sprechen, einsteigen und am Steg anlegen</span><kbd>E</kbd></div>
      <div class="modal-row"><span>Schlagen / zur Faust wechseln</span><kbd>G</kbd></div>
      <div class="modal-row"><span>Schuss / gewählte Waffe einsetzen</span><span><kbd>F</kbd> oder Klick</span></div>
      <div class="modal-row"><span>Waffe wählen / nachladen</span><span><kbd>1</kbd>–<kbd>9</kbd> / <kbd>R</kbd></span></div>
      <div class="modal-row"><span>Flugzeugrakete / Bordwaffe / Bombenabwurf</span><span><kbd>F</kbd> <kbd>B</kbd></span></div>
      <div class="modal-row"><span>Sprinten und im Flug steigen</span><kbd>SHIFT</kbd></div>
      <div class="modal-row"><span>Im Flug sinken</span><kbd>LEER</kbd></div>
    </div>
    <p><strong>2 Spieler auf einer Tastatur</strong></p>
    <div class="modal-rows">
      <div class="modal-row"><span>Spieler 2 bewegt und lenkt</span><kbd>↑ ↓ ← →</kbd></div>
      <div class="modal-row"><span>Interagieren, schiessen, schlagen</span><span><kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd></span></div>
      <div class="modal-row"><span>Waffe wechseln, nachladen</span><span><kbd>U</kbd> <kbd>H</kbd></span></div>
      <div class="modal-row"><span>Sprinten oder steigen, sinken, Bombe abwerfen</span><span><kbd>I</kbd> <kbd>O</kbd> <kbd>P</kbd></span></div>
    </div><p>Im Einzelspieler funktionieren auch die Pfeiltasten. Auf dem Handy kannst du die Kamera mit dem Finger drehen.</p>`);
}
function showGarage(actor=lead){
  dialogActor=actor;
  openModal('garage','Deine Garage',`${game.owned.size} / 4 AUTOS`,`
    <p>Parke die vier markierten Autos hier. Danach kannst du zu den Dörfern fahren.</p>
    <div class="modal-rows">${cars.map(car=>`<div class="modal-row"><strong>${car.name}</strong>${game.owned.has(car.id)?`<button data-take="${car.id}">Ausfahren</button>`:'<span>Noch zu finden</span>'}</div>`).join('')}</div>
    ${game.region==='coast'?`<div class="modal-actions"><button class="modal-button" data-route="garage">Weg zur Garage</button>
      ${game.owned.size<cars.length?'<button class="modal-button" data-route="next-car">Nächstes Auto finden</button>':''}</div>`:''}`);
}
const moneyText=amount=>`${money.format(amount)} €`;
const robberyReady=shop=>(game.cooldowns.get(shop.id)||0)<=Date.now();
const lotteryPrizes=[
  {limit:.02,value:2000,chance:'2 %'},{limit:.12,value:200,chance:'10 %'},
  {limit:.4,value:50,chance:'28 %'},{limit:1,value:0,chance:'60 %'},
];
const ticketPrice=25;
function showRegister(shop,actor=lead){
  dialogActor=actor;
  const label=game.interior.service.label;
  const robLabel=shop.id==='villa'?'Schmuck mitnehmen':'Kasse ausrauben';
  const robbery=robberyReady(shop)?
    `<div class="modal-row"><strong>${label} · ${moneyText(shop.pay)}</strong><button data-shop="${shop.id}">${robLabel}</button></div>`:
    '<p>Die Kasse wurde vor Kurzem geleert.</p>';
  const lottery=shop.kind==='lotto'?`
    <div class="modal-row"><div><strong>Ein Rubbellos für ${moneyText(ticketPrice)}</strong><p>Jedes Los nutzt Spielgeld.</p></div>
    <button data-lotto="${shop.id}" ${game.cash<ticketPrice?'disabled':''}>Los kaufen</button></div>
    ${game.cash<ticketPrice?'<p>Dir fehlt noch Spielgeld für ein Los.</p>':''}
    <div class="prize-lines">${lotteryPrizes.map(prize=>`<span><strong>${moneyText(prize.value)}</strong><small>${prize.chance}</small></span>`).join('')}</div>`:'';
  openModal('shop',shop.label,label.toUpperCase(),`<div class="modal-rows">${lottery}${robbery}</div>`);
}
function buyTicket(shop){
  if(activeModal!=='shop'||shop.kind!=='lotto'||game.interior?.place!==shop||game.cash<ticketPrice)return;
  const roll=Math.random();
  const prize=lotteryPrizes.find(prize=>roll<prize.limit).value;
  game.cash+=prize-ticketPrice;
  refresh();save();closeModal();
  if(prize)audioTone(450,760,.35);
  message(prize?`Lotto · Du gewinnst ${moneyText(prize)}!`:'Lotto · Dieses Los ist eine Niete.');
}
function robBusiness(shop,actor=lead){
  if(game.interior?.place!==shop||!robberyReady(shop))return;
  const bank=shop.kind==='bank';
  game.cash+=shop.pay;
  game.cooldowns.set(shop.id,Date.now()+(bank?240000:42000));
  closeModal();raiseWanted(bank?3:2,actor);refresh();save();
  speak('robbed');
  message(`+${moneyText(shop.pay)} · ${bank?'Tresor geleert':'Polizei alarmiert'}`);
}
function showVault(bank,actor){
  if(!robberyReady(bank)){
    openModal('vault',bank.label,'TRESOR','<p>Der Tresor wurde vor Kurzem geleert.</p>');
    return;
  }
  const symbols=['●','◆','▲'];
  const names=['Kreis','Raute','Dreieck'];
  const pattern=bank.id==='meridian-bank'?[2,0,1,0]:[1,2,0];
  let next=0,alarm=false;
  openModal('vault',bank.label,'TRESOR',`
    <p>Der Tresor enthält <strong>${moneyText(bank.pay)}</strong>. Wiederhole die Symbolfolge des Impulsschlosses.</p>
    <div class="vault-pattern" aria-label="${pattern.map(i=>names[i]).join(', ')}">${pattern.map(i=>`<span>${symbols[i]}</span>`).join('')}</div>
    <div class="puzzle">${symbols.map((symbol,i)=>`<button data-vault="${i}" aria-label="${names[i]}">${symbol}</button>`).join('')}</div>
    <p id="vault-status" role="status">0 von ${pattern.length} Symbolen</p>`);
  for(const button of content.querySelectorAll('[data-vault]'))button.addEventListener('click',()=>{
    if(!alarm){raiseWanted(3,actor);alarm=true;}
    if(pattern[next]!==Number(button.dataset.vault)){
      next=0;
      $('vault-status').textContent='Falsches Symbol. Beginne mit dem ersten Zeichen.';
    }else{
      next++;
      if(next===pattern.length){robBusiness(bank,actor);return;}
      $('vault-status').textContent=`${next} von ${pattern.length} Symbolen`;
    }
    content.querySelectorAll('.vault-pattern span').forEach((slot,index)=>slot.classList.toggle('on',index<next));
  });
}
function showCity(){
  if(game.prison){showPrisonRoutes();return;}
  const rows=destinations=>destinations.map(place=>`<div class="modal-row">
    <strong>${icon(place.icon)} ${place.label}</strong><button data-place="${place.id}">Weg zeigen</button></div>`).join('');
  const groups=[
    ['Banken',shops.filter(shop=>shop.kind==='bank')],
    ['Lotto',shops.filter(shop=>shop.kind==='lotto')],
    ['Läden',shops.filter(shop=>shop.kind!=='bank'&&shop.kind!=='lotto')],
    ['Flugplätze',[militaryBase,airport]],
  ];
  openModal('city','Stadtplan','PALMENBUCHT',groups.map(([label,places])=>
    `<h3>${label}</h3><div class="modal-rows city-locations">${rows(places)}</div>`).join(''));
}
function showHarbor(){
  openModal('harbor','Hafen','PALMENBUCHT',`<div class="modal-rows">${harborSites.map(site=>
    `<div class="modal-row"><div><strong>${site.label}</strong><p>${site.description}</p></div><button data-harbor="${site.id}">Weg zeigen</button></div>`).join('')}</div>`);
}
function showVera(){
  if(game.mission==='done'){
    const job=currentJob(),task=jobStepNow();
    const text=task?task.detail:job?dialogue[job.offer].text:dialogue.veraAllDone.text;
    openModal('mafia','Vera Costa','MAFIA · FAMILIE COSTA',`<p>${text}</p>
      ${job&&!task?`<div class="modal-actions"><button class="modal-button" data-job="${job.id}">Auftrag annehmen</button></div>`:''}`);
    if(!task)speak(job?job.offer:'veraAllDone',false);
    return;
  }
  const line={meet:'veraOffer',pickup:'veraWait',return:'veraReward',done:'veraDone'}[game.mission];
  const button={meet:'Auftrag annehmen',return:'Paket übergeben'}[game.mission];
  openModal('mafia','Vera Costa','MAFIA · FAMILIE COSTA',`<p>${dialogue[line==='veraReward'?'veraDone':line].text}</p>
    ${button?`<div class="modal-actions"><button class="modal-button" data-mission="${game.mission}">${button}</button></div>`:''}`);
  if(game.mission!=='return')speak(line,false);
  else{
    const text=content.querySelector('p');
    text.textContent='Du hast das Paket. Gib es mir, dann bekommst du die vereinbarte Belohnung.';
  }
}
function currentJob(){return game.mission==='done'&&game.job<jobs.length?jobs[game.job]:null;}
function jobStepNow(){const job=currentJob();return job&&game.jobStep>=0?job.steps[game.jobStep]??null:null;}
function jobDetail(task){
  return game.jobUntil?`${task.detail} Noch ${Math.max(0,Math.ceil(game.jobUntil-time))} s.`:task.detail;
}
function beginJobStep(){
  const task=jobStepNow();
  game.jobUntil=task?.timer?time+task.timer:0;
  cancelRoute();syncMarkers();refresh();save();
}
function failJob(text){
  game.jobStep=-1;game.jobUntil=0;
  cancelRoute();syncMarkers();refresh();save();
  message(text);audioTone(300,160,.3);
}
function advanceJob(){
  const job=currentJob(),task=jobStepNow();
  if(!task)return;
  if(game.prison){failJob(`Auftrag gescheitert · ${job.title}. Vera gibt dir noch eine Chance.`);return;}
  if(game.interior||game.region!=='coast')return;
  if(task.timer&&!game.jobUntil)game.jobUntil=time+task.timer;
  if(game.jobUntil){
    if(time>game.jobUntil){failJob(`Zu spät! Sprich nochmal mit Vera, um es neu zu versuchen.`);return;}
    const text=jobDetail(task);
    if($('mission-detail').textContent!==text)$('mission-detail').textContent=text;
  }
  const reached=task.lose?game.wanted===0:participants.some(({player})=>
    nearest(player,task.at)<(task.car?7.5:3.4)&&(!task.car||player.mode==='car'));
  if(!reached)return;
  if(task.wanted)raiseWanted(task.wanted);
  audioTone(370,680,.21);
  if(game.jobStep+1<job.steps.length){
    game.jobStep++;beginJobStep();
    message(jobStepNow().title);
  }else{
    game.cash+=job.reward;game.job++;game.jobStep=-1;game.jobUntil=0;
    cancelRoute();syncMarkers();refresh();save();
    message(`Auftrag erledigt · ${job.title} · +${money.format(job.reward)} €`);
  }
}
function changeMission(step){
  game.mission=step;
  if(game.caseModel)game.caseModel.visible=step==='pickup';
  syncMarkers();refresh();save();
}
function collectPackage(actor=lead){
  if(game.mission!=='pickup')return;
  changeMission('return');
  raiseWanted(2,actor);
  message('Paket aufgenommen. Bring es zurück ins Hotel Maré.');
  audioTone(370,680,.21);
}
function together(actor,range,requiresFoot=false){
  const partner=partnerOf(actor);
  if(!partner)return true;
  const other=partner.player;
  if(nearest(actor.player,other)<=range&&(requiresFoot?other.mode==='foot':onLand(other)))return true;
  message(requiresFoot?'Kommt beide zu Fuss zum Eingang oder Ausgang.':'Kommt für die Weiterfahrt zusammen.');
  return false;
}
function updateRoom(place,actor=lead){
  if(game.interior||actor.player.mode!=='foot'||!together(actor,7,true))return;
  stopSpeech();cancelRoute();
  const room=buildInterior(scene,place);
  const position=({player})=>({x:player.x,z:player.z,angle:player.angle});
  room.outside=position(lead);
  room.guestOutside=participants===pair?position(guest):null;
  game.interior=room;
  world.visible=false;
  for(const member of participants){
    room.root.add(member.hero.root);
    placeActor(member,{x:member===lead?0:1.15,z:room.exit.z-.8,angle:0});
  }
  syncMarkers();
  if(place.kind==='bank')message('Der Tresor liegt hinten in der Schalterhalle.');
  else if(place.kind==='lotto')message('Lose gibt es am Schalter.');
  else if(place.type==='shop')speak(place.id);
  else message('Vera wartet hinten in der Lounge.');
}
function leaveRoom(){
  const room=game.interior;
  if(!room)return;
  stopSpeech();clearEffects();
  for(const actor of participants)world.add(actor.hero.root);
  disposeWorld(room.root);
  game.interior=null;
  world.visible=true;
  const angle=room.place.angle;
  const exit={x:room.place.x+Math.sin(angle)*.7,z:room.place.z+Math.cos(angle)*.7,angle:Math.atan2(Math.sin(angle),-Math.cos(angle))};
  const outside=canMove(game.region,exit.x,exit.z,.37)?exit:{...room.outside,angle:exit.angle};
  placeActor(lead,outside);
  if(participants===pair)placeActor(guest,beside(outside,room.guestOutside||outside));
  if(game.wanted)game.lastSeen=time;
  cancelRoute();syncMarkers();
}
function showTravel(actor=lead){
  const {player}=actor;
  if(game.owned.size!==4){message('Für die Küstenstrasse musst du die Garage füllen.');return;}
  if(player.mode!=='car'){message('Für diese Fahrt brauchst du ein Auto.');return;}
  if(game.wanted){message('Häng erst die Polizei ab.');return;}
  if(!together(actor,14))return;
  dialogActor=actor;
  openModal('travel','Küstenstrasse','REISEZIELE',`<div class="modal-rows">${Object.entries(places).filter(([id])=>id!==game.region).map(([id,place])=>`<div class="modal-row"><div><strong>${place.name}</strong><p>${place.detail}</p></div><button data-travel="${id}">Losfahren</button></div>`).join('')}</div>`);
}
function beginPrison(){
  if(game.prison)return;
  game.prison=buildPrison(scene);
  game.prison.startedAt=time;
  world.visible=false;
  for(const actor of participants){
    game.prison.root.add(actor.hero.root);
    placeActor(actor,actor===lead?prisonSpawn:beside(prisonSpawn),-1);
  }
  clearInputs();cancelRoute();
  updatePrison(game.prison,0);
  syncMarkers();refresh();
  message(participants===pair?'Festgenommen. Öffnet gemeinsam das Lichtschloss.':'Festgenommen. Drücke E am Lichtschloss der Zelle.');
}
function showCellLock(){
  if(!game.prison||game.prison.released)return;
  const sequence=[2,1,3];
  let step=0;
  openModal('cell-lock','Lichtschloss','ZELLENTRAKT',`
    <p>Dein Bargeld wurde eingezogen. Die Zellentür öffnet sich mit der richtigen Lichtfolge.</p>
    <p><strong>Lichtfolge</strong> &nbsp; 2 → 1 → 3</p>
    <div class="puzzle">${[1,2,3].map(n=>`<button data-light="${n}" aria-label="Licht ${n}">${n}</button>`).join('')}</div>
    <p id="puzzle-message" role="status">0 von 3 Lichtern</p>`);
  for(const button of content.querySelectorAll('[data-light]'))button.addEventListener('click',()=>{
    if(Number(button.dataset.light)!==sequence[step]){
      step=0;content.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));
      $('puzzle-message').textContent='Beginne wieder mit Licht 2.';
      return;
    }
    button.classList.add('on');step++;
    $('puzzle-message').textContent=`${step} von 3 Lichtern`;
    if(step===3){
      game.prison.released=true;
      closeModal();syncMarkers();refresh();
      audioTone(420,690,.23);
      message('Zellentür offen. Links zur Werkstatt, rechts in den Wachgang.');
    }
  });
}
function showPrisonRoutes(){
  openModal('prison-routes','Zwei Fluchtwege','ZELLENTRAKT',`
    <p>Öffne das Lichtschloss und geh zum Ende eines Flügels. Drücke am Ausgang E.</p>
    <div class="modal-rows">
      <div class="modal-row"><strong>Werkstatt · links</strong><span>Rollende Barrieren. Der Ausgang führt zur Flughafenstrasse.</span></div>
      <div class="modal-row"><strong>Wachgang · rechts</strong><span>Bewegliche Lichtschranken. Der Ausgang führt ins Westend.</span></div>
    </div>`);
}
function leavePrison(exit,actor=lead){
  if(!game.prison?.released||!together(actor,5.8,true))return;
  for(const member of participants)world.add(member.hero.root);
  disposeWorld(game.prison.root);
  game.prison=null;
  game.jailed=false;game.fleeing=true;
  world.visible=true;
  placeActor(lead,exit.arrival);
  if(participants===pair)placeActor(guest,beside(exit.arrival));
  clearInputs();cancelRoute();
  syncMarkers();save();raiseWanted(2,actor);
  message(exit.id==='workshop'?'Ausgebrochen. Am Flughafen stehen die Flugzeuge bereit.':'Ausgebrochen. Du kannst zum Flughafen fliehen.');
}
function advancePrison(){
  const prison=game.prison;
  if(!prison)return;
  updatePrison(prison,time-prison.startedAt);
  for(const actor of participants){
    if(actor.player.blockedUntil>time||!touchesPrisonHazard(prison,actor.player))continue;
    prison.retries++;
    placeActor(actor,actor===lead?prisonSpawn:beside(prisonSpawn),-1);
    actor.player.blockedUntil=time+.45;
    actor.held.clear();
    if(actor===lead)cancelRoute();
    refresh();
    audioTone(255,71,.28);
    message(participants===solo?'Hindernis berührt. Du bist zurück in der Zelle.':
      `${actor===lead?'Spieler 1':'Spieler 2'} ist wieder in der Zelle.`);
  }
}
function isWalkable(x,z,radius){
  if(game.prison)return canWalkInPrison(game.prison,x,z,radius);
  return game.interior?canWalkInside(game.interior,x,z,radius):canMove(game.region,x,z,radius);
}
function routeTo(place){
  if(!renderer)return;
  if(game.prison){showPrisonRoutes();return;}
  if(player.mode==='heli'||player.mode==='plane'){game.goal=place;message(place.label);return;}
  if(game.interior&&!game.interior.spots.includes(place)){
    routeTo(game.interior.exit);
    message('Verlass zuerst das Gebäude.');
    return;
  }
  const boating=player.mode==='boat';
  if(boating&&place.type!=='dock'){
    const site=place.id==='package'||place.x>104?'lighthouse':harborSites.some(p=>p.id===place.id)?place.id:'marina';
    const berth=sailingSpots().find(p=>p.site===site);
    if(!berth){message('Dort ist gerade kein Liegeplatz frei.');return;}
    place=berth;
  }
  if(!boating&&!game.interior&&game.region==='coast'&&(player.x>104)!==(place.x>104)){
    guideToBoat();
    return;
  }
  const traversable=boating?canSail:isWalkable;
  const gap=boating?.65:place.type==='car'?2.25:place.type==='garage'?2.1:place.type==='heli'?3.25:1.1;
  const approaches=[{x:place.x,z:place.z},...Array.from({length:12},(_,i)=>({
    x:place.x+Math.sin(i*Math.PI/6)*gap,z:place.z+Math.cos(i*Math.PI/6)*gap,
  }))].filter(p=>traversable(p.x,p.z,boating?.65:player.mode==='car'?.85:.34)).sort((a,b)=>nearest(a,player)-nearest(b,player));
  for(const end of approaches){
    const route=findPath(player,end,traversable,Boolean(game.interior));
    if(!route)continue;
    game.route=route;
    game.goal=place;
    return;
  }
  message('Dorthin führt gerade kein Weg.');
}
function findPath(start,end,traversable=isWalkable,inside=false){
  const step=inside?.67:2.6;
  const bounds=game.interior?.bounds;
  const cols=inside?Math.ceil(bounds.w/step)+3:154,rows=inside?Math.ceil(bounds.d/step)+3:191;
  const offsetX=inside?-bounds.w/2-step:-205,offsetZ=inside?-bounds.d/2-step:-271;
  const margin=inside?.36:.81;
  const position=(x,z)=>({x:offsetX+x*step,z:offsetZ+z*step});
  const index=(x,z)=>z*cols+x;
  const nodes=$point=>{
    const x=clamp(Math.round(($point.x-offsetX)/step),0,cols-1),z=clamp(Math.round(($point.z-offsetZ)/step),0,rows-1);
    const candidates=[];
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      const a=x+dx,b=z+dz;
      if(a>=0&&b>=0&&a<cols&&b<rows&&traversable(offsetX+a*step,offsetZ+b*step,margin))
        candidates.push({x:a,z:b,id:index(a,b),cost:nearest(position(a,b),$point)});
    }
    return candidates.sort((a,b)=>a.cost-b.cost);
  };
  const direct=nearest(start,end);
  const pieces=Math.max(1,Math.ceil(direct/(inside?.27:.55)));
  if(direct<30&&Array.from({length:pieces+1},(_,i)=>i/pieces).every(i=>
    traversable(start.x+(end.x-start.x)*i,start.z+(end.z-start.z)*i,margin)))return [end];
  const a=nodes(start)[0],b=nodes(end)[0];
  if(!a||!b)return null;
  const parents=new Int32Array(cols*rows);parents.fill(-1);
  const cost=new Float32Array(cols*rows);cost.fill(Infinity);
  const pending=[{...a,f:0,g:0}];
  cost[a.id]=0;
  let visited=0;
  while(pending.length&&visited<12000){
    let best=0;
    for(let i=1;i<pending.length;i++)if(pending[i].f<pending[best].f)best=i;
    const here=pending[best];
    pending[best]=pending.at(-1);pending.pop();
    if(here.g>cost[here.id]+.001)continue;
    visited++;
    if(here.id===b.id){
      const list=[end];
      for(let id=b.id;id>=0;id=parents[id]) list.push(position(id%cols,Math.floor(id/cols)));
      list.reverse();
      if(list.length>2 && nearest(list[0],start)<1.1)list.shift();
      return list;
    }
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
      const x=here.x+dx,z=here.z+dz;
      if(x<0||z<0||x>=cols||z>=rows)continue;
      const id=index(x,z),length=here.g+(dx&&dz?1.414:1);
      if(length>=cost[id]-.001)continue;
      const p=position(x,z),mid=position(x-dx*.5,z-dz*.5);
      if(!traversable(p.x,p.z,margin)||!traversable(mid.x,mid.z,margin))continue;
      cost[id]=length;parents[id]=here.id;
      pending.push({x,z,id,g:length,f:length+Math.hypot(x-b.x,z-b.z)});
    }
  }
  return null;
}
const turn=(current,desired,rate)=>current+Math.atan2(Math.sin(desired-current),Math.cos(desired-current))*rate;
function move(entity,dx,dz,radius){
  const x=entity.x+dx,z=entity.z+dz;
  if(isWalkable(x,z,radius)){entity.x=x;entity.z=z;return true;}
  let moved=false;
  if(isWalkable(x,entity.z,radius)){entity.x=x;moved=true;}
  if(isWalkable(entity.x,z,radius)){entity.z=z;moved=true;}
  return moved;
}
function markPlace(place){
  const id=place.id||place.type;
  if(game.overlays.has(id))return;
  const marker=document.createElement('button');
  marker.type='button';
  marker.className='marker';
  marker.innerHTML=icon(place.icon||'car')+`<span>${place.label||place.name}</span>`;
  marker.addEventListener('click',()=>{
    focusStage();
    const current=game.overlays.get(id)?.place;
    if(current)routeTo(current);
  });
  markers.append(marker);
  game.overlays.set(id,{node:marker,place});
}
function spots(actor=lead){
  const {player}=actor;
  if(game.prison)return game.prison.released?prisonExits:[cellLock];
  if(game.interior)return game.interior.spots;
  if(player.mode==='boat')return sailingSpots(player);
  const veh=game.cars.filter(c=>c!==player.car && c.available);
  const social=game.civilians.filter(npc=>npc.talk&&!npc.dead).map(npc=>npc.talk);
  if(game.region!=='coast')return [gate,...veh,...social,...game.drops];
  const boats=game.crafts.filter(craft=>craft.berth).map(craft=>craft.stop);
  const aircraft=game.aircraft.filter(plane=>!occupied(plane)&&plane.altitude===0);
  return [garage,...shops,hotel,gate,airport,militaryBase,...aircraft,...veh,...harborSites,...boats,...social,...game.drops,
    ...(game.mission==='pickup'?[packagePoint]:[]),...(jobStepNow()?.marker?[jobStepNow().marker]:[]),...game.helicopters.filter(heli=>!occupied(heli))];
}
function syncMarkers(){
  const locations=spots();
  for(const place of locations)markPlace(place);
  const valid=new Map(locations.map(p=>[p.id||p.type,p]));
  for(const [id,marker] of game.overlays)if(!valid.has(id)){
    marker.node.remove();game.overlays.delete(id);
  }else marker.place=valid.get(id);
}
function updateMarkers(){
  const {clientWidth:width,clientHeight:height}=panes[0];
  camera.getWorldDirection(cameraCenter);
  for(const {node,place} of game.overlays.values()){
    const elevation={car:2.3,boat:1.82,dock:1.8,talk:2.2,roomExit:2.55,register:1.95,vault:2,weaponDrop:.86,mafia:2.24,package:1.9,cellLock:1.66,prisonExit:2.8,plane:2.4}[place.type]||3;
    const v=ray.set(place.x,(game.interior||game.prison?0:worldHeight(place.x,place.z))+elevation,place.z);
    const dx=v.x-camera.position.x,dz=v.z-camera.position.z;
    const depth=dx*cameraCenter.x+dz*cameraCenter.z+(v.y-camera.position.y)*cameraCenter.y;
    const inRange=nearest(place,player)<(place===game.goal?171:place.type==='weaponDrop'?14:place.type==='talk'?9:50);
    v.project(camera);
    const x=(v.x*.5+.5)*width,y=(.5-v.y*.5)*height;
    node.hidden=!inRange||depth<1.5||x<12||x>width-12||y<10||y>height-14;
    if(node.hidden)continue;
    node.style.left=`${x}px`;node.style.top=`${y}px`;
    node.classList.toggle('active',place===game.goal);
  }
}
function carEntity(data,available=true){
  return {...data,type:'car',label:data.name,icon:'car',speed:0,available,model:vehicle(world,data)};
}
function makeNpc(x,z,options={}){
  const palette=[0x64775d,0xab7666,0xa68b63,0x695c72,0x576e73,0x827b65];
  const police=options.police===true,security=options.security===true;
  const uniform=police||options.voice==='patrol';
  const weapon=security?(options.i%2?7:8):police?[0,7,2,1][options.i%4]:-1;
  const coat=security?0x697156:uniform?0x30445c:palette[(options.i||0)%palette.length];
  const model=person(world,{police:uniform,security,coat,skin:[0xb7876a,0x9b6c53,0xc89478][(options.i||0)%3]});
  setWeapon(model,weapon);
  model.root.position.set(x,worldHeight(x,z),z);
  const talk=options.voice?{id:`talk-${options.voice}-${options.i}`,type:'talk',x,z,line:options.voice,label:dialogue[options.voice].speaker,icon:'talk'}:null;
  return {x,z,baseX:x,baseZ:z,angle:options.a||0,model,talk,health:security?94:police?58:64,dead:false,police,security,weapon,
    pace:police?3.9:1.15,span:options.span||1,phase:(options.i||0)*1.71,lastShot:time+1,shoot:0,route:[],plan:0,deadAt:0};
}
function clearEffects(){
  for(const effect of game.effects){
    effect.mesh.removeFromParent();
    if(effect.temporary){effect.mesh.geometry.dispose();effect.mesh.material.dispose();}
  }
  game.effects=[];
  for(const shot of game.projectiles)shot.mesh.removeFromParent();
  game.projectiles=[];
}
function makeZone(id,carData=null,driver=lead){
  if(game.interior)leaveRoom();
  stopSpeech();
  if(world){
    clearEffects();
    disposeWorld(world);
    for(const {node} of game.overlays.values())node.remove();
  }
  game.overlays.clear();
  game.region=id;
  world=newWorld(scene,id);
  hero=lead.hero=person(world,{player:true});
  game.civilians=[];
  game.police=[];
  game.guards=[];
  game.drops=[];
  for(const actor of participants)actor.inFort=false;
  game.cruisers=[];
  game.traffic=[];
  game.cars=[];
  game.crafts=[];
  game.aircraft=[];
  game.patrol=null;
  game.caseModel=null;
  game.route=[];
  game.goal=null;
  game.helipad=null;
  game.helicopters=[];
  game.pendingCar=null;
  game.effects=[];
  placeActor(lead,places[id].spawn);
  if(participants===pair){
    guest.hero=person(world,guestAppearance);
    placeActor(guest,beside(player));
  }
  if(id==='coast'){
    game.cars=cars.filter(c=>!game.owned.has(c.id)).map(c=>carEntity(c));
    game.aircraft=aircraftSpawns.map(spec=>{
      const plane={...spec,label:spec.name,type:'plane',icon:'plane',angle:0,speed:0,altitude:0,rockets:spec.rockets??18,bombs:spec.bombs??5,model:makeAircraft(world,spec)};
      drawAircraft(plane,0);
      return plane;
    });
    game.helicopters=[helipad,militaryPad,...baseHelipads].map(pad=>{
      const model=helicopter(world,pad.military,pad.variant);
      model.root.position.set(pad.x,.12,pad.z);
      model.shadow.position.set(pad.x,worldHeight(pad.x,pad.z)+.046,pad.z);
      return {...pad,rounds:pad.capacity??(pad.military?128:45),angle:0,model};
    });
    game.helipad=game.helicopters[0];
    game.guards=[[-102,-197],[-130,-219],[-134,-248],[-94,-233]].map(([x,z],i)=>
      makeNpc(x,z,{i,police:true,security:true,a:Math.PI}));
    const people=[[-9,6,'ocean'],[-10,-10,'neighbor'],[9.2,-12],[-8.4,34,'ocean'],[9.4,28,'neighbor'],[9.5,-35],[-10,-49],[10,-71],
      [63,-13,'port'],[64,43,'port'],[-30,13,'village'],[68.1,55.3,'marina'],[67.2,103,'patrol'],[59.8,130,'port'],[136.8,43,'island']];
    game.civilians=people.map(([x,z,voice],i)=>makeNpc(x,z,{i,voice,a:i%2?0:Math.PI}));
    const strollers=[[-140.8,-82,4],[-159.2,-28,4],[-140.8,8,3],[-159.2,58,4],[-140.8,118,4],[-159.2,150,3],
      [-140.8,-126,3],[-159.2,-150,3],[-146,-176,1.5],[-100,166,1.5],[-89,173,1.5],[-95,158,1.5],[-117,180.8,1],[-57,180.8,1],
      [-24,199.2,1],[60,170,2],[76,161,2],[95,168,2],[40,156,1.5],[9.2,160,3],[-30.4,130,3]];
    game.civilians.push(...strollers.map(([x,z,span],i)=>makeNpc(x,z,{i:i+people.length,span,a:i%2?0:Math.PI})));
    game.crafts=craftSpawns.map(data=>spawnCraft(data));
    const station=moorings.find(berth=>berth.id==='police-jetty-n');
    game.patrol={x:station.x,z:station.z,angle:station.angle,speed:0,home:station,route:[],plan:0,chasing:false,
      model:watercraft(world,{kind:'police',color:0x466485})};
    updateCraft(game.patrol.model,game.patrol,time,true);
    game.caseModel=supplyCase(world,packagePoint);
    game.caseModel.visible=game.mission==='pickup';
    game.traffic=[
      {x:4.1,z:-13,a:Math.PI,color:0x286a72,axis:'z',speed:8.1},
      {x:-2.4,z:-64,a:0,color:0xa15454,axis:'z',speed:9.6},
      {x:4.9,z:-57,a:Math.PI,color:0xb4b9b1,axis:'z',speed:7},
      {x:-36,z:23,a:Math.PI,color:0x9a8265,axis:'z',speed:7.4,van:true},
      {x:-59,z:-51,a:Math.PI/2,color:0x818e85,axis:'x',speed:7.3},
    ].map(c=>({...c,model:vehicle(world,c)}));
  }else{
    game.civilians=[[-8,20],[8,14],[9,-5],[-8,-31],[38,46]].map(([x,z],i)=>makeNpc(x,z,{i,voice:i<3?'village':null}));
    game.traffic=[{x:3.5,z:-22,a:Math.PI,color:0xb7a78f,axis:'z',speed:6.5}].map(c=>({...c,model:vehicle(world,c)}));
  }
  if(carData||(id!=='coast'&&game.owned.size===4)){
    const data=carData||cars.find(c=>game.owned.has(c.id));
    const car=carEntity({...data,x:player.x,z:player.z,a:0},false);
    game.cars.push(car);
    enterCar(car,false,driver);
  }
  syncMarkers();refresh();
}
function updateAction(){
  for(const actor of participants){
    const near=actionFor(actor);
    if(actor===lead)game.nearby=near;
    const label=near?.prompt||'';
    const two=actor===guest?'-two':'';
    if(label===$(`action-text${two}`).textContent)continue;
    $(`action${two}`).hidden=!label;
    $(`action-text${two}`).textContent=label;
  }
}
function actionFor(actor=lead){
  const {player}=actor;
  if(game.prison){
    if(!game.prison.released)return nearest(player,cellLock)<1.9?{type:'cell-lock',prompt:'Lichtschloss öffnen'}:null;
    const exit=prisonExits.find(place=>nearest(player,place)<1.8);
    return exit?{type:'prison-exit',item:exit,prompt:exit.label}:null;
  }
  if(player.mode==='heli')return {type:'land',prompt:player.flying>1.7?'Zum Landen sinken':'Heli landen'};
  if(player.mode==='plane'){
    return {type:'planeExit',prompt:player.flying>.1?'Auf einer freien Fläche landen':player.speed>3.4?'Vor dem Aussteigen bremsen':'Aus dem Flugzeug steigen'};
  }
  if(player.mode==='boat'){
    const berth=sailingSpots(player).filter(p=>nearest(player,p)<6.0).sort((a,b)=>nearest(player,a)-nearest(player,b))[0];
    return berth?{type:'moor',item:berth,prompt:Math.abs(player.speed)>7?'Zum Anlegen bremsen':`Anlegen · ${berth.label}`}:null;
  }
  const options=spots(actor).filter(place=>{
    if(place.type==='car'&&player.mode!=='foot')return false;
    if(place.type==='heli'&&game.region!=='coast')return false;
    if(place.type==='landmark'||place.type==='job')return false;
    if(['shop','hotel','talk','boat','package','plane','weaponDrop'].includes(place.type)&&player.mode!=='foot')return false;
    const reach={travel:4.7,garage:3.55,car:2.85,heli:4.4,shop:2.35,hotel:2.5,talk:1.8,boat:2.4,package:2.2,plane:3.1,
      roomExit:1.5,register:1.5,vault:1.8,mafia:1.65,weaponDrop:1.9}[place.type];
    return nearest(player,place)<(reach||2);
  }).sort((a,b)=>nearest(player,a)-nearest(player,b));
  const item=options[0];
  if(!item)return player.mode==='car'?{type:'exit',prompt:'Aussteigen'}:null;
  const texts={garage:player.mode==='car'&&!game.owned.has(player.car.id)?'Auto abstellen':'Garage öffnen',travel:'Reiseziele',
    car:`Einsteigen · ${item.name}`,shop:`${item.label} betreten`,hotel:'Hotel Maré betreten',heli:`${item.label} starten`,
    talk:`Mit ${item.label} sprechen`,boat:`Aufsteigen · ${item.label}`,package:'Paket aufnehmen',
    roomExit:'Gebäude verlassen',register:`${item.label} öffnen`,vault:'Tresor öffnen',weaponDrop:`Aufheben · ${item.label}`,mafia:'Mit Vera sprechen',plane:`Einsteigen · ${item.label}`};
  return {type:item.type,item,prompt:texts[item.type]};
}
function cancelRoute(){game.route=[];game.goal=null;}
function enterCar(car,notify=true,actor=lead){
  const {player,hero}=actor;
  if(!car.available&&occupied(car))return;
  player.car=car;player.mode='car';player.speed=0;player.angle=car.a||0;
  player.x=car.x;player.z=car.z;
  car.available=false;
  hero.root.visible=false;
  if(actor===lead)cancelRoute();
  syncMarkers();refresh();
  if(notify){
    audioTone(116,213,.24);
    message(game.owned.has(car.id)?`${car.name} ist fahrbereit.`:`${car.name} · Bring ihn zur Garage.`);
  }
}
function leaveCar(actor=lead){
  const {player,hero}=actor;
  if(player.mode!=='car')return;
  const car=player.car;
  const side=Math.cos(player.angle),depth=Math.sin(player.angle);
  const exitPoints=[{x:car.x+side*1.75,z:car.z+depth*1.75,side:1},{x:car.x-side*1.75,z:car.z-depth*1.75,side:-1},
    {x:car.x-Math.sin(player.angle)*2.8,z:car.z+Math.cos(player.angle)*2.8,side:1}];
  const exit=exitPoints.find(p=>canMove(game.region,p.x,p.z,.39));
  if(!exit){message('Hier ist kein Platz zum Aussteigen.');return;}
  Object.assign(player,{x:exit.x,z:exit.z,mode:'foot',car:null,speed:0});
  car.available=true;car.speed=0;
  hero.root.visible=true;
  syncMarkers();refresh();
}
function deliverCar(actor=lead){
  const {player,hero}=actor;
  const car=player.car;
  if(!car||game.owned.has(car.id))return;
  game.owned.add(car.id);
  game.cash+=75;
  car.model.root.removeFromParent();
  game.cars=game.cars.filter(c=>c!==car);
  Object.assign(player,{x:10.85,z:garage.z,mode:'foot',car:null,speed:0,angle:-1.57});
  hero.root.visible=true;
  if(actor===lead)cancelRoute();
  syncMarkers();refresh();save();
  audioTone(400,700,.32);
  message(game.owned.size===4?'Garage voll! Die Küstenstrasse ist frei.':`${car.name} geparkt · +75 €`);
}
function takeCar(id,actor=lead){
  const {player}=actor;
  if(game.region!=='coast'){message('Deine Garage ist in Palmenbucht.');return;}
  if(!game.owned.has(id))return;
  if(player.mode==='car'&&!game.owned.has(player.car.id)){if(actor===lead)routeTo(garage);message('Stell zuerst das Auto ab.');return;}
  if(nearest(player,garage)>3.7||player.mode==='heli'){
    if(actor===lead){game.pendingCar=id;routeTo(garage);}
    message('Fahr zur Garage, um das Auto auszufahren.');
    return;
  }
  game.pendingCar=null;
  if(player.car)leaveCar(actor);
  if(player.mode!=='foot')return;
  const old=game.cars.find(c=>c.id===id);
  if(old&&occupied(old)){message('Dieses Auto ist bereits unterwegs.');return;}
  if(old){old.model.root.removeFromParent();game.cars=game.cars.filter(c=>c!==old);}
  const car=carEntity({...cars.find(c=>c.id===id),x:8.7,z:garage.z,a:Math.PI},false);
  game.cars.push(car);
  enterCar(car,true,actor);
}
function interact(actor=lead){
  const {player}=actor;
  if(modal.open||!renderer)return;
  const action=actionFor(actor);
  if(!action){message('Geh näher an ein Auto oder einen markierten Ort.');return;}
  if(actor===lead)cancelRoute();
  if(action.type==='cell-lock')showCellLock();
  if(action.type==='prison-exit')leavePrison(action.item,actor);
  if(action.type==='car')enterCar(action.item,true,actor);
  if(action.type==='exit')leaveCar(actor);
  if(action.type==='boat')boardCraft(action.item.craft,actor);
  if(action.type==='moor')moorCraft(action.item,actor);
  if(action.type==='garage'){
    if(player.mode==='car'&&!game.owned.has(player.car.id))deliverCar(actor);
    else if(actor===lead&&game.pendingCar)takeCar(game.pendingCar,actor);
    else showGarage(actor);
  }
  if(action.type==='shop'||action.type==='hotel')updateRoom(action.item,actor);
  if(action.type==='roomExit'&&together(actor,7,true))leaveRoom();
  if(action.type==='register')showRegister(game.interior.place,actor);
  if(action.type==='vault')showVault(game.interior.place,actor);
  if(action.type==='mafia')showVera();
  if(action.type==='talk')speak(action.item.line);
  if(action.type==='package')collectPackage(actor);
  if(action.type==='weaponDrop')takeWeapon(action.item,actor);
  if(action.type==='travel')showTravel(actor);
  if(action.type==='heli')startHeli(action.item,actor);
  if(action.type==='land')landHeli(actor);
  if(action.type==='plane')boardPlane(action.item,actor);
  if(action.type==='planeExit')leavePlane(actor);
}
function routeGuide(){
  if(!renderer)return;
  focusStage();
  if(game.prison){showPrisonRoutes();return;}
  if(player.mode==='plane'){showFlightHelp();return;}
  if(game.fleeing&&game.wanted){
    routeTo(game.aircraft.find(plane=>plane.id==='f118')||airport);
    return;
  }
  if(player.mode==='car'&&!game.owned.has(player.car.id)){
    routeTo(garage);
    message('Drücke E, um das Auto bei der Garage abzustellen.');
  }else if(game.region==='coast'&&currentJob()){
    const task=jobStepNow();
    if(game.interior)routeTo(game.interior.place.type==='hotel'&&!task?game.interior.service:game.interior.exit);
    else if(task?.marker)routeTo(task.marker);
    else if(task)message('Versteck dich vor der Polizei, bis die Fahndung vorbei ist.');
    else routeTo(hotel);
  }else if(game.region==='coast'&&game.mission!=='done'){
    if(game.interior){
      routeTo(game.interior.place.type==='hotel'&&game.mission!=='pickup'?game.interior.service:game.interior.exit);
    }else if(game.mission==='pickup'){
      if(player.mode==='boat'||player.x>104)routeTo(packagePoint);
      else guideToBoat();
    }else if(player.mode==='boat'||player.x>104){
      if(player.mode==='boat')routeTo(hotel);
      else guideToBoat();
    }else routeTo(hotel);
  }else garageGuide();
}
function garageGuide(){
  if(game.owned.size===4){
    if(player.mode==='car'){
      routeTo(gate);
      message('Drücke E an der Küstenstrasse.');
    }else if(game.region!=='coast'){
      const parked=game.cars.find(c=>c.available);
      if(parked)routeTo(parked);
    }else showGarage();
  }else{
    const car=game.cars.filter(c=>c.available&&!game.owned.has(c.id)).sort((a,b)=>nearest(a,player)-nearest(b,player))[0];
    if(car){routeTo(car);message(`${car.name} · Drücke E zum Einsteigen.`);}
  }
}
function spawnCraft(data){
  const berth=moorings.find(slot=>slot.id===data.berth);
  const craft={...data,x:berth.x,z:berth.z,angle:berth.angle,speed:0,model:watercraft(world,data)};
  tieUpCraft(craft,berth);
  return craft;
}
function tieUpCraft(craft,berth){
  Object.assign(craft,{x:berth.x,z:berth.z,angle:berth.angle,speed:0,berth:berth.id});
  craft.stop={...berth.access,id:`craft-${craft.id}`,type:'boat',icon:'boat',label:craft.name,craft};
  updateCraft(craft.model,craft,time,true);
}
function sailingSpots(player=lead.player){
  const occupied=new Set(game.crafts.map(craft=>craft.berth));
  occupied.add('police-jetty-n');
  const slots=moorings.filter(place=>!occupied.has(place.id)&&canSail(place.x,place.z,.67));
  return slots.sort((a,b)=>nearest(player,a)-nearest(player,b))
    .filter((slot,i,all)=>all.findIndex(place=>place.label===slot.label)===i);
}
function guideToBoat(){
  if(player.mode==='car'){
    routeTo(harborSites[0]);
    message('Steig am Yachthafen aus und geh zum Steg.');
    return;
  }
  const islandSide=player.x>104;
  const craft=game.crafts.filter(item=>item.berth&&(item.x>104)===islandSide)
    .sort((a,b)=>nearest(a.stop,player)-nearest(b.stop,player))[0];
  if(!craft){message('An diesem Ufer liegt gerade kein Boot.');return;}
  routeTo(craft.stop);
  message(`${craft.name} · Drücke am Steg E zum Aufsteigen.`);
}
function boardCraft(craft,actor=lead){
  const {player,hero,view}=actor;
  if(player.mode!=='foot'||!craft?.berth)return;
  player.mode='boat';player.boat=craft;player.speed=0;player.angle=craft.angle;
  player.x=craft.x;player.z=craft.z;
  actor.berth=craft.berth;
  craft.berth=null;
  setWeapon(hero,-1);
  view.angle=player.angle;view.freeUntil=0;view.ready=false;
  if(actor===lead)cancelRoute();
  syncMarkers();refresh();
  message(actor===lead?'W und S zum Fahren, A und D zum Lenken, E zum Anlegen.':'Spieler 2: Pfeiltasten zum Fahren, J zum Anlegen.');
}
function moorCraft(berth,actor=lead){
  const {player,hero,view,inventory}=actor;
  if(player.mode!=='boat')return;
  if(Math.abs(player.speed)>7){message('Lass das Boot erst langsamer werden.');return;}
  if(!sailingSpots(player).some(slot=>slot.id===berth.id))return;
  tieUpCraft(player.boat,berth);
  Object.assign(player,berth.access,{mode:'foot',boat:null,speed:0,angle:berth.angle});
  setWeapon(hero,inventory.weapon);
  view.ready=false;
  if(actor===lead)cancelRoute();
  syncMarkers();refresh();
  message(`Angelegt · ${berth.label}`);
}
function sail(entity,dx,dz,radius){
  const x=entity.x+dx,z=entity.z+dz;
  if(canSail(x,z,radius)){entity.x=x;entity.z=z;return true;}
  if(canSail(x,entity.z,radius)){entity.x=x;return true;}
  if(canSail(entity.x,z,radius)){entity.z=z;return true;}
  return false;
}
function driveCraft(dt,thrust,steer,fast,auto,actor){
  const {player}=actor;
  const craft=player.boat;
  let heading=player.angle;
  let speed=thrust>0 ? (craft.kind==='jetski'?(fast?26:19):(fast?22:16.8)) : thrust<0?-5:0;
  if(auto){
    heading=angleTo(player,auto);
    speed=Math.min(game.route.length===1?10:17,nearest(player,auto)*3);
    player.angle=turn(player.angle,heading,ease(5.5,dt));
  }else if(steer){
    player.angle+=steer*dt*(Math.abs(player.speed)<1.2?.66:1.47)*(player.speed<-.3?-1:1);
    heading=player.angle;
  }
  player.speed+=(speed-player.speed)*ease(thrust||auto?1.71:2.73,dt);
  const step=auto?Math.min(player.speed*dt,nearest(player,auto)):player.speed*dt;
  if(!sail(player,Math.sin(heading)*step,-Math.cos(heading)*step,.67)){
    player.speed*=.42;
    if(auto)game.route.shift();
  }
  Object.assign(craft,{x:player.x,z:player.z,angle:player.angle,speed:player.speed});
}
function startHeli(heli,actor=lead){
  const {player,hero,view}=actor;
  if(player.mode==='car')leaveCar(actor);
  if(player.mode!=='foot'||occupied(heli))return;
  Object.assign(player,{mode:'heli',heli,flying:.3,speed:0,x:heli.x,z:heli.z,angle:heli.angle});
  view.angle=player.angle;view.ready=false;
  hero.root.visible=false;
  raiseWanted(heli.variant?3:2,actor);
  syncMarkers();refresh();
  const controls=actor===lead?'Shift zum Steigen · Leertaste zum Sinken · F':'I zum Steigen · O zum Sinken · K';
  message(`${controls} für ${heli.military?'das Bord-MG':'die Bordwaffe'}`);
}
function landHeli(actor=lead){
  const {player,hero}=actor;
  if(player.flying>1.7){message(actor===lead?'Halte die Leertaste, um zu sinken.':'Halte O, um zu sinken.');return;}
  if(!canMove(game.region,player.x,player.z,1.3)){message('Such eine freie Landefläche.');return;}
  const heli=player.heli;
  heli.x=player.x;heli.z=player.z;heli.angle=player.angle;
  heli.model.root.position.set(player.x,worldHeight(player.x,player.z)+.1,player.z);
  heli.model.shadow.position.set(player.x,worldHeight(player.x,player.z)+.035,player.z);
  heli.model.root.rotation.set(0,-heli.angle,0);
  Object.assign(player,{mode:'foot',flying:0,speed:0,heli:null});
  const side=canMove(game.region,player.x-1.45,player.z,.36)?-1:1;
  if(canMove(game.region,player.x+side*1.45,player.z,.36))player.x+=side*1.45;
  hero.root.visible=true;
  syncMarkers();refresh();
  message('Helikopter gelandet.');
}
function showFlightHelp(){
  openModal('flight','Flughafen Palmenbucht','FLUGSTEUERUNG',`
    <p>Am Vorfeld stehen das Petrel Sportflugzeug, die F-118 und der Raven Militärheli mit Bord-MG. Flugzeuge können auf freien Flächen starten und landen.</p>
    <p>Im Fort Meridian stehen zwei weitere Jets und zwei Militärhelikopter.</p>
    <div class="modal-rows">
      <div class="modal-row"><span>Gas und Bremse</span><span><kbd>W</kbd> <kbd>S</kbd></span></div>
      <div class="modal-row"><span>Lenken</span><span><kbd>A</kbd> <kbd>D</kbd></span></div>
      <div class="modal-row"><span>Steigen und sinken</span><span><kbd>SHIFT</kbd> <kbd>LEER</kbd></span></div>
      <div class="modal-row"><span>Spielrakete / Bombe abwerfen</span><span><kbd>F</kbd> <kbd>B</kbd></span></div>
      <div class="modal-row"><span>Einsteigen und am Boden aussteigen</span><kbd>E</kbd></div>
    </div>
    ${player.mode!=='plane'&&player.mode!=='heli'?'<div class="modal-actions"><button class="modal-button" data-route="airport">Weg zum Flughafen</button><button class="modal-button" data-route="military">Zum Militärheli</button><button class="modal-button" data-place="military-base">Zur Militärbasis</button></div>':''}`);
}
function boardPlane(plane,actor=lead){
  const {player,hero,view}=actor;
  if(player.mode!=='foot'||game.prison||occupied(plane))return;
  if(actor===guest)actor.planeParking={x:plane.x,z:plane.z,angle:plane.angle};
  Object.assign(player,{x:plane.x,z:plane.z,angle:plane.angle,mode:'plane',plane,flying:0,speed:0});
  Object.assign(plane,{speed:0,altitude:0,ascent:false,pitch:0,bank:0});
  hero.root.visible=false;
  view.angle=player.angle;view.pitch=-.025;view.ready=false;view.freeUntil=0;
  if(actor===lead)cancelRoute();
  syncMarkers();
  if(plane.base)raiseWanted(3,actor);
  else if(plane.kind==='jet'&&!game.wanted)raiseWanted(1,actor);
  refresh();
  message(`${plane.name} · Halte ${actor===lead?'W':'↑'} zum Starten.`);
}
function leavePlane(actor=lead){
  const {player,hero,view,inventory}=actor;
  if(player.flying>.08){message(actor===lead?'Bremse mit S und sinke mit der Leertaste.':'Bremse mit ↓ und sinke mit O.');return;}
  if(Math.abs(player.speed)>3.4){message(actor===lead?'Bremse mit S vor dem Aussteigen.':'Bremse mit ↓ vor dem Aussteigen.');return;}
  const plane=player.plane;
  const candidates=[1,-1].map(side=>{
    const offset=plane.kind==='jet'?2.15:1.72;
    return {x:player.x+Math.cos(player.angle)*side*offset,z:player.z+Math.sin(player.angle)*side*offset};
  });
  const exit=candidates.find(point=>canMove(game.region,point.x,point.z,.37));
  if(!exit){message('Hier ist neben dem Flugzeug kein Platz.');return;}
  Object.assign(plane,{speed:0,altitude:0,pitch:0,bank:0});drawAircraft(plane,0);
  Object.assign(player,exit,{mode:'foot',plane:null,speed:0,flying:0});
  hero.root.visible=true;
  setWeapon(hero,inventory.weapon);
  view.ready=false;
  if(actor===lead)cancelRoute();
  syncMarkers();refresh();
}
function planeClearance(x,z,angle,length){
  const dx=Math.sin(angle),dz=-Math.cos(angle);
  for(let offset=-1.3;offset<=length;offset+=2.15){
    const checkX=x+dx*offset,checkZ=z+dz*offset;
    if(!canMove(game.region,checkX,checkZ,1.75))return false;
  }
  return true;
}
function drivePlane(dt,thrust,steer,climb,descend,actor=lead){
  const {player}=actor;
  const plane=player.plane;
  const grounded=player.flying<=.01;
  const turnSpeed=grounded?(Math.abs(player.speed)>10?.65:1.06):.94;
  player.angle+=steer*turnSpeed*dt;
  if(!grounded&&!steer){
    const sx=Math.sin(player.angle),sz=-Math.cos(player.angle);
    const out=(player.x<-238&&sx<0)||(player.x>312&&sx>0)||(player.z<-393&&sz<0)||(player.z>222&&sz>0);
    if(out)player.angle=turn(player.angle,Math.atan2(-32-player.x,player.z+45),ease(1.31,dt));
  }
  const openGround=onRunway(player.x,player.z)||planeClearance(player.x,player.z,player.angle,10);
  const targetSpeed=grounded?(thrust>0?(openGround?plane.topSpeed:10):0):
    thrust<0?plane.liftSpeed*.78:thrust>0?plane.topSpeed:plane.cruise;
  const engine=grounded?(thrust<0?3.38:thrust>0?.79:1.32):1.5;
  player.speed+=(targetSpeed-player.speed)*ease(engine,dt);
  if(grounded&&thrust<0&&player.speed<.2)player.speed=0;
  const dx=Math.sin(player.angle)*player.speed*dt,dz=-Math.cos(player.angle)*player.speed*dt;
  if(grounded){
    if(!move(player,dx,dz,.84))player.speed*=.61;
    if(openGround&&player.speed>=plane.liftSpeed&&!descend){
      player.flying=.17;
      plane.ascent=true;
      message(actor===lead?'Abgehoben. Shift zum Steigen, Leertaste zum Sinken.':'Abgehoben. I zum Steigen, O zum Sinken.');
      audioTone(255,510,.23);
    }
  }else{
    player.x=clamp(player.x+dx,-278,350);
    player.z=clamp(player.z+dz,-431,260);
    if(climb||descend||player.flying>=17)plane.ascent=false;
    const vertical=Number(climb)*10.8-Number(descend)*8.5+(plane.ascent?5.6:0);
    const landing=descend&&player.speed<plane.liftSpeed+9&&planeClearance(player.x,player.z,player.angle,4);
    const obstacle=worldRects().find(b=>Math.abs(b.x-player.x)<b.w/2+.65&&Math.abs(b.z-player.z)<b.d/2+.65);
    const minimum=landing?0:obstacle?obstacle.h+2.45:onRunway(player.x,player.z)?0.11:2.65;
    player.flying=clamp(player.flying+vertical*dt,minimum,58);
    if(landing&&player.flying===0){
      plane.ascent=false;
      message(actor===lead?'Gelandet. Bremse mit S und steige mit E aus.':'Gelandet. Bremse mit ↓ und steige mit J aus.');
      audioTone(230,125,.17);
    }
  }
  Object.assign(plane,{x:player.x,z:player.z,angle:player.angle,speed:player.speed,altitude:player.flying});
  plane.pitch+=((plane.ascent||climb?-.135:descend&&player.flying>0?.083:0)-plane.pitch)*ease(5,dt);
  plane.bank+=((grounded?0:steer*.29)-plane.bank)*ease(4.5,dt);
  drawAircraft(plane,dt);
}
const aboveStreet=player=>player.mode==='heli'||(player.mode==='plane'&&player.flying>2.5);
const onLand=player=>player.mode!=='boat'&&!aboveStreet(player);
function closestPlayer(origin,eligible){
  let closest=null,distance=Infinity;
  for(const actor of participants){
    if(!eligible(actor.player))continue;
    const d=nearest(origin,actor.player);
    if(d<distance){closest=actor;distance=d;}
  }
  return closest;
}
function travel(id,actor=lead){
  const {player}=actor;
  if(!Object.hasOwn(places,id)||game.owned.size!==4||player.mode!=='car'||game.wanted)return;
  const car=cars.find(c=>c.id===player.car.id);
  if(!car)return;
  closeModal();
  makeZone(id,car,actor);save();
  message(`Willkommen in ${places[id].name}.`);
}
function raiseWanted(level,actor=lead){
  const before=game.wanted;
  const origin=game.interior?.outside||actor.player;
  game.wanted=clamp(Math.max(level,game.wanted),0,3);
  game.crimeAt=time;game.lastSeen=time;
  if(before<game.wanted){
    const spawns=[{x:7.6,z:27},{x:-7,z:-24},{x:9,z:53},{x:-12,z:-54},{x:54,z:43},{x:53,z:-20},{x:-41,z:43},
      {x:-45,z:-111},{x:-38,z:-150},{x:-59,z:-162},{x:-65,z:-106},
      {x:-42,z:21},{x:10,z:-68},{x:54,z:91},{x:64,z:122},{x:161,z:56}]
      .filter(p=>nearest(p,origin)>16 && canMove(game.region,p.x,p.z,.46))
      .sort((a,b)=>nearest(a,origin)-nearest(b,origin));
    for(let i=game.police.filter(n=>!n.dead).length;i<game.wanted+1&&spawns.length;i++){
      const p=spawns.shift();
      const npc=makeNpc(p.x,p.z,{police:true,i, a:Math.atan2(origin.x-p.x,p.z-origin.z)});
      npc.lastShot=time+2;npc.wave=game.wave||0;
      game.police.push(npc);
    }
    if(game.wanted>1&&game.cruisers.length===0){
      const lanes=[{x:3,z:-37,a:Math.PI},{x:-3,z:59,a:0},{x:-2,z:-80,a:Math.PI},
        {x:54,z:26,a:0},{x:17,z:45,a:Math.PI/2},{x:-32,z:-55,a:Math.PI/2}];
      const start=lanes.filter(p=>nearest(p,origin)>22 && canMove(game.region,p.x,p.z,.9)).sort((a,b)=>nearest(a,origin)-nearest(b,origin))[0];
      if(start)game.cruisers.push({...start,cruiser:true,health:190,dead:false,model:vehicle(world,{...start,color:0xb4c1c9},true),path:[],plan:0});
    }
    refresh();
    message('Die Polizei ist unterwegs!');
    audioTone(404,720,.3);
  }
}
function coolOff(){
  if(!game.wanted)return;
  game.wanted=0;game.wave=(game.wave||0)+1;
  game.fleeing=false;
  for(const npc of game.police)if(!npc.dead)npc.model.root.removeFromParent();
  game.police=game.police.filter(n=>n.dead);
  for(const car of game.cruisers)car.model.root.removeFromParent();
  game.cruisers=[];
  if(game.patrol)resetPatrol(game.patrol);
  refresh();message('Du hast die Polizei abgehängt.');
}
function arrest(){
  game.cash=0;game.wanted=0;game.jailed=true;
  game.fleeing=false;
  for(const actor of participants){
    const {ammo,reloadUntil,lastAttack}=arsenal([...actor.inventory.unlocked]);
    Object.assign(actor.inventory,{ammo,reloadUntil,lastAttack});
    Object.assign(actor.player,{hp:100,lastHit:time});
  }
  const car=player.car;
  if(car&&!game.owned.has(car.id))player.car=null;
  makeZone('coast');drain=0;
  save();beginPrison();
}
function burst(x,y,z,type,count=9,dirX=0,dirZ=0){
  const mat=effectColors[type];
  const blood=type==='red';
  for(let i=0;i<count;i++){
    const mesh=new T.Mesh(effectGeo,mat);
    mesh.position.set(x,y,z);
    (game.interior?.root||world).add(mesh);
    const scale=blood?1.15:1;
    mesh.scale.setScalar(scale*(.55+Math.random()*.84));
    const push=blood?3.2+Math.random()*3:0;
    game.effects.push({mesh,t:blood?1.4:.34+Math.random()*.31,blood,ground:blood?groundAt(x,z)+.03:0,
      velocity:new T.Vector3((Math.random()-.5)*(blood?3:4)+dirX*push,Math.random()*(blood?2.6:2)+.4,(Math.random()-.5)*(blood?3:4)+dirZ*push)});
  }
}
function streak(from,to,color=0xffe0b1){
  const g=new T.BufferGeometry().setFromPoints([from,to]);
  const m=new T.LineBasicMaterial({color,transparent:true,opacity:.77});
  const mesh=new T.Line(g,m);
  (game.interior?.root||world).add(mesh);
  game.effects.push({mesh,t:.10,temporary:true});
}
function launchProjectile(kind,velocity,start,actor){
  const type=armaments[kind];
  const mesh=new T.Mesh(projectileGeo,type.material);
  mesh.position.copy(start);
  const trail=kind==='pulse'||kind==='tracer'||kind==='rocket';
  mesh.scale.set(type.size,type.size*(trail?2.7:1.2),type.size);
  if(trail)mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),velocity.clone().normalize());
  (game.interior?.root||world).add(mesh);
  game.projectiles.push({kind,mesh,velocity,type,time:type.life,trail,streakAt:0,actor});
}
function fireAircraft(drop=false,actor=lead){
  const {player,inventory}=actor;
  const plane=player.mode==='plane';
  if(!(plane||player.mode==='heli')||player.flying<.7||modal.open)return;
  if(drop&&!plane)return;
  const craft=plane?player.plane:player.heli;
  const supply=drop?'bombs':plane?'rockets':'rounds';
  if(time-inventory.lastAttack<(drop?.92:plane?.54:craft.military?.095:.21))return;
  if(craft[supply]<=0){message(drop?'Keine Bomben mehr an Bord.':'Keine Munition mehr an Bord.');return;}
  const kind=drop?'drop':plane?'rocket':craft.military?'tracer':'pulse';
  const forwardX=Math.sin(player.angle),forwardZ=-Math.cos(player.angle);
  const speed=drop?Math.max(6,player.speed*.48):armaments[kind].speed+Math.abs(player.speed)*.18;
  const height=player.flying+(drop?-.44:.87);
  const range=drop?.4:plane?3.05:1.59;
  const velocity=new T.Vector3(forwardX*speed,drop?-3.8:-Math.max(3.3,height*.77),forwardZ*speed);
  launchProjectile(kind,velocity,new T.Vector3(player.x+forwardX*range,height,player.z+forwardZ*range),actor);
  craft[supply]--;
  inventory.lastAttack=time;
  if(actor===lead)updateWeapon();
  audioTone(drop?153:plane?265:craft.military?286:342,drop?61:94,drop?.24:craft.military?.072:.13);
  raiseWanted(drop||plane?2:1,actor);
}
function tossExplosive(kind,supply,actor){
  const {player,view,inventory}=actor;
  inventory.lastAttack=time;
  supply.rounds--;
  if(actor===lead)updateWeapon();
  player.attack=.3;
  const angle=view.angle;
  const speed=armaments[kind].speed;
  const dx=Math.sin(angle),dz=-Math.cos(angle);
  const y=(game.interior?0:worldHeight(player.x,player.z))+1.28;
  launchProjectile(kind,new T.Vector3(dx*speed,3.5,dz*speed),new T.Vector3(player.x+dx*.5,y,player.z+dz*.5),actor);
  audioTone(212,158,.12);
}
function burstProjectile(shot){
  const at=shot.mesh.position;
  const radius=shot.type.radius;
  const ring=new T.Mesh(new T.TorusGeometry(1,.089,4,20),
    new T.MeshBasicMaterial({color:shot.type.color,transparent:true,opacity:.87,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;ring.position.set(at.x,at.y+.08,at.z);
  ring.scale.setScalar(.2);
  (game.interior?.root||world).add(ring);
  game.effects.push({mesh:ring,t:.42,temporary:true,shock:radius});
  burst(at.x,at.y+.18,at.z,'light',shot.kind==='pulse'?5:18);
  if(!game.interior){
    for(const npc of streetActors()){
      const distance=nearest(npc,at);
      if(!npc.dead&&distance<radius)hurt(npc,shot.type.damage*(1-distance/radius*.63),shot.actor);
    }
    for(const car of game.cruisers){
      const distance=nearest(car,at);
      if(!car.dead&&distance<radius+1.2)damageCruiser(car,shot.type.damage*2.2*(1-distance/(radius+1.2)*.5),shot.actor);
    }
  }
  if(['dynamite','bomb'].includes(shot.kind))raiseWanted(2,shot.actor);
  audioTone(shot.kind==='pulse'?216:145,49,shot.kind==='pulse'?.095:.23,'triangle',.11);
}
function advanceProjectiles(dt){
  for(let i=game.projectiles.length-1;i>=0;i--){
    const shot=game.projectiles[i];
    const position=shot.mesh.position;
    const previous=position.clone();
    shot.time-=dt;
    position.addScaledVector(shot.velocity,dt);
    if(!shot.trail)shot.velocity.y-=dt*(shot.kind==='drop'?14.3:8.7);
    const height=(game.interior?0:worldHeight(position.x,position.z))+.13;
    const floor=position.y<=height;
    const threw=shot.kind==='bomb'||shot.kind==='dynamite';
    if(threw&&(floor||(game.interior&&!isWalkable(position.x,position.z,.1)))){
      position.y=Math.max(height,position.y);
      shot.velocity.multiplyScalar(.61);
      shot.velocity.y=Math.abs(shot.velocity.y)*.25;
      if(game.interior&&!isWalkable(position.x,position.z,.1)){
        position.x=previous.x;position.z=previous.z;
        shot.velocity.x*=-.75;shot.velocity.z*=-.75;
      }
    }
    if(shot.trail&&time>=shot.streakAt){
      streak(previous,position,shot.type.color);
      shot.streakAt=time+.08;
    }
    const impact=!threw&&(floor||position.y<3.2&&worldRects().some(block=>
      position.y<block.h&&Math.abs(block.x-position.x)<block.w/2&&Math.abs(block.z-position.z)<block.d/2));
    if(shot.time>0&&!impact)continue;
    game.projectiles.splice(i,1);
    shot.mesh.removeFromParent();
    burstProjectile(shot);
  }
}
function addWeaponDrop(npc){
  if(npc.weapon<0||!canMove(game.region,npc.x,npc.z,.19))return;
  if(game.drops.length>=18)disposeWorld(game.drops.shift().model.root);
  const drop={id:`drop-${++game.dropNumber}`,x:npc.x,z:npc.z,type:'weaponDrop',icon:'target',
    weapon:npc.weapon,label:theme.guns[npc.weapon].name,expires:time+100};
  drop.model=weaponPickup(world,drop,drop.weapon);
  game.drops.push(drop);
}
function takeWeapon(drop,actor){
  if(!game.drops.includes(drop)||actor.player.mode!=='foot')return;
  const {inventory}=actor;
  const gun=theme.guns[drop.weapon];
  const supply=inventory.ammo[drop.weapon];
  const found=!inventory.unlocked.has(drop.weapon);
  inventory.unlocked.add(drop.weapon);
  if(found)supply.rounds=gun.max;
  supply.stock=Math.min(gun.stock*2,supply.stock+Math.ceil(gun.max*1.5));
  game.drops=game.drops.filter(item=>item!==drop);
  disposeWorld(drop.model.root);
  select(drop.weapon,actor);
  syncMarkers();save();
  audioTone(320,490,.2);
  message(found?`${gun.name} freigeschaltet`:`${gun.name} · Munition aufgenommen`);
}
function updateWeaponDrops(){
  for(const drop of game.drops){
    drop.model.cradle.rotation.y=time*1.24;
    drop.model.cradle.position.y=.27+Math.sin(time*3+drop.x)*.078;
  }
  if(game.drops.every(drop=>drop.expires>time))return;
  game.drops=game.drops.filter(drop=>{
    if(drop.expires>time)return true;
    disposeWorld(drop.model.root);return false;
  });
  syncMarkers();
}
function hurt(target,amount,actor=lead){
  if(target.dead)return;
  target.health-=amount;
  target.stagger=time+.34;
  const src=actor?.player||target;
  const len=Math.max(.001,Math.hypot(target.x-src.x,target.z-src.z));
  const dirX=(target.x-src.x)/len,dirZ=(target.z-src.z)/len;
  burst(target.x,groundAt(target.x,target.z)+1.15,target.z,'red',target.health<=0?34:16,dirX,dirZ);
  for(let i=0;i<3;i++)bloodSplat(target.x+dirX*(.5+i*.45)+(Math.random()-.5)*.4,target.z+dirZ*(.5+i*.45)+(Math.random()-.5)*.4,.18+Math.random()*.2);
  if(target.health>0)return;
  target.dead=true;target.deadAt=time;
  bloodSplat(target.x,target.z,1.05+Math.random()*.35,true);
  target.model.gear.visible=false;
  addWeaponDrop(target);
  if(target.talk||target.weapon>=0)syncMarkers();
  if(game.wanted<3)raiseWanted(game.wanted+1,actor);
}
const smokeMat=new T.MeshBasicMaterial({color:0x2c2a2a,transparent:true,opacity:.55,depthWrite:false});
const fireMat=new T.MeshBasicMaterial({color:0xff7a2a});
const burntMat=new T.MeshStandardMaterial({color:0x1d1b1b,roughness:.95,metalness:.2});
function smokePuff(x,y,z,fire=false){
  const mesh=new T.Mesh(effectGeo,fire?fireMat:smokeMat);
  mesh.position.set(x+(Math.random()-.5)*.8,y,z+(Math.random()-.5)*.8);
  mesh.scale.setScalar(fire?3+Math.random()*3:5+Math.random()*4);
  (game.interior?.root||world).add(mesh);
  game.effects.push({mesh,t:fire?.35:1.8,rise:new T.Vector3((Math.random()-.5)*.6,fire?2.4:1.7,(Math.random()-.5)*.6)});
}
function damageCruiser(car,amount,actor=lead){
  if(car.dead)return;
  car.health-=amount;
  burst(car.x,worldHeight(car.x,car.z)+1,car.z,'light',5);
  raiseWanted(Math.max(2,game.wanted),actor);
  if(car.health>0)return;
  // Explosion
  car.dead=true;car.smokeUntil=time+40;
  const y=worldHeight(car.x,car.z);
  burst(car.x,y+1,car.z,'light',40);
  for(let i=0;i<14;i++)smokePuff(car.x,y+.8,car.z,i<7);
  car.model.root.traverse(o=>{if(o.isMesh)o.material=burntMat;});
  for(const light of car.model.lights)light.visible=false;
  car.model.root.rotation.z=(Math.random()-.5)*.12;
  car.model.root.position.y-=.12;
  for(const npc of streetActors())if(!npc.dead&&nearest(npc,car)<4.2)hurt(npc,90,actor);
  for(const a of participants)if(nearest(a.player,car)<4.2&&a.player.mode!=='heli'&&a.player.mode!=='plane')playerHit(28,a);
  audioTone(120,38,.5,'sawtooth',.14);
  message('Streifenwagen zerstört!');
}
function armedFighter(actor){
  const gun=theme.guns[actor.inventory.weapon];
  return actor.player.hp>=45&&gun&&!gun.explosive;
}
function advanceCruisers(dt){
  for(const car of game.cruisers){
    if(car.dead){
      if(time<car.smokeUntil&&Math.random()<dt*9)smokePuff(car.x,worldHeight(car.x,car.z)+1.1,car.z,Math.random()<.3);
      continue;
    }
    const target=closestPlayer(car,p=>onLand(p)&&p.x<=104);
    if(!target)continue;
    const {player}=target;
    const d=nearest(car,player);
    car.plan-=dt;
    if(car.plan<=0){
      car.path=findPath(car,player)||[];
      car.plan=1.28;
    }
    if(car.path.length&&d>3.3&&player.mode!=='heli'){
      const next=car.path[0];
      const step=Math.min(d<8?4.8:14.6,Math.max(1,nearest(car,next)*3.5))*dt;
      const desired=angleTo(car,next);
      car.a=turn(car.a,desired,ease(6,dt));
      move(car,Math.sin(desired)*step,-Math.cos(desired)*step,.86);
      if(nearest(car,next)<1.02)car.path.shift();
      for(const wheel of car.model.wheels)wheel.rotation.x+=step*2;
    }
    car.model.root.position.set(car.x,carY(car.x,car.z,.55),car.z);
    car.model.root.rotation.y=-car.a;
    for(const [i,light] of car.model.lights.entries())light.visible=Math.floor(time*7+i)%2===0;
    if(d<5.2&&Math.abs(player.speed)<1.25&&player.mode!=='heli'&&time-game.crimeAt>3.1&&!armedFighter(target))drain+=dt*.58;
  }
}
function aimTarget(range,close,actor){
  const {player,camera}=actor;
  if(game.interior)return null;
  const actors=[...streetActors(),...(close?[]:game.cruisers)].filter(n=>!n.dead && nearest(n,player)<range);
  if(close){
    const facing=player.angle;
    return actors.filter(n=>Math.abs(Math.atan2(Math.sin(Math.atan2(n.x-player.x,player.z-n.z)-facing),Math.cos(Math.atan2(n.x-player.x,player.z-n.z)-facing)))<1.43)
      .sort((a,b)=>nearest(a,player)-nearest(b,player))[0];
  }
  camera.getWorldDirection(cameraCenter);
  let best=null,bestScore=Infinity;
  for(const target of actors){
    const p=new T.Vector3(target.x,worldHeight(target.x,target.z)+1.12,target.z);
    const distance=p.clone().sub(camera.position).dot(cameraCenter);
    if(distance<2)continue;
    p.project(camera);
    const score=Math.hypot(p.x,p.y*.72);
    if(score>Math.min(.29,.11+6/distance)||score>bestScore)continue;
    if(blocked(player,target))continue;
    bestScore=score;best=target;
  }
  return best;
}
function blocked(from,to){
  const pieces=Math.max(1,Math.ceil(nearest(from,to)/1.45));
  for(let i=1;i<pieces;i++){
    const p=i/pieces;
    const x=from.x+(to.x-from.x)*p,z=from.z+(to.z-from.z)*p;
    if(!canMove(game.region,x,z,.03))return true;
  }
  return false;
}
function attack(forceFist=false,actor=lead){
  const {player,hero,view,reticle,inventory}=actor;
  if(!hero||modal.open||game.jailed)return;
  if(player.mode==='plane'||player.mode==='heli'){
    if(!forceFist)fireAircraft(false,actor);
    return;
  }
  const riding=player.mode==='car'||player.mode==='boat';
  if(player.mode!=='foot'&&!riding)return;
  if(riding){
    // Aus dem Fahrzeug: nur Schusswaffen, gezielt wird mit der Kamera (Maus ziehen bzw. Q/C)
    if(forceFist)return;
    const gun=theme.guns[inventory.weapon];
    if(!gun||gun.explosive){
      if(time-(inventory.rideHint||-9)>3){inventory.rideHint=time;message('Wähle eine Schusswaffe (1–9), um aus dem Fahrzeug zu schiessen.');}
      return;
    }
  }
  if(forceFist&&inventory.weapon!==-1)select(-1,actor);
  const index=inventory.weapon;
  const weapon=theme.guns[index]||theme.fist,supply=inventory.ammo[index];
  if(time-inventory.lastAttack<weapon.gap||inventory.reloadUntil>0)return;
  if(!riding)player.angle=view.angle;
  const aim=riding?view.angle:player.angle;
  if(index<0){
    inventory.lastAttack=time;
    player.attack=.32;
    const target=aimTarget(2.11,true,actor);
    if(target){raiseWanted(Math.max(1,game.wanted),actor);hurt(target,weapon.force,actor);}
    audioTone(target?92:170,target?44:89,.14,'triangle',.10);
    return;
  }
  if(!supply.rounds){reload(actor);return;}
  if(weapon.explosive){
    tossExplosive(weapon.explosive,supply,actor);
    return;
  }
  inventory.lastAttack=time;supply.rounds--;
  if(actor===lead)updateWeapon();
  player.shoot=.125;
  reticle.classList.add('firing');
  const target=aimTarget(weapon.range,false,actor);
  const y=(player.mode==='boat'?0:worldHeight(player.x,player.z))+(riding?1.42:1.31);
  const side=riding?.9:.25;
  const from=new T.Vector3(player.x+Math.sin(aim)*(riding?1.2:0)+Math.cos(aim)*side,y,player.z-Math.cos(aim)*(riding?1.2:0)+Math.sin(aim)*(riding?side:.18));
  const to=target?new T.Vector3(target.x,worldHeight(target.x,target.z)+1.13,target.z):
    new T.Vector3(player.x+Math.sin(aim)*22,y+Math.sin(view.pitch)*13,player.z-Math.cos(aim)*22);
  streak(from,to,index===4?0xe7b9fc:0xffcd97);
  if(target)(target.cruiser?damageCruiser:hurt)(target,weapon.force,actor);
  if(!target||!target.dead)raiseWanted(Math.max(1,game.wanted),actor);
  audioTone(weapon.sound,42,.13,index===4?'triangle':'sawtooth',.074);
}
function reload(actor=lead){
  const {player,inventory}=actor;
  if(game.jailed||!['foot','car','boat'].includes(player.mode))return;
  const supply=inventory.ammo[inventory.weapon],weapon=theme.guns[inventory.weapon];
  if(!supply||!supply.stock||supply.rounds===weapon.max||inventory.reloadUntil>0)return;
  inventory.reloadUntil=time+1;
  message(actor===lead?'Lädt nach …':'Spieler 2 lädt nach …');
  audioTone(190,150,.28);
}
function advanceReload(actor=lead){
  const {inventory}=actor;
  if(!inventory.reloadUntil||time<inventory.reloadUntil)return;
  inventory.reloadUntil=0;
  const supply=inventory.ammo[inventory.weapon],weapon=theme.guns[inventory.weapon];
  if(!supply)return;
  const rounds=Math.min(weapon.max-supply.rounds,supply.stock);
  supply.rounds+=rounds;supply.stock-=rounds;
  if(actor===lead)updateWeapon();
  audioTone(185,245,.095);
}
function playerHit(amount,actor=lead){
  const {player}=actor;
  player.hp=Math.max(0,player.hp-amount);
  player.lastHit=time;
  burst(player.x,groundAt(player.x,player.z)+1.15,player.z,'red',10);
  if(player.mode==='foot'&&Math.random()<.5)bloodSplat(player.x+(Math.random()-.5),player.z+(Math.random()-.5),.15);
  actor.hit.style.opacity='.66';
  if(player.hp<=0)arrest();
}
function advanceFort(){
  if(game.region!=='coast')return;
  for(const actor of participants){
    const {x,z,flying}=actor.player;
    const inside=atMilitaryBase(x,z)&&flying<9;
    if(inside&&!actor.inFort){
      raiseWanted(2,actor);
      message('Fort Meridian · Sperrgebiet');
    }
    actor.inFort=inside;
  }
}
function advanceNPC(dt){
  const actors=streetActors();
  for(const npc of actors){
    if(npc.dead){
      animatePerson(npc.model,time,{dead:true});
      if(time-npc.deadAt>60)npc.model.root.visible=false;
      continue;
    }
    const target=npc.police?closestPlayer(npc,p=>onLand(p)&&(game.region!=='coast'||(npc.x>104)===(p.x>104))&&
      (!npc.security||(game.wanted&&nearest(npc,p)<48&&atMilitaryBase(p.x,p.z)))):null;
    if(npc.police&&!npc.security&&!target)continue;
    const player=(target||lead).player;
    const d=nearest(npc,player);
    npc.shoot=Math.max(0,npc.shoot-dt);
    if(npc.stagger>time){
      animatePerson(npc.model,time,{hurt:(npc.stagger-time)/.34});
      continue;
    }
    let moving=0;
    if(target){
      const hasSight=d<40&&!blocked(npc,player)&&player.mode!=='heli';
      if(hasSight)game.lastSeen=time;
      let desired=player;
      if(!hasSight&&d>9){
        npc.plan-=dt;
        if(npc.plan<=0){
          npc.route=findPath(npc,player)||[];
          npc.plan=1.15+npc.phase*.05;
        }
        if(npc.route.length){
          desired=npc.route[0];
          if(nearest(npc,desired)<.88)npc.route.shift();
        }
      }
      const wantedAngle=Math.atan2(desired.x-npc.x,npc.z-desired.z);
      npc.angle=turn(npc.angle,wantedAngle,ease(12,dt));
      if(d>4.0&&player.mode!=='heli'){
        moving=npc.pace+(game.wanted-1)*.4;
        move(npc,Math.sin(npc.angle)*moving*dt,-Math.cos(npc.angle)*moving*dt,.33);
      }
      if(hasSight&&d<21&&d>2.5&&time-npc.lastShot>2.3+npc.phase*.07){
        npc.lastShot=time;
        npc.shoot=.135;
        streak(new T.Vector3(npc.x,1.3,npc.z),new T.Vector3(player.x,1.2,player.z),0xffc886);
        if((player.mode==='foot'||Math.abs(player.speed)<3)&&Math.random()<(d<11?.75:.5)){
          const damage=game.fleeing?(d<11?5:3):(d<11?7:4);
          playerHit(damage,target);
        }
        if(game.jailed)return;
      }
      if(d<3.4 && Math.abs(player.speed)<1.45 && player.mode!=='heli' && time-game.crimeAt>2.7 && !armedFighter(target))drain+=dt;
    }else{
      const offset=Math.sin(time*.25+npc.phase);
      const target={x:npc.baseX+Math.sin(npc.phase)*1.7*offset*Math.min(npc.span,1.5),z:npc.baseZ+Math.cos(npc.phase)*3.1*offset*npc.span};
      const angle=Math.atan2(target.x-npc.x,npc.z-target.z);
      if(nearest(npc,target)>.25){
        moving=npc.pace;
        npc.angle=turn(npc.angle,angle,ease(5,dt));
        move(npc,Math.sin(npc.angle)*moving*dt,-Math.cos(npc.angle)*moving*dt,.32);
      }
    }
    for(const driver of participants){
      const car=driver.player;
      if(car.mode==='car'&&nearest(car,npc)<1.84&&Math.abs(car.speed)>8){
        const fling=Math.min(3.2,Math.abs(car.speed)*.16)*Math.sign(car.speed);
        move(npc,Math.sin(car.angle)*fling,-Math.cos(car.angle)*fling,.3);
        hurt(npc,Math.abs(car.speed)*3.55,driver);
        burst(npc.x,groundAt(npc.x,npc.z)+.6,npc.z,'red',22,Math.sin(car.angle),-Math.cos(car.angle));
        bloodSplat(npc.x-Math.sin(car.angle)*.8,npc.z+Math.cos(car.angle)*.8,.5);
        break;
      }
    }
    npc.model.root.position.set(npc.x,worldHeight(npc.x,npc.z),npc.z);
    npc.model.root.rotation.y=-npc.angle;
    if(npc.talk)Object.assign(npc.talk,{x:npc.x,z:npc.z});
    animatePerson(npc.model,time,{speed:moving,shoot:npc.shoot,policeAim:Boolean(target)&&d<21&&moving===0});
  }
  if(drain>1.22){arrest();return;}
  drain=Math.max(0,drain-dt*.16);
  const wave=game.police.filter(n=>n.wave===(game.wave||0));
  if(game.wanted&&wave.length&&wave.every(n=>n.dead)&&game.cruisers.every(c=>c.dead)&&time-game.crimeAt>2.5){
    coolOff();
    message('Du hast die Polizei besiegt! Die Fahndung ist aufgehoben.');
    audioTone(330,660,.35);
  }
  const escapingByAir=participants.every(({player})=>aboveStreet(player)&&player.flying>11);
  if(game.wanted&&((escapingByAir&&time-game.crimeAt>6.5)||
    (time-game.crimeAt>12&&time-game.lastSeen>7)))coolOff();
}
function resetPatrol(patrol){
  Object.assign(patrol,{x:patrol.home.x,z:patrol.home.z,angle:patrol.home.angle,speed:0,route:[],plan:0,chasing:false});
}
function advanceHarbor(dt){
  const patrol=game.patrol;
  if(!patrol)return;
  const boater=game.wanted&&closestPlayer(patrol,p=>p.mode==='boat');
  if(!boater){
    if(patrol.chasing)resetPatrol(patrol);
    return;
  }
  const {player}=boater;
  patrol.chasing=true;
  patrol.plan-=dt;
  if(patrol.plan<=0){
    patrol.route=findPath(patrol,player,canSail)||[];
    patrol.plan=1.45;
  }
  const distance=nearest(patrol,player);
  if(distance<22)game.lastSeen=time;
  if(patrol.route.length&&nearest(patrol,patrol.route[0])<1.2)patrol.route.shift();
  const next=patrol.route[0];
  if(next&&distance>2.6){
    const angle=angleTo(patrol,next);
    patrol.angle=turn(patrol.angle,angle,ease(5.4,dt));
    const step=Math.min(15.1*dt,nearest(patrol,next));
    patrol.speed=15.1;
    if(!sail(patrol,Math.sin(angle)*step,-Math.cos(angle)*step,.82))patrol.route.shift();
  }else patrol.speed=0;
  if(distance<4.45&&Math.abs(player.speed)<3.1&&time-game.crimeAt>4)drain+=dt*.93;
  if(drain>1.22)arrest();
}
function renderHarbor(){
  for(const craft of game.crafts)updateCraft(craft.model,craft,time,Boolean(craft.berth));
  if(game.patrol)updateCraft(game.patrol.model,game.patrol,time,!game.patrol.chasing);
}
function angleTo(a,b){return Math.atan2(b.x-a.x,a.z-b.z);}
function movePlayer(dt,actor=lead){
  const {player,held,view,hero,reticle}=actor;
  if(game.prison&&player.blockedUntil>time)return;
  const pointerActive=actor===lead&&pointer;
  const thrust=Number(held.has('w'))-Number(held.has('s'));
  const steer=Number(held.has('d'))-Number(held.has('a'));
  const orbit=Number(held.has('c'))-Number(held.has('q'));
  const fast=held.has('shift');
  if(orbit){view.angle+=orbit*dt*1.65;view.freeUntil=time+1.45;}
  if(actor===lead&&(thrust||steer))cancelRoute();
  let auto=actor===lead?game.route[0]:null;
  if(auto&&nearest(player,auto)<(player.mode==='car'||player.mode==='boat'?1.18:.44)){
    game.route.shift();
    auto=game.route[0];
  }
  const angleBefore=player.angle;
  if(player.mode==='foot'){
    let dx=0,dz=0;
    if(auto){
      const angle=angleTo(player,auto);
      const pace=Math.min(fast?7.8:5.5,nearest(player,auto)/dt);
      dx=Math.sin(angle)*pace;dz=-Math.cos(angle)*pace;
      player.angle=turn(player.angle,angle,ease(12,dt));
    }else{
      if(steer&&!pointerActive)player.angle+=steer*dt*(thrust?1.8:2.1);
      if(thrust>0&&!steer&&time<view.freeUntil)player.angle=turn(player.angle,view.angle,ease(10,dt));
      const pace=thrust*(fast?8.7:5.45)*(thrust<0?.68:1);
      dx=Math.sin(player.angle)*pace;dz=-Math.cos(player.angle)*pace;
    }
    player.speed=Math.hypot(dx,dz);
    if(player.speed>.15){
      if(!move(player,dx*dt,dz*dt,.37))player.speed=0;
    }else if(player.shoot>0||player.attack>0)player.angle=turn(player.angle,view.angle,ease(22,dt));
    if(!pointerActive&&!orbit&&(auto||steer||time>=view.freeUntil))view.angle=turn(view.angle,player.angle,ease(7.2,dt));
  }else if(player.mode==='car'){
    if(auto){
      const angle=angleTo(player,auto);
      player.angle=turn(player.angle,angle,ease(17,dt));
      const pace=game.route.length>1?12:Math.min(8,nearest(player,auto)*3);
      player.speed+= (pace-player.speed)*ease(6,dt);
      const step=Math.min(player.speed*dt,nearest(player,auto));
      const ok=move(player,Math.sin(angle)*step,-Math.cos(angle)*step,.81);
      if(!ok){player.speed=0;game.route=[];}
    }else{
      const max=thrust>0?(fast?31:23):thrust<0?-8:0;
      player.speed+=(max-player.speed)*ease(thrust?1.95:3.9,dt);
      if(steer)player.angle+=steer*dt*(Math.abs(player.speed)>.17?1.88*Math.sign(player.speed):.86);
      if(!move(player,Math.sin(player.angle)*player.speed*dt,-Math.cos(player.angle)*player.speed*dt,.88)){
        if(Math.abs(player.speed)>8){
          burst(player.x,.67,player.z,'dust',7);
          audioTone(85,37,.18,'triangle',.125);
        }
        player.speed*=.34;
      }
    }
    if(!pointerActive&&!orbit && (Math.abs(player.speed)>.8||steer))view.angle=turn(view.angle,player.angle,ease(4.2,dt));
    const car=player.car;
    car.x=player.x;car.z=player.z;car.a=player.angle;car.speed=player.speed;
    car.model.root.position.set(car.x,carY(car.x,car.z,.58),car.z);
    car.model.root.rotation.y=-car.a;
    car.model.body.rotation.z=clamp((player.angle-angleBefore)*-player.speed*.024,-.08,.08);
    const ahead=worldHeight(car.x+Math.sin(car.a)*1.6,car.z-Math.cos(car.a)*1.6),behind=worldHeight(car.x-Math.sin(car.a)*1.6,car.z+Math.cos(car.a)*1.6);
    car.model.body.rotation.x=clamp(Math.atan2(ahead-behind,3.2),-.45,.45);
    for(const wheel of car.model.wheels)wheel.rotation.x+=player.speed*dt*2;
  }else if(player.mode==='boat'){
    driveCraft(dt,thrust,steer,fast,auto,actor);
    if(!pointerActive&&!orbit&&(auto||steer||time>=view.freeUntil))view.angle=turn(view.angle,player.angle,ease(5.5,dt));
  }else if(player.mode==='plane'){
    drivePlane(dt,thrust,steer,fast,held.has(' '),actor);
    if(!pointerActive&&!orbit)view.angle=turn(view.angle,player.angle,ease(5.1,dt));
  }else if(player.mode==='heli'){
    view.angle+=steer*dt*1.52;
    player.angle=turn(player.angle,view.angle,ease(3.8,dt));
    const next=thrust*(fast?25:18);
    player.speed+=(next-player.speed)*ease(2.1,dt);
    const x=player.x+Math.sin(player.angle)*player.speed*dt,z=player.z-Math.cos(player.angle)*player.speed*dt;
    player.x=clamp(x,-154,177);player.z=clamp(z,-268,144);
    const up=Number(fast),down=Number(held.has(' '));
    player.flying=clamp(player.flying+(up-down)*dt*8.4,.22,34);
    if(nearest(player,player.heli)>2||player.flying>1)player.flying=Math.max(player.flying,canMove(game.region,player.x,player.z,.6)?.22:13);
    const heli=player.heli.model;
    heli.root.position.set(player.x,player.flying,player.z);
    heli.root.rotation.set(-player.speed*.009,-player.angle,steer*.055);
    heli.shadow.position.set(player.x+player.flying*.36,worldHeight(player.x,player.z)+.045,player.z-player.flying*.23);
    heli.shadow.visible=player.flying<27&&canMove(game.region,player.x,player.z,.15);
    heli.rotor.rotation.y+=dt*34;
    if(heli.rearRotor)heli.rearRotor.rotation.y-=dt*30;
    heli.tail.rotation.x+=dt*45;
  }
  const boat=player.mode==='boat';
  hero.root.position.set(player.x,boat?.45:game.interior||game.prison?0:worldHeight(player.x,player.z),player.z);
  hero.root.rotation.y=-player.angle;
  player.attack=Math.max(0,player.attack-dt);
  player.shoot=Math.max(0,player.shoot-dt);
  if(player.shoot===0)reticle.classList.remove('firing');
  animatePerson(hero,time,{speed:player.mode==='foot'?player.speed:0,attack:player.attack/.32,shoot:player.shoot,riding:boat,hurt:player.mode==='foot'?1-(time-player.lastHit)/.35:0});
}
function viewport(dt,actor=lead){
  const {player,view,camera}=actor;
  const car=player.mode==='car',plane=player.mode==='plane',flying=player.mode==='heli'||plane,boat=player.mode==='boat';
  const goalY=flying?player.flying:boat||game.interior||game.prison?0:worldHeight(player.x,player.z);
  const behind=plane?14.8:car||boat?8.05:flying?12.1:5.8;
  const height=plane?5.35:car||boat?3.75:flying?5.5:2.55;
  const shoulder=car||boat?.35:flying?.9:.82;
  const cosine=Math.cos(view.angle),sine=Math.sin(view.angle);
  let camX=player.x-sine*behind+cosine*shoulder,camZ=player.z+cosine*behind+sine*shoulder;
  if(!flying&&!boat){
    const dx=camX-player.x,dz=camZ-player.z;
    let safe=0;
    for(let i=1;i<=12;i++){
      const fraction=i/12;
      const x=player.x+dx*fraction,z=player.z+dz*fraction;
      const bounds=game.interior?.bounds;
      const clear=bounds?Math.abs(x)<bounds.w/2-.21&&Math.abs(z)<bounds.d/2-.21:isWalkable(x,z,.21);
      if(!clear)break;
      safe=fraction;
    }
    camX=player.x+dx*safe;
    camZ=player.z+dz*safe;
  }
  const target=cameraCenter.set(camX,goalY+height-view.pitch*3.5,camZ);
  const ahead=plane?16:car?12:10;
  const focus=cameraFocus.set(player.x+sine*ahead+cosine*shoulder,goalY+(flying?1.1:1.75)+view.pitch*12,player.z-cosine*ahead+sine*shoulder);
  if(!view.ready){camera.position.copy(target);view.ready=true;}
  else camera.position.lerp(target,ease(car?8:12,dt));
  camera.lookAt(focus);
  camera.updateMatrixWorld();
}
function tickTraffic(dt){
  for(const car of game.traffic){
    if(participants.some(actor=>nearest(car,actor.player)<3.3))continue;
    car.x+=Math.sin(car.a)*car.speed*dt;
    car.z-=Math.cos(car.a)*car.speed*dt;
    if(car.axis==='z'&&Math.abs(car.z)>102)car.z=-Math.sign(car.z)*103;
    if(car.axis==='x'&&Math.abs(car.x)>96)car.x=-Math.sign(car.x)*96;
    car.model.root.position.set(car.x,carY(car.x,car.z,.51),car.z);
    for(const wheel of car.model.wheels)wheel.rotation.x+=car.speed*dt*2;
  }
}
function animateEffects(dt){
  game.effects=game.effects.filter(e=>{
    e.t-=dt;
    if(e.t<=0){
      e.mesh.removeFromParent();
      if(e.temporary){e.mesh.geometry.dispose();e.mesh.material.dispose();}
      return false;
    }
    if(e.velocity){
      e.mesh.position.addScaledVector(e.velocity,dt);
      e.velocity.y-=(e.blood?9.8:8.2)*dt;
      if(!e.blood)e.mesh.scale.multiplyScalar(.975);
      if(e.blood&&e.mesh.position.y<=e.ground){
        if(Math.random()<.45)bloodSplat(e.mesh.position.x,e.mesh.position.z,.07+Math.random()*.16);
        e.mesh.removeFromParent();
        return false;
      }
    }
    if(e.rise){
      e.mesh.position.addScaledVector(e.rise,dt);
      e.mesh.scale.multiplyScalar(1+dt*.9);
    }
    if(e.grow){
      const current=e.mesh.scale.x,target=e.grow;
      if(current<target)e.mesh.scale.multiplyScalar(1+Math.min(.6,dt*.55));
    }
    if(e.shock){
      const spread=1-e.t/.42;
      e.mesh.scale.setScalar(.2+e.shock*spread);
      e.mesh.material.opacity=.85*(1-spread);
    }
    return true;
  });
}
function fillRadar(actor=lead){
  const {player,radar}=actor;
  const W=256,mid=W/2,scale=1.45;
  const finish=scale=>{drawPartnerOnRadar(actor,mid,scale);drawRadarArrow(mid,actor);};
  const x=p=>mid+(p-player.x)*scale,z=p=>mid+(p-player.z)*scale;
  radar.fillStyle='#293138';radar.fillRect(0,0,W,W);
  if(game.prison){
    const {released,bounds,obstacles,hazards}=game.prison;
    const mapScale=4.8;
    radar.save();radar.translate(mid-player.x*mapScale,mid-player.z*mapScale);
    const block=(cx,cz,w,d)=>radar.fillRect((cx-w/2)*mapScale,(cz-d/2)*mapScale,w*mapScale,d*mapScale);
    radar.fillStyle='#6d7479';block(bounds.x,bounds.z,bounds.w,bounds.d);
    radar.fillStyle='#6b656d';block(-8.75,-5.5,10.4,25.8);
    radar.fillStyle='#526f79';block(8.75,-5.5,10.4,25.8);
    radar.fillStyle='#333b45';
    for(const b of obstacles)block(b.x,b.z,b.w,b.d);
    if(!released)block(0,15.72,2.6,.4);
    radar.fillStyle='#ed9871';
    for(const hazard of hazards){
      if(hazard.kind==='cart')block(hazard.x,hazard.z,hazard.w,hazard.d);
      else{
        const from=hazard.x-hazard.w/2,to=hazard.x+hazard.w/2;
        block((3.48+from)/2,hazard.z,from-3.48,.35);
        block((14.02+to)/2,hazard.z,14.02-to,.35);
      }
    }
    radar.fillStyle='#9be5b6';
    for(const exit of released?prisonExits:[cellLock])block(exit.x,exit.z,1.35,1.35);
    radar.restore();
    finish(mapScale);
    return;
  }
  if(game.interior){
    const {bounds,obstacles}=game.interior;
    const scaleRoom=8.5;
    radar.save();radar.translate(mid-player.x*scaleRoom,mid-player.z*scaleRoom);
    radar.fillStyle='#847468';
    radar.fillRect(-bounds.w*scaleRoom/2,-bounds.d*scaleRoom/2,bounds.w*scaleRoom,bounds.d*scaleRoom);
    radar.fillStyle='#514d54';
    for(const b of obstacles)radar.fillRect((b.x-b.w/2)*scaleRoom,(b.z-b.d/2)*scaleRoom,b.w*scaleRoom,b.d*scaleRoom);
    radar.fillStyle='#ffd18a';
    for(const spot of game.interior.spots){
      radar.beginPath();radar.arc(spot.x*scaleRoom,spot.z*scaleRoom,4,0,Math.PI*2);radar.fill();
    }
    radar.restore();
    finish(scaleRoom);
    return;
  }
  if(game.region==='coast'){
    radar.fillStyle='#65716c';radar.fillRect(x(baseBounds.x-baseBounds.w/2),z(baseBounds.z-baseBounds.d/2),baseBounds.w*scale,baseBounds.d*scale);
    radar.fillStyle='#78837f';radar.fillRect(x(baseRunway.x-baseRunway.w/2),z(baseRunway.z-baseRunway.d/2),baseRunway.w*scale,baseRunway.d*scale);
    radar.fillStyle='#305965';radar.fillRect(x(31),0,14.7*scale,W);radar.fillRect(x(71.5),0,W,W);
    radar.fillStyle='#6b7778';radar.fillRect(x(runway.x-runway.w/2),z(runway.z-runway.d/2),runway.w*scale,runway.d*scale);
    radar.fillStyle='#646b58';radar.beginPath();
    for(const [i,[px,pz]] of islandShore.entries()){
      if(i===0)radar.moveTo(x(px),z(pz));
      else radar.lineTo(x(px),z(pz));
    }
    radar.closePath();radar.fill();
    radar.fillStyle='#8f7966';
    for(const dock of docks)radar.fillRect(x(dock.x-dock.w/2),z(dock.z-dock.d/2),dock.w*scale,dock.d*scale);
  }else{
    radar.fillStyle='#305965';radar.fillRect(x(58.6),0,W,W);
  }
  radar.fillStyle='#4f5050';
  for(const b of worldRects())radar.fillRect(x(b.x-b.w/2),z(b.z-b.d/2),b.w*scale,b.d*scale);
  const main=game.region==='coast';
  const roadXs=main?roads.xs:[0];
  radar.fillStyle='#797773';
  for(const a of roadXs)radar.fillRect(x(a-7),0,14*scale,W);
  for(const a of roads.zs){
    radar.fillRect(0,z(a-6.3),x(main?30.8:57),12.6*scale);
    if(main&&[-53,43].includes(a))radar.fillRect(x(30),z(a-6.3),40*scale,12.6*scale);
  }
  if(main)for(const r of districtRoads)radar.fillRect(x(r.x-r.w/2),z(r.z-r.d/2),r.w*scale,r.d*scale);
  if(actor===lead&&game.goal){
    radar.strokeStyle='#ffd08caa';radar.lineWidth=2;radar.setLineDash([4,4]);
    radar.beginPath();radar.moveTo(mid,mid);
    for(const p of game.route)radar.lineTo(x(p.x),z(p.z));
    radar.stroke();radar.setLineDash([]);
  }
  for(const p of spots(actor)){
    if(p.type==='shop'&&game.region!=='coast')continue;
    if(p.type==='talk'&&nearest(p,player)>18)continue;
    radar.beginPath();radar.fillStyle=p===game.goal||p.type==='package'||p.type==='job'?'#ffce79':p.type==='car'?'#e8be80':
      p.type==='garage'?'#9fd1a7':p.kind==='bank'?'#edd194':p.kind==='lotto'?'#e2a7bb':p.type==='weaponDrop'?'#ffb866':
      ['dock','boat','landmark'].includes(p.type)?'#78cec2':'#c0ced4';
    const dx=x(p.x)-mid,dz=z(p.z)-mid;
    const factor=Math.min(1,119/Math.hypot(dx,dz));
    radar.arc(mid+dx*factor,mid+dz*factor,p===game.goal?5:3.3,0,Math.PI*2);
    radar.fill();
  }
  for(const npc of [...game.police,...game.guards])if(!npc.dead&&nearest(npc,player)<84){
    radar.beginPath();radar.fillStyle='#ef7787';radar.arc(x(npc.x),z(npc.z),4,0,Math.PI*2);radar.fill();
  }
  if(game.patrol?.chasing&&nearest(game.patrol,player)<84){
    radar.beginPath();radar.fillStyle='#ef7787';radar.arc(x(game.patrol.x),z(game.patrol.z),4.6,0,Math.PI*2);radar.fill();
  }
  finish(scale);
}
function drawPartnerOnRadar(actor,mid,scale){
  const partner=partnerOf(actor);
  if(!partner)return;
  const {player,radar}=actor;
  const dx=(partner.player.x-player.x)*scale,dz=(partner.player.z-player.z)*scale;
  const factor=Math.min(1,116/(Math.hypot(dx,dz)||1));
  radar.fillStyle=actor===lead?'#8ce4d9':'#ffc47b';radar.strokeStyle='#263138';radar.lineWidth=2;
  radar.beginPath();radar.arc(mid+dx*factor,mid+dz*factor,6,0,Math.PI*2);
  radar.fill();radar.stroke();
}
function drawRadarArrow(mid,actor){
  const {player,radar}=actor;
  radar.save();radar.translate(mid,mid);radar.rotate(player.angle);
  radar.fillStyle='#ffefda';radar.strokeStyle='#2b2528';radar.lineWidth=2;
  radar.beginPath();radar.moveTo(0,-11);radar.lineTo(6,7);radar.lineTo(0,3);radar.lineTo(-6,7);radar.closePath();radar.fill();radar.stroke();
  radar.restore();
}
function tickHud(){
  const hp=Math.ceil(player.hp);
  $('hp').textContent=hp;
  $('health').style.width=`${hp}%`;
  $('health').style.background=hp<35?'#ee7d87':'#a5c7a1';
  hitOverlay.style.opacity=String(Math.max(0,.57-(time-player.lastHit)*1.54));
  let area=places[game.region].area;
  if(game.prison)area=player.z>15.8?'Zelle 07':player.z>7.6?'Zellentrakt':player.x<0?'Werkstatt':'Wachgang';
  else if(game.interior)area=game.interior.place.label;
  else if(game.region==='coast'){
    if(player.mode==='plane'&&player.flying>10)area='Über Palmenbucht';
    else if(atMilitaryBase(player.x,player.z))area='Fort Meridian';
    else if(player.x<-104&&player.z<-98)area='Kunsthallen';
    else if(player.x<-104&&player.z<145)area='Las Colinas';
    else if(player.z>146&&player.x>28)area='Sonnenstrand';
    else if(player.z>146)area='Barrio Sol';
    else if(player.z<-107&&player.x<21)area='Flughafen Palmenbucht';
    else if(player.mode==='boat')area='Bucht von Palmenbucht';
    else if(player.x>104)area='Leuchtturminsel';
    else if(player.x>45)area=player.z>114?'Containerhafen':player.z>87?'Polizeihafen':player.z>48?'Yachthafen':'Hafenpromenade';
    else if(player.z>104)area='Palmenmarkt';
    else if(player.z<-42)area='Hotelviertel';
    else if(player.x<-20)area='Westend';
    else if(player.z>66)area='Küstenstrasse';
  }
  if($('area').textContent!==area)$('area').textContent=area;
  if(player.mode!=='foot')updateWeapon();
}
function tickGuestHud(){
  const {player,inventory,hit,reticle}=guest;
  const hp=Math.ceil(player.hp);
  $('hp-two').textContent=hp;
  $('health-two').style.width=`${hp}%`;
  $('health-two').style.background=hp<35?'#ee7d87':'#8ce4d9';
  hit.style.opacity=String(Math.max(0,.57-(time-player.lastHit)*1.54));
  reticle.hidden=Boolean(game.prison);
  const stock=inventory.ammo[inventory.weapon];
  const speed=Math.round(Math.abs(player.speed)*(player.mode==='car'?4.4:player.mode==='boat'?1.94:3.6))+(player.mode==='boat'?' kn':' km/h');
  const gunText=stock&&!theme.guns[inventory.weapon]?.explosive?` · ${stock.rounds} Schuss`:'';
  const equipment=game.prison?'Zellentrakt':player.mode==='car'?`${player.car.name} · ${speed}${gunText}`:
    player.mode==='boat'?`${player.boat.name} · ${speed}${gunText}`:player.mode==='plane'?`${speed} · Raketen ${player.plane.rockets} · Bomben ${player.plane.bombs}`:
    player.mode==='heli'?`${speed} · Bordwaffe ${player.heli.rounds}`:stock?
    `${theme.guns[inventory.weapon].name} · ${stock.rounds} / ${stock.stock}`:theme.fist.name;
  if($('equipment-two').textContent!==equipment)$('equipment-two').textContent=equipment;
}
function resize(){
  if(!renderer)return;
  const width=Math.max(1,stage.clientWidth),height=Math.max(1,stage.clientHeight);
  renderer.setSize(width,height,false);
  stage.classList.toggle('stacked',participants===pair&&width/height<1.12);
  for(const [index,actor] of participants.entries()){
    const pane=panes[index];
    actor.camera.aspect=Math.max(1,pane.clientWidth)/Math.max(1,pane.clientHeight);
    actor.camera.fov=actor.camera.aspect<1.05?70:55;
    actor.camera.updateProjectionMatrix();
  }
}
function renderViews(){
  const width=stage.clientWidth,height=stage.clientHeight;
  if(participants===solo){
    renderer.setScissorTest(false);
    renderer.setViewport(0,0,width,height);
    renderer.render(scene,camera);
    return;
  }
  renderer.setScissorTest(true);
  const stacked=stage.classList.contains('stacked');
  const firstWidth=panes[0].clientWidth,firstHeight=panes[0].clientHeight;
  const rectangles=stacked?[[0,height-firstHeight,width,firstHeight],[0,0,width,height-firstHeight]]:
    [[0,0,firstWidth,height],[firstWidth,0,width-firstWidth,height]];
  for(const [index,bounds] of rectangles.entries()){
    renderer.setScissor(...bounds);
    renderer.setViewport(...bounds);
    renderer.render(scene,participants[index].camera);
  }
  renderer.setScissorTest(false);
}
async function boot(coop){
  try{
    renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  }catch{
    $('loading').hidden=true;
    $('no-webgl').hidden=false;
    return;
  }
  const gl=renderer.getContext();
  const glInfo=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=glInfo&&gl.getParameter(glInfo.UNMASKED_RENDERER_WEBGL);
  const lightweight=/swiftshader|llvmpipe/i.test(gpu||'');
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,lightweight?.73:1.4));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.98;
  renderer.shadowMap.enabled=!lightweight;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  sceneHost.append(renderer.domElement);
  scene=setupScene(renderer,lightweight);
  camera=lead.camera=new T.PerspectiveCamera(55,1,.085,720);
  await loadStreetModels(lightweight);
  makeZone(game.region);
  if(game.jailed)beginPrison();
  new ResizeObserver(resize).observe(stage);
  if(coop)toggleCoop();
  resize();
  for(const actor of participants)viewport(.2,actor);
  renderViews();
  $('loading').hidden=true;
  $('view-coop').disabled=false;
  if(!lightweight)renderer.setAnimationLoop(frame);
  else requestAnimationFrame(frame);
  function frame(now){
    const dt=frame.previous?Math.min((now-frame.previous)*.001,lightweight?.53:.13):.033;
    frame.previous=now;
    const steps=Math.max(1,Math.ceil(dt/.045));
    const tick=dt/steps;
    for(let i=0;i<steps&&!modal.open;i++){
      time+=tick;
      for(const actor of participants){
        if(actor.held.has('f'))attack(false,actor);
        if(actor.held.has('g'))attack(true,actor);
        advanceReload(actor);
        movePlayer(tick,actor);
      }
      advanceJob();
      if(game.prison)advancePrison();
      else if(!game.interior){
        advanceFort();
        advanceNPC(tick);
        if(!game.prison){
          advanceCruisers(tick);
          advanceHarbor(tick);
          tickTraffic(tick);
        }
      }
      for(const {player} of participants){
        const calm=game.wanted===0;
        if(time-player.lastHit>(calm?3.5:4.5)&&player.hp<100)player.hp=Math.min(100,player.hp+tick*(calm?10:4));
      }
      if(!game.prison)advanceProjectiles(tick);
      animateEffects(tick);
    }
    if(!modal.open&&!game.interior&&!game.prison){updateWorld(time);renderHarbor();updateWeaponDrops();}
    for(const actor of participants)viewport(dt,actor);
    updateMarkers();
    updateAction();
    if(time>=hudFrame){
      tickHud();
      if(participants===pair)tickGuestHud();
      hudFrame=time+.125;
    }
    if(time>=radarFrame){
      for(const actor of participants)fillRadar(actor);
      radarFrame=time+.095;
    }
    if(!frame.shadowAt||time-frame.shadowAt>(lightweight?.33:.075)){
      if(!lightweight)placeSunShadows(scene,player.x,player.z);
      renderer.shadowMap.needsUpdate=true;
      frame.shadowAt=time;
    }
    renderViews();
    if(lightweight)requestAnimationFrame(frame);
  }
}

$('view-game').addEventListener('click',()=>{if(renderer)showCity();});
$('view-coop').addEventListener('click',toggleCoop);
$('view-harbor').addEventListener('click',()=>{if(renderer)showHarbor();});
$('view-airport').addEventListener('click',()=>{if(renderer)showFlightHelp();});
$('view-garage').addEventListener('click',()=>{if(renderer)showGarage();});
$('view-help').addEventListener('click',showHelp);
$('guide').addEventListener('click',routeGuide);
$('action').addEventListener('click',()=>{focusStage();interact();});
$('sound').addEventListener('click',()=>{
  rememberSound(!sound);
  updateGameSound();
  audioTone(370,610);
});
$('modal-close').addEventListener('click',closeModal);
modal.addEventListener('close',()=>{
  if(modal.open)return;
  activeModal='';focusStage();
});
modal.addEventListener('click',event=>{if(event.target===modal)closeModal();});
content.addEventListener('click',event=>{
  const trigger=event.target.closest('button');
  if(!trigger)return;
  const d=trigger.dataset;
  if(d.take){closeModal();takeCar(d.take,dialogActor);}
  if(d.route){
    closeModal();
    if(d.route==='next-car')garageGuide();
    else if(d.route==='airport'||d.route==='military'){
      if(game.region==='coast')routeTo(d.route==='military'?game.helicopters.find(heli=>heli.military):airport);
      else message('Der Flughafen liegt in Palmenbucht. Nutze die Küstenstrasse.');
    }
    else routeTo(garage);
  }
  if(d.place){
    closeModal();
    const place=[...shops,airport,militaryBase].find(place=>place.id===d.place);
    if(game.region==='coast'&&place)routeTo(place);
    else message('Diese Orte liegen in Palmenbucht. Nutze die Küstenstrasse.');
  }
  if(d.harbor){
    closeModal();
    if(game.region!=='coast')message('Die Häfen liegen in Palmenbucht. Nutze die Küstenstrasse.');
    else{
      const port=harborSites.find(site=>site.id===d.harbor);
      if(port)routeTo(port);
    }
  }
  if(d.travel)travel(d.travel,dialogActor);
  if(d.job&&activeModal==='mafia'&&currentJob()?.id===d.job&&game.jobStep<0){
    closeModal();
    game.jobStep=0;beginJobStep();
    message(`Auftrag angenommen · ${currentJob().title}`);
  }
  if(d.mission&&activeModal==='mafia'&&d.mission===game.mission && game.interior?.place.type==='hotel'){
    closeModal();
    if(d.mission==='meet'){
      changeMission('pickup');
      message('Auftrag angenommen · Paket am Leuchtturm');
    }else if(d.mission==='return'){
      game.cash+=450;
      changeMission('done');
      speak('veraReward');
      message('Auftrag abgeschlossen · +450 €');
    }
  }
  if(activeModal==='shop'&&(d.shop||d.lotto)){
    const shop=shops.find(place=>place.id===(d.shop||d.lotto));
    if(!shop||shop.kind==='bank')return;
    if(d.lotto)buyTicket(shop);
    else robBusiness(shop,dialogActor);
  }
});
const guestKeys={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',
  j:'e',k:'f',l:'g',h:'r',i:'shift',o:' ',p:'b',u:'next'};
const keymap={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};
window.addEventListener('keydown',event=>{
  if(modal.open){
    if(activeModal==='cell-lock'&&['1','2','3'].includes(event.key))content.querySelector(`[data-light="${event.key}"]`)?.click();
    return;
  }
  if(event.ctrlKey||event.metaKey||event.altKey||!world)return;
  const textKey=event.key.toLowerCase();
  const two=participants===pair&&(guestKeys[event.key]||guestKeys[textKey]);
  const actor=two?guest:lead;
  const key=two||keymap[event.key]||textKey;
  const weaponKey=/^[1-9]$/.test(key);
  if(weaponKey||['w','a','s','d','q','c','shift',' ','f','g','e','r','b','next'].includes(key)){
    event.preventDefault();
  }
  if(key==='e'&&!event.repeat)interact(actor);
  else if(key==='r'&&!event.repeat)reload(actor);
  else if(key==='b'&&!event.repeat)fireAircraft(true,actor);
  else if(key==='next'&&!event.repeat){
    const next=theme.guns.findIndex((_,index)=>index>actor.inventory.weapon&&actor.inventory.unlocked.has(index));
    select(next<0?0:next,actor);
  }else if(weaponKey&&!event.repeat)select(Number(key)-1,actor);
  else if(['w','a','s','d','q','c','shift',' ','f','g'].includes(key)){
    actor.held.add(key);
    if(key==='g'&&!event.repeat)attack(true,actor);
    if(key==='f'&&!event.repeat)attack(false,actor);
  }
});
window.addEventListener('keyup',event=>{
  const textKey=event.key.toLowerCase();
  const two=participants===pair&&(guestKeys[event.key]||guestKeys[textKey]);
  if(two)guest.held.delete(two);
  else held.delete(keymap[event.key]||textKey);
});
window.addEventListener('blur',()=>{clearInputs();pointer=null;});
sceneHost.addEventListener('contextmenu',event=>event.preventDefault());
sceneHost.addEventListener('pointerdown',event=>{
  if(!renderer||modal.open)return;
  if(participants===pair){
    const pane=panes[0].getBoundingClientRect();
    if(event.clientX>=pane.right||event.clientY>=pane.bottom)return;
  }
  focusStage();
  pointer={id:event.pointerId,x:event.clientX,y:event.clientY,moved:0,fire:event.button===0&&event.pointerType!=='touch'};
  sceneHost.setPointerCapture(event.pointerId);
});
sceneHost.addEventListener('pointermove',event=>{
  if(pointer?.id!==event.pointerId)return;
  const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
  pointer.x=event.clientX;pointer.y=event.clientY;pointer.moved+=Math.abs(dx)+Math.abs(dy);
  view.angle-=dx*.005;view.pitch=clamp(view.pitch-dy*.0028,-.47,.42);
  view.freeUntil=time+1.8;
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])sceneHost.addEventListener(name,event=>{
  if(pointer?.id!==event.pointerId)return;
  if(name==='pointerup'&&pointer.fire&&pointer.moved<5)attack();
  pointer=null;
});
for(const button of document.querySelectorAll('[data-key],#touch-fire,#touch-melee,#touch-drop')){
  const key=button.dataset.key||(button.id==='touch-melee'?'g':button.id==='touch-drop'?'b':'f');
  button.addEventListener('pointerdown',event=>{
    event.preventDefault();button.setPointerCapture(event.pointerId);
    held.add(key);
    if(key==='f'||key==='g')attack(key==='g');
    if(key==='b')fireAircraft(true);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,()=>held.delete(key));
}
// Test-Zugang nur mit ?debug in der Adresse
if(new URLSearchParams(location.search).has('debug'))window.__neon={game,lead,get time(){return time;}};
const titleScreen=$('title-screen');
const titleMusic=$('title-music');
const titleMusicLabel=$('title-music-label');
const titleMusicStatus=$('title-music-status');
titleMusic.volume=.38;
function updateTitleMusicLabel(){
  titleMusicLabel.textContent=titleMusic.paused?'Titelmusik abspielen':'Titelmusik pausieren';
}
for(const event of ['play','pause','error'])titleMusic.addEventListener(event,updateTitleMusicLabel);
updateTitleMusicLabel();
if(sound)titleMusic.play().catch(()=>{});
$('title-music-toggle').addEventListener('click',()=>{
  titleMusicStatus.textContent='';
  const enabled=titleMusic.paused;
  rememberSound(enabled);
  if(!enabled){
    titleMusic.pause();
    return;
  }
  titleMusic.play().catch(error=>{
    if(error.name!=='AbortError'&&!titleScreen.hidden)titleMusicStatus.textContent='Die Titelmusik konnte nicht abgespielt werden.';
  });
});
for(const button of titleScreen.querySelectorAll('.title-start'))button.addEventListener('click',()=>{
  if(titleScreen.hidden)return;
  titleMusic.pause();
  titleScreen.hidden=true;
  updateGameSound();
  focusStage();
  boot(button.id==='start-coop');
});
fillIcons();
