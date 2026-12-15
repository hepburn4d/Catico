(() => {
  "use strict";

  const BUILD_VERSION = "0.32.0";
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  const welcome = document.getElementById("welcome");
  const playerMenusEl = document.getElementById("player-menus");
  const touchControls = document.getElementById("touch-controls");
  const touchStick = document.getElementById("touch-stick");
  const touchKnob = document.getElementById("touch-knob");
  const touchAbility = document.getElementById("touch-ability");
  const touchMenu = document.getElementById("touch-menu");
  const saveStatus = document.getElementById("save-status");
  const diagnostics = document.getElementById("diagnostics");
  const gamepadsEl = document.getElementById("gamepads");
  const playerListEl = document.getElementById("player-list");
  const menuTitle = document.getElementById("menu-title");
  const menuDescription = document.getElementById("menu-description");
  const startButton = document.getElementById("start");
  const continueButton = document.getElementById("continue");
  const titleExitButton = document.getElementById("title-exit");
  const titleMainOptions = document.getElementById("title-main-options");
  const titleSettingsPanel = document.getElementById("title-settings-panel");
  const settingsFullscreenButton = document.getElementById("settings-fullscreen");
  const settingsDiagnosticsButton = document.getElementById("settings-diagnostics");
  const settingsBackButton = document.getElementById("settings-back");
  const buildVersionEl = document.getElementById("build-version");
  buildVersionEl.textContent = "Catico v" + BUILD_VERSION;
  const fpsEl = document.getElementById("fps");
  const toastEl = document.getElementById("toast");
  const godModeButton = document.getElementById("god-mode-toggle");
  const joinHintEls = Array.from(document.querySelectorAll(".join-corner-hint"));
  const TAU = Math.PI * 2;
  const SOUND_KEY = "catico.sound.enabled";
  let soundEnabled = localStorage.getItem(SOUND_KEY) !== "false";
  let audioContext = null;
  let ambienceStarted = false;
  let ambienceTimer = null;
  let ambienceNodes = [];
  const soundToggle = document.getElementById("sound-toggle");
  function syncSoundButton(){
    if(!soundToggle)return;
    soundToggle.textContent="SOUND: "+(soundEnabled?"ON":"OFF");
    soundToggle.setAttribute("aria-pressed",String(soundEnabled));
    soundToggle.title=soundEnabled?"Turn game audio off":"Turn game audio on";
  }
  function ensureAudio(){
    if(!soundEnabled)return null;
    try{
      const AudioCtor=window.AudioContext||window.webkitAudioContext;
      if(!AudioCtor)return null;
      if(!audioContext)audioContext=new AudioCtor();
      if(audioContext.state==="suspended")audioContext.resume().catch(()=>{});
      return audioContext;
    }catch(e){return null;}
  }
  function playMenuClick(){
    const audio=ensureAudio();if(!audio)return;
    const now=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
    osc.type="square";osc.frequency.setValueAtTime(720,now);osc.frequency.exponentialRampToValueAtTime(410,now+.045);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.055,now+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+.065);
    osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+.07);
  }
  function playJumpSound(){
    const audio=ensureAudio();if(!audio)return;
    const now=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
    osc.type="triangle";osc.frequency.setValueAtTime(210,now);osc.frequency.exponentialRampToValueAtTime(570,now+.13);osc.frequency.exponentialRampToValueAtTime(360,now+.24);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.075,now+.025);gain.gain.exponentialRampToValueAtTime(.0001,now+.25);
    osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+.26);
  }
  function playBirdsong(){
    const audio=ensureAudio();if(!audio||!ambienceStarted)return;
    const now=audio.currentTime,base=1650+Math.random()*850;
    for(let i=0;i<2;i++){
      const start=now+i*.12,osc=audio.createOscillator(),gain=audio.createGain();
      osc.type="sine";osc.frequency.setValueAtTime(base,start);osc.frequency.exponentialRampToValueAtTime(base*(1.18+Math.random()*.18),start+.09);
      gain.gain.setValueAtTime(.0001,start);gain.gain.linearRampToValueAtTime(.018,start+.025);gain.gain.exponentialRampToValueAtTime(.0001,start+.14);
      osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+.15);
    }
  }
  function startNatureAmbience(){
    const audio=ensureAudio();if(!audio||ambienceStarted)return;
    ambienceStarted=true;
    // Filtered noise makes a gentle breeze and rustling-leaf bed without external audio files.
    const length=audio.sampleRate*3,buffer=audio.createBuffer(1,length,audio.sampleRate),data=buffer.getChannelData(0);
    let smooth=0;
    for(let i=0;i<length;i++){smooth=smooth*.985+(Math.random()*2-1)*.015;data[i]=smooth*3.2+(Math.random()*2-1)*.12;}
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
    source.buffer=buffer;source.loop=true;filter.type="lowpass";filter.frequency.value=720;filter.Q.value=.45;gain.gain.value=.23;
    source.connect(filter);filter.connect(gain);gain.connect(audio.destination);source.start();
    ambienceNodes=[source,filter,gain];
    ambienceTimer=window.setInterval(()=>{if(soundEnabled&&!document.hidden)playBirdsong();},3900);
    window.setTimeout(()=>{if(soundEnabled&&ambienceStarted)playBirdsong();},1400);
  }
  function stopNatureAmbience(){
    ambienceStarted=false;
    if(ambienceTimer!==null){window.clearInterval(ambienceTimer);ambienceTimer=null;}
    for(const node of ambienceNodes){try{if(typeof node.stop==="function")node.stop();node.disconnect();}catch(e){}}
    ambienceNodes=[];
  }
  function toggleSound(){
    soundEnabled=!soundEnabled;
    try{localStorage.setItem(SOUND_KEY,String(soundEnabled));}catch(e){}
    if(soundEnabled){ensureAudio();if(!welcome.classList.contains("hidden")){}else startNatureAmbience();}
    else stopNatureAmbience();
    syncSoundButton();
  }
  const WORLD_WIDTH = 163840;
  const WORLD_HEIGHT = 81920;
  const TILE_SIZE = 64;
  const SECTOR_TILES = 8;
  const CHUNK_SIZE = TILE_SIZE * SECTOR_TILES;
  const WORLD_TILES_X = WORLD_WIDTH / TILE_SIZE;
  const WORLD_TILES_Y = WORLD_HEIGHT / TILE_SIZE;
  const WORLD_SECTORS_X = WORLD_WIDTH / CHUNK_SIZE;
  const WORLD_SECTORS_Y = WORLD_HEIGHT / CHUNK_SIZE;
  const WORLD_START = {x:81920,y:40960};
  const WORLD_SAVE_KEY = "catico.world.v1";
  const PROFILE_SAVE_KEY = "catico.profiles.v1";
  function readLocalSave(key){
    try{return JSON.parse(localStorage.getItem(key)||"null");}catch(e){return null;}
  }
  const loadedWorldSave = readLocalSave(WORLD_SAVE_KEY);
  const loadedProfiles = readLocalSave(PROFILE_SAVE_KEY);
  // One saved seed drives every decorative detail, so sectors rebuild identically after unloading or reloading.
  const worldSeed = Number.isInteger(loadedWorldSave?.seed) ? (loadedWorldSave.seed >>> 0) : Math.floor(Math.random() * 4294967296);
  const isLegacyAtlasSave = loadedWorldSave?.worldType === "catico-atlas-v1";
  const isExpandedAtlasSave = loadedWorldSave?.worldType === "catico-atlas-v2";
  const isFixedWorldSave = isLegacyAtlasSave || isExpandedAtlasSave || loadedWorldSave?.worldType === "catico-atlas-v3" || loadedWorldSave?.worldType === "catico-atlas-v4";
  if(isLegacyAtlasSave||isExpandedAtlasSave){
    const backupKey=isLegacyAtlasSave?"catico.world.atlas.v1":"catico.world.atlas.v2";
    try{if(!localStorage.getItem(backupKey))localStorage.setItem(backupKey,JSON.stringify(loadedWorldSave));}catch(e){}
  }
  // Preserve the previous endless-world save before the fixed atlas takes over the primary world slot.
  if(loadedWorldSave&&!isFixedWorldSave){
    try{if(!localStorage.getItem("catico.world.legacy.v1"))localStorage.setItem("catico.world.legacy.v1",JSON.stringify(loadedWorldSave));}catch(e){}
  }
  const worldId = "catico-atlas-v4";
  const defeatedEnemyIds = new Set(isFixedWorldSave&&Array.isArray(loadedWorldSave?.defeatedEnemies)?loadedWorldSave.defeatedEnemies:[]);
  const collectedFragmentIds = new Set(isFixedWorldSave&&Array.isArray(loadedWorldSave?.collectedFragments)?loadedWorldSave.collectedFragments:[]);
  const rescuedCats = new Map(isFixedWorldSave&&Array.isArray(loadedWorldSave?.rescuedCats)?loadedWorldSave.rescuedCats.filter(v=>v&&typeof v.id==="string"&&typeof v.catId==="string").map(v=>[v.id,v.catId]):[]);
  let jarFragments = Number.isInteger(isFixedWorldSave?loadedWorldSave?.fragments:null)?Math.max(0,loadedWorldSave.fragments):collectedFragmentIds.size;
  const CAT_TYPES = [
    {id:"ginger-tabby",name:"Ginger Tabby",colour:"#e69a4f"},
    {id:"tuxedo",name:"Tuxedo",colour:"#343b43"},
    {id:"calico",name:"Calico",colour:"#d98c58"},
    {id:"black-cat",name:"Black Cat",colour:"#34313f"},
    {id:"siamese",name:"Siamese",colour:"#c8ad8a"}
  ];
  const CLASS_TYPES = [
    {id:"sword-shield",name:"Sword & Shield",unlockAt:0,range:105,interval:.72,damage:1,abilityRadius:145,abilityDamage:2,cooldown:3.2},
    {id:"ranger",name:"Ranger",unlockAt:3,range:180,interval:.92,damage:1,projectile:"arrow",projectileSpeed:500,abilityRadius:205,abilityDamage:1,cooldown:2.8},
    {id:"mage",name:"Mage",unlockAt:6,range:150,interval:1.05,damage:2,projectile:"orb",projectileSpeed:360,abilityRadius:175,abilityDamage:2,cooldown:3.8}
  ];
  // Exploration fog is disabled for now; the complete atlas is always visible.
  let saveTimer = 0;
  let saveToastShown = false;
  const touchInput = {x:0,y:0,ability:false,pointerId:null};
  const chunks = new Map();
  const obstacles = [];
  const enemies = [];
  const pickups = [];
  const projectiles = [];
  const projectileImpacts = [];
  const combatEffects = [];
  const MAX_PLAYERS = 4;
  const keys = new Set();
  let running = false;
  let godMode = false;
  let speedMode = false;
  let lastTime = 0;
  let fpsFrames = 0;
  let fpsTimer = 0;
  let fps = 0;
  let toastTimer = 0;
  let gamepadSnapshot = [];
  let nextPlayerId = 1;
  let titleControllerIndex = null;
  let titleMenuFocus = 0;
  let settingsMenuFocus = 0;
  let titleSettingsOpen = false;
  let titlePrevConfirm = false;
  let titlePrevUp = false;
  let titlePrevDown = false;
  let titlePrevBack = false;

  const players = [];
  const camera = {x:WORLD_START.x,y:WORLD_START.y,zoom:1};
  const playerColours = ["#f38bb5","#f4c96b","#8fd7d0","#b69ae8"];
  const groundTextureAtlas = new Image();
  groundTextureAtlas.onload=()=>{for(const chunk of chunks.values())for(const tile of chunk.terrain)tile.texture=makePixelTerrainTexture(tile.type,tile.tileX,tile.tileY);};
  groundTextureAtlas.src="assets/catico-ground-texture-atlas.png?v=0.32.0";
  const natureAtlasSprite = new Image();
  natureAtlasSprite.src = "assets/catico-nature-atlas-clean.png?v=0.31.0";
  const catSoldierSprite = new Image();
  catSoldierSprite.src = "assets/cat-soldier.svg?v=0.23.0";

  function makeEnemy(x,y,kind="possessed-rabbit"){const spec=kind==="possessed-fox"?{hp:2,speed:82,r:15}:kind==="possessed-boar"?{hp:6,speed:39,r:22}:{hp:3,speed:56,r:18};return {x:wrapX(x),y,kind,r:spec.r,hp:spec.hp,maxHp:spec.hp,speed:spec.speed,attackTimer:0,flash:0,wanderX:1,wanderY:0,wanderTimer:2,aiState:"wandering",idleTimer:0};}
  function wrapX(x){return ((x%WORLD_WIDTH)+WORLD_WIDTH)%WORLD_WIDTH;}
  function shortestWorldDx(x,from){let dx=wrapX(x)-wrapX(from);if(dx>WORLD_WIDTH/2)dx-=WORLD_WIDTH;if(dx<-WORLD_WIDTH/2)dx+=WORLD_WIDTH;return dx;}
  function nearestWorldX(x,reference){return reference+shortestWorldDx(x,reference);}
  function pointInPolygon(x,y,polygon){
    let inside=false;
    for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
      const a=polygon[i],b=polygon[j];
      if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))inside=!inside;
    }
    return inside;
  }
  function distanceToSegment(px,py,a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy;
    const t=length?clamp(((px-a[0])*dx+(py-a[1])*dy)/length,0,1):0;
    return Math.hypot(px-(a[0]+t*dx),py-(a[1]+t*dy));
  }
  function worldTerrainAt(tileX,tileY){
    if(tileY<0||tileY>=WORLD_TILES_Y)return "ocean";
    const x=((tileX%WORLD_TILES_X)+WORLD_TILES_X)%WORLD_TILES_X;
    const nx=(x+.5)/WORLD_TILES_X,ny=(tileY+.5)/WORLD_TILES_Y;
    const land=window.CATICO_WORLD.land.some(poly=>pointInPolygon(nx,ny,poly));
    if(!land)return "ocean";
    // Shoreline tiles are deliberately split into broad sandy beaches, steep cliff edges
    // and exposed rock. The seeded distribution targets roughly half beach coastline.
    let shoreline=false;
    for(let oy=-1;oy<=1&&!shoreline;oy++)for(let ox=-1;ox<=1;ox++){
      if(!ox&&!oy)continue;
      const sx=((x+ox+WORLD_TILES_X)%WORLD_TILES_X+.5)/WORLD_TILES_X;
      const sy=(tileY+oy+.5)/WORLD_TILES_Y;
      if(tileY+oy<0||tileY+oy>=WORLD_TILES_Y||!window.CATICO_WORLD.land.some(poly=>pointInPolygon(sx,sy,poly))){shoreline=true;break;}
    }
    if(shoreline){const shore=regionNoise(tileX,tileY,0x5a0e,12);return shore<.5?"beach":shore<.8?"cliff":"rocky-shore";}
    if(window.CATICO_WORLD.mountains.some(poly=>pointInPolygon(nx,ny,poly)))return "mountain";
    if(window.CATICO_WORLD.deserts.some(poly=>pointInPolygon(nx,ny,poly)))return "desert";
    if(window.CATICO_WORLD.rivers.some(path=>path.some((p,i)=>i>0&&distanceToSegment(nx,ny,path[i-1],p)<.006)))return "river";
    if(ny<.105||ny>.895)return "ice";
    if(ny<.22||ny>.78)return "tundra";
    if(window.CATICO_WORLD.forests.some(poly=>pointInPolygon(nx,ny,poly)))return "forest";
    if(ny>.39&&ny<.61)return "grass";
    return "meadow";
  }
  function worldLocationAt(worldX,worldY){
    const nx=wrapX(worldX)/WORLD_WIDTH,ny=clamp(worldY,0,WORLD_HEIGHT-1)/WORLD_HEIGHT;
    const islands=window.CATICO_WORLD.islands||[];
    const island=islands.find(entry=>(entry.landIndices||[]).some(index=>{
      const polygon=window.CATICO_WORLD.land[index];
      return polygon&&pointInPolygon(nx,ny,polygon);
    }));
    if(!island)return null;
    const zone=(window.CATICO_WORLD.zones||[]).find(entry=>entry.islandId===island.id&&pointInPolygon(nx,ny,entry.polygon))||null;
    return {island,zone};
  }
  let lastWorldLocationKey=null;
  function updatePartyLocation(){
    const active=activePlayers();if(!active.length)return;
    const anchor=active[0].x;
    const worldX=wrapX(anchor+active.reduce((sum,p)=>sum+shortestWorldDx(p.x,anchor),0)/active.length);
    const worldY=active.reduce((sum,p)=>sum+p.y,0)/active.length;
    const location=worldLocationAt(worldX,worldY);
    const key=location?(location.zone?.id||location.island.id):"open-water";
    if(key===lastWorldLocationKey)return;
    lastWorldLocationKey=key;
    if(location)showToast((location.zone?.name||location.island.name)+" · "+location.island.name);
  }
  function seededValue(tileX,tileY,salt=0){
    let value=(worldSeed^Math.imul(tileX+1,0x9e3779b1)^Math.imul(tileY+1,0x85ebca6b)^salt)>>>0;
    value^=value>>>16;value=Math.imul(value,0x7feb352d);value^=value>>>15;value=Math.imul(value,0x846ca68b);value^=value>>>16;
    return (value>>>0)/4294967296;
  }
  function smoothstep(value){return value*value*(3-2*value);}
  function regionNoise(tileX,tileY,salt,cellSize){
    const wrappedX=((tileX%WORLD_TILES_X)+WORLD_TILES_X)%WORLD_TILES_X;
    const gx=Math.floor(wrappedX/cellSize),gy=Math.floor(tileY/cellSize);
    const tx=smoothstep((wrappedX%cellSize)/cellSize),ty=smoothstep((tileY%cellSize)/cellSize);
    const cellsWide=WORLD_TILES_X/cellSize;
    const a=seededValue(gx,gy,salt),b=seededValue((gx+1)%cellsWide,gy,salt);
    const c=seededValue(gx,(gy+1)%Math.ceil(WORLD_TILES_Y/cellSize),salt);
    const d=seededValue((gx+1)%cellsWide,(gy+1)%Math.ceil(WORLD_TILES_Y/cellSize),salt);
    const top=a+(b-a)*tx,bottom=c+(d-c)*tx;
    return top+(bottom-top)*ty;
  }
  const REGION_TINTS=["#e0c28a","#9dbb83","#83adb0","#c18f72"];
  function blendHex(a,b,amount){
    const ca=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16));
    const cb=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16));
    return "#"+ca.map((v,i)=>Math.round(v+(cb[i]-v)*amount).toString(16).padStart(2,"0")).join("");
  }
  function makeRegionProfile(tileX,tileY){
    const climate=regionNoise(tileX,tileY,0x51f15e,40);
    const detail=regionNoise(tileX,tileY,0x2c9277,16);
    const palettePosition=climate*(REGION_TINTS.length-1),paletteIndex=Math.min(REGION_TINTS.length-2,Math.floor(palettePosition));
    return {
      tint:blendHex(REGION_TINTS[paletteIndex],REGION_TINTS[paletteIndex+1],palettePosition-paletteIndex),
      vegetation:.62+detail*.82,
      woodland:regionNoise(tileX,tileY,0x7a41b3,28)
    };
  }
  function makeTileAssets(type,tileX,tileY,region,path){
    const assets=[];
    const roll=seededValue(tileX,tileY,71),variant=Math.floor(seededValue(tileX,tileY,72)*6);
    const x=9+seededValue(tileX,tileY,73)*46,y=10+seededValue(tileX,tileY,74)*43;
    if(!path&&(type==="forest"?roll<(.18*region.vegetation+.08*region.woodland):type==="meadow"?roll<.035*region.vegetation:type==="grass"?roll<.018*region.vegetation:false)){
      assets.push({type:"tree",x,y,size:.78+seededValue(tileX,tileY,75)*.55,variant});
    }
    const bushRoll=seededValue(tileX,tileY,76);
    if(!path&&(type==="forest"?bushRoll<.25:type==="meadow"?bushRoll<.105:type==="grass"?bushRoll<.055:false)){
      assets.push({type:"bush",x:8+seededValue(tileX,tileY,77)*48,y:10+seededValue(tileX,tileY,78)*42,size:.75+seededValue(tileX,tileY,79)*.5,variant});
    }
    const rockRoll=seededValue(tileX,tileY,80);
    if(!path&&(type==="desert"?rockRoll<.12:type==="mountain"||type==="tundra"?rockRoll<.16:rockRoll<.025)){
      assets.push({type:"rock",x,y,size:.65+seededValue(tileX,tileY,81)*.8,variant});
    }
    if(type==="river"&&seededValue(tileX,tileY,82)<.24){
      assets.push({type:"reeds",x:seededValue(tileX,tileY,83)<.5?5:48,y:8+seededValue(tileX,tileY,84)*44,size:.8+seededValue(tileX,tileY,85)*.5,variant});
    }
    return assets;
  }
  function ensureChunk(cx,cy){
    if(cy<0||cy>=WORLD_SECTORS_Y)return;
    const canonicalX=((cx%WORLD_SECTORS_X)+WORLD_SECTORS_X)%WORLD_SECTORS_X;
    const key=canonicalX+","+cy;if(chunks.has(key))return;
    const left=canonicalX*CHUNK_SIZE,top=cy*CHUNK_SIZE;
    const chunk={terrain:[],obstacles:[],enemies:[],pickups:[]};
    for(let ty=0;ty<SECTOR_TILES;ty++)for(let tx=0;tx<SECTOR_TILES;tx++){
      const tileX=canonicalX*SECTOR_TILES+tx,tileY=cy*SECTOR_TILES+ty;
      const type=worldTerrainAt(tileX,tileY),x=left+tx*TILE_SIZE,y=top+ty*TILE_SIZE;
      const region=makeRegionProfile(tileX,tileY);
      const assets=makeTileAssets(type,tileX,tileY,region,false);
      chunk.terrain.push({tileX,tileY,x,y,type,region,texture:makePixelTerrainTexture(type,tileX,tileY),assets});
      // Tree trunks are solid; keep the canopy pass visual-only so cats can walk around the tree.
      for(const asset of assets){if(asset.type==="tree"){const scale=asset.size;chunk.obstacles.push({x:x+asset.x-4*scale,y:y+asset.y-2*scale,w:14*scale,h:43*scale,terrain:"tree-trunk"});}}
      if(type==="mountain")chunk.obstacles.push({x:x+7,y:y+7,w:TILE_SIZE-14,h:TILE_SIZE-14,terrain:"mountain"});
      else if(type==="ocean"||type==="river")chunk.obstacles.push({x,y,w:TILE_SIZE,h:TILE_SIZE,terrain:"water"});
    }
    for(const feature of window.CATICO_WORLD.features){
      if(Math.floor(feature.x/CHUNK_SIZE)!==canonicalX||Math.floor(feature.y/CHUNK_SIZE)!==cy)continue;
      if(feature.type==="enemy"){
        if(!defeatedEnemyIds.has(feature.id)){const enemy=makeEnemy(feature.x,feature.y,feature.kind);enemy.spawnId=feature.id;chunk.enemies.push(enemy);}
      }else if(feature.type==="fragment"&&!collectedFragmentIds.has(feature.id)){
        chunk.pickups.push({id:feature.id,type:"fragment",x:feature.x,y:feature.y});
      }else if(feature.type==="rescue"&&!rescuedCats.has(feature.id)){
        chunk.pickups.push({id:feature.id,type:"rescue",catId:feature.catId,x:feature.x,y:feature.y});
      }
    }
    // Repeatable wild encounters keep newly explored land populated.
    const wildCount=1+(seededValue(canonicalX,cy,0x41e7)>0.72?1:0);
    for(let slot=0;slot<wildCount;slot++){
      const id="wild:"+canonicalX+":"+cy+":"+slot;
      if(defeatedEnemyIds.has(id))continue;
      let spawn=null;
      for(let attempt=0;attempt<24&&!spawn;attempt++){
        const tileX=canonicalX*SECTOR_TILES+Math.floor(seededValue(canonicalX,cy,0x51a0+slot*31+attempt)*SECTOR_TILES);
        const tileY=cy*SECTOR_TILES+Math.floor(seededValue(canonicalX,cy,0x51b0+slot*31+attempt)*SECTOR_TILES);
        const terrain=worldTerrainAt(tileX,tileY);
        if(terrain==="ocean"||terrain==="river"||terrain==="mountain"||terrain==="ice")continue;
        const ex=(tileX+.5)*TILE_SIZE+(seededValue(tileX,tileY,0x51c0+slot)-.5)*34;
        const ey=(tileY+.5)*TILE_SIZE+(seededValue(tileX,tileY,0x51d0+slot)-.5)*34;
        const roll=seededValue(tileX,tileY,0x51e0+slot);
        const kind=roll>.78?"possessed-boar":roll>.43?"possessed-fox":"possessed-rabbit";
        spawn={x:ex,y:ey,kind};
      }
      if(spawn){const enemy=makeEnemy(spawn.x,spawn.y,spawn.kind);enemy.spawnId=id;chunk.enemies.push(enemy);}
    }
    chunks.set(key,chunk);
  }
  function ensureChunksAround(x,y,radius){
    const minX=Math.floor((x-radius)/CHUNK_SIZE),maxX=Math.floor((x+radius)/CHUNK_SIZE);
    const minY=Math.max(0,Math.floor((y-radius)/CHUNK_SIZE)),maxY=Math.min(WORLD_SECTORS_Y-1,Math.floor((y+radius)/CHUNK_SIZE));
    for(let cy=minY;cy<=maxY;cy++)for(let cx=minX;cx<=maxX;cx++)ensureChunk(cx,cy);
  }
  function refreshActiveChunks(x,y,radius){
    obstacles.length=0;enemies.length=0;pickups.length=0;
    const keep=new Set();
    const minX=Math.floor((x-radius)/CHUNK_SIZE),maxX=Math.floor((x+radius)/CHUNK_SIZE);
    const minY=Math.max(0,Math.floor((y-radius)/CHUNK_SIZE)),maxY=Math.min(WORLD_SECTORS_Y-1,Math.floor((y+radius)/CHUNK_SIZE));
    for(let cy=minY;cy<=maxY;cy++)for(let cx=minX;cx<=maxX;cx++){
      const canonicalX=((cx%WORLD_SECTORS_X)+WORLD_SECTORS_X)%WORLD_SECTORS_X,key=canonicalX+","+cy;
      const chunk=chunks.get(key);if(!chunk)continue;
      keep.add(key);
      const offset=(cx-canonicalX)*CHUNK_SIZE;
      for(const o of chunk.obstacles)obstacles.push({...o,x:o.x+offset});
      enemies.push(...chunk.enemies);pickups.push(...chunk.pickups);
    }
    for(const key of chunks.keys())if(!keep.has(key))chunks.delete(key);
  }
  function getCatType(id){return CAT_TYPES.find(c=>c.id===id)||CAT_TYPES[0];}
  function getClassType(id){return CLASS_TYPES.find(c=>c.id===id)||CLASS_TYPES[0];}
  function cycleChoice(list,current){const index=list.findIndex(v=>v.id===current);return list[(index+1)%list.length];}
  function unlockClassesForPlayer(player,notify=false){
    const unlocked=[];
    for(const type of CLASS_TYPES){
      if(jarFragments>=type.unlockAt&&!player.unlockedClasses.includes(type.id)){
        player.unlockedClasses.push(type.id);unlocked.push(type);
      }
    }
    if(!player.unlockedClasses.includes("sword-shield"))player.unlockedClasses.unshift("sword-shield");
    if(!player.unlockedCats.includes("ginger-tabby"))player.unlockedCats.unshift("ginger-tabby");
    if(!player.unlockedCats.includes(player.selectedCatId))player.selectedCatId="ginger-tabby";
    if(!player.unlockedClasses.includes(player.selectedClassId))player.selectedClassId="sword-shield";
    if(notify)unlocked.forEach(type=>showToast("Class unlocked: "+type.name+"!"));
    return unlocked;
  }
  function cycleCat(player){
    const choices=CAT_TYPES.filter(c=>player.unlockedCats.includes(c.id));
    const next=cycleChoice(choices,player.selectedCatId);
    player.selectedCatId=next.id;player.characterSelected=true;renderPlayerMenus();
    showToast(player.label+" chose "+next.name);
  }
  function cycleClass(player){
    const choices=CLASS_TYPES.filter(c=>player.unlockedClasses.includes(c.id));
    const next=cycleChoice(choices,player.selectedClassId);
    player.selectedClassId=next.id;player.characterSelected=true;renderPlayerMenus();
    showToast(player.label+" chose "+next.name);
  }
  function makePlayer(source, gamepadIndex=null, joined=false){
    const index=[0,1,2,3].find(slot=>!players.some(p=>p.slot===slot));
    if(index===undefined)return null;
    const savedProfile=loadedProfiles?.players?.[index]||null;
    const savedX=isFixedWorldSave&&Number.isFinite(savedProfile?.x)?wrapX(savedProfile.x*(isLegacyAtlasSave?20:isExpandedAtlasSave?10:1)):WORLD_START.x;
    const savedY=isFixedWorldSave&&Number.isFinite(savedProfile?.y)?clamp(savedProfile.y*(isLegacyAtlasSave?20:isExpandedAtlasSave?10:1),24,WORLD_HEIGHT-24):WORLD_START.y;
    const savedTerrain=worldTerrainAt(Math.floor(savedX/TILE_SIZE),Math.floor(savedY/TILE_SIZE));
    const hasSavedPosition=isFixedWorldSave&&Number.isFinite(savedProfile?.x)&&Number.isFinite(savedProfile?.y)&&!["ocean","river","mountain"].includes(savedTerrain);
    const p={id:nextPlayerId++,slot:index,label:"Player "+(index+1),x:hasSavedPosition?savedX:WORLD_START.x,y:hasSavedPosition?savedY:WORLD_START.y,
      vx:0,vy:0,faceX:1,faceY:0,r:15,speed:230,hp:Number.isFinite(savedProfile?.hp)?Math.max(1,Math.min(9,savedProfile.hp)):9,maxHp:9,attackTimer:.2,abilityTimer:0,
      abilityFlash:0,lastAbilityRadius:145,hitTimer:0,source,gamepadIndex,colour:playerColours[index%playerColours.length],
      joined,menuOpen:!joined,menuFocus:savedProfile?.characterSelected?2:0,characterSelected:!!savedProfile?.characterSelected,menuIdleTimer:0,menuFaded:false,
      jumpTimer:0,focusCooldown:0,specialCooldown:0,targetEnemy:null,targetLockTimer:0,
      actionPrev:{jump:false,focus:false,mob:false,special:false},
      unlockedCats:Array.isArray(savedProfile?.unlockedCats)?savedProfile.unlockedCats.filter(id=>CAT_TYPES.some(c=>c.id===id)):["ginger-tabby"],
      unlockedClasses:Array.isArray(savedProfile?.unlockedClasses)?savedProfile.unlockedClasses.filter(id=>CLASS_TYPES.some(c=>c.id===id)):["sword-shield"],
      selectedCatId:savedProfile?.selectedCatId||"ginger-tabby",selectedClassId:savedProfile?.selectedClassId||"sword-shield",
      hasSavedPosition,difficulty:savedProfile?.difficulty||"normal",
      dropTimer:0,dropFrom:null,
      menuPrevConfirm:false,menuPrevPause:false,menuPrevUp:false,menuPrevDown:false,menuPrevGod:false,menuPrevSpeed:false,combatMode:savedProfile?.combatMode||null,menuOpening:false,menuGrabTimer:0};
    players.push(p);
    unlockClassesForPlayer(p,false);
    updateJoinHint();
    if(joined)showToast(p.label+" joined"+(gamepadIndex===null?" with keyboard":" on controller "+gamepadIndex));
    return p;
  }
  function findPlayer(source){return players.find(p=>p.source===source)||null;}
  function updateJoinHint(){
    const inGame=welcome.classList.contains("hidden");
    for(const hint of joinHintEls){
      const slot=Number(hint.dataset.slot);
      hint.classList.toggle("visible",inGame&&!players.some(player=>player.slot===slot));
    }
  }
  function updateMenu(){
    continueButton.hidden=!hasUsableSave;
    startButton.textContent="New Game";
    titleExitButton.textContent="Exit Game";
    updateTitleFocus();
  }
  function titleFocusButtons(){return Array.from(titleMainOptions.querySelectorAll("button")).filter(button=>!button.hidden);}
  function updateTitleFocus(){
    const buttons=titleFocusButtons();
    if(titleMenuFocus>=buttons.length)titleMenuFocus=Math.max(0,buttons.length-1);
    buttons.forEach((button,index)=>button.classList.toggle("menu-focused",index===titleMenuFocus));
  }
  function moveTitleFocus(direction){
    const count=titleFocusButtons().length;
    titleMenuFocus=(titleMenuFocus+direction+count)%count;
    playMenuClick();updateTitleFocus();
  }
  function activateTitleOption(source="keyboard1",gamepadIndex=null){
    const button=titleFocusButtons()[titleMenuFocus];
    playMenuClick();
    if(button===continueButton)continueAdventure(source,gamepadIndex);
    else if(button===startButton)newGame(source,gamepadIndex);
    else if(button===titleExitButton)attemptExitGame();
  }
  function newGame(source="keyboard1",gamepadIndex=null){
    try{
      for(const key of Object.keys(localStorage))if(key.startsWith("catico.world.")||key.startsWith("catico.profiles."))localStorage.removeItem(key);
      sessionStorage.setItem("catico.startFresh",JSON.stringify({source,gamepadIndex}));
    }catch(e){showToast("Could not clear the local save in this browser.");return;}
    location.reload();
  }
  function continueAdventure(source="keyboard1",gamepadIndex=null){
    if(!hasUsableSave)return;
    const player=makePlayer(source,gamepadIndex,true);
    if(!player)return;
    player.joined=true;player.menuOpen=false;player.characterSelected=true;
    if(gamepadIndex!==null){
      const gp=Array.from(navigator.getGamepads?navigator.getGamepads():[]).find(pad=>pad&&pad.index===gamepadIndex);
      player.menuPrevConfirm=!!gp?.buttons[0]?.pressed;
      player.menuPrevPause=!!gp?.buttons[9]?.pressed;
      player.menuPrevGod=!!gp?.buttons[5]?.pressed;
      player.menuPrevSpeed=!!gp?.buttons[7]?.pressed;
    }
    camera.x=player.x;camera.y=player.y;
    welcome.classList.add("hidden");document.getElementById("game-shell").classList.remove("title-screen");godModeButton.hidden=false;startNatureAmbience();
    ensureChunksAround(player.x,player.y,CHUNK_SIZE*2);refreshActiveChunks(player.x,player.y,CHUNK_SIZE*2);
    updateJoinHint();renderPlayerMenus();start();showToast("Welcome back!");
  }
  const hasUsableSave=!!(loadedProfiles?.players&&Object.values(loadedProfiles.players).some(profile=>profile&&profile.characterSelected&&Number.isFinite(profile.x)&&Number.isFinite(profile.y)));
  function startAdventure(source="keyboard1",gamepadIndex=null){
    if(!welcome.classList.contains("hidden")) {
      const player=makePlayer(source,gamepadIndex,false);
      if(!player)return;
      if(gamepadIndex!==null){
        const gp=Array.from(navigator.getGamepads?navigator.getGamepads():[]).find(pad=>pad&&pad.index===gamepadIndex);
        player.menuPrevConfirm=!!gp?.buttons[0]?.pressed;
        player.menuPrevPause=!!gp?.buttons[9]?.pressed;
        player.menuPrevGod=!!gp?.buttons[5]?.pressed;
        player.menuPrevSpeed=!!gp?.buttons[7]?.pressed;
        player.menuPrevUp=!!gp?.buttons[12]?.pressed||(gp?.axes[1]||0)<-.55;
        player.menuPrevDown=!!gp?.buttons[13]?.pressed||(gp?.axes[1]||0)>.55;
      }
      welcome.classList.add("hidden");document.getElementById("game-shell").classList.remove("title-screen");
      godModeButton.hidden=false;startNatureAmbience();
      updateJoinHint();
      renderPlayerMenus();
      showToast(player.label+" joined — choose your cat");
    }
  }
  function handleTitleGamepad(pads){
    if(titleControllerIndex===null){
      const joiningPad=pads.find(gp=>gp&&gp.buttons.some(button=>button&&button.pressed));
      if(!joiningPad)return;
      titleControllerIndex=joiningPad.index;
      titlePrevConfirm=!!joiningPad.buttons[0]?.pressed;
      titlePrevUp=!!joiningPad.buttons[12]?.pressed||(joiningPad.axes[1]||0)<-.55;
      titlePrevDown=!!joiningPad.buttons[13]?.pressed||(joiningPad.axes[1]||0)>.55;
      titlePrevBack=!!joiningPad.buttons[1]?.pressed;
      showToast("Controller ready — choose an option");
      return;
    }
    const gp=pads.find(pad=>pad&&pad.index===titleControllerIndex);
    if(!gp){titleControllerIndex=null;titlePrevConfirm=titlePrevUp=titlePrevDown=titlePrevBack=false;return;}
    const confirm=!!gp.buttons[0]?.pressed;
    const back=!!gp.buttons[1]?.pressed;
    const up=!!gp.buttons[12]?.pressed||(gp.axes[1]||0)<-.55;
    const down=!!gp.buttons[13]?.pressed||(gp.axes[1]||0)>.55;
    if(up&&!titlePrevUp)moveTitleFocus(-1);
    if(down&&!titlePrevDown)moveTitleFocus(1);
    if(confirm&&!titlePrevConfirm)activateTitleOption("gamepad",titleControllerIndex);
    if(back&&!titlePrevBack&&titleSettingsOpen)closeTitleSettings();
    titlePrevConfirm=confirm;titlePrevUp=up;titlePrevDown=down;titlePrevBack=back;
  }
  function createPlayerMenu(player){
    const panel=document.createElement("section");
    panel.className="player-menu corner-"+player.slot;
    panel.addEventListener("pointerdown",()=>resetPlayerMenuIdle(player));
    panel.dataset.playerId=String(player.id);
    const title=document.createElement("h2");title.textContent=player.label+" · Choose your cat";
    const desc=document.createElement("p");desc.textContent="Your own menu. The adventure carries on for everyone else.";
    const hearts=document.createElement("div");hearts.className="menu-hearts";
    const cat=document.createElement("button");cat.type="button";cat.className="menu-cat";
    cat.addEventListener("click",()=>cycleCat(player));
    const classButton=document.createElement("button");classButton.type="button";classButton.className="menu-class";
    classButton.addEventListener("click",()=>cycleClass(player));
    const drop=document.createElement("button");drop.type="button";drop.className="menu-drop";
    drop.textContent="Drop into the world";
    drop.addEventListener("click",()=>closePlayerMenu(player));
    let exit=null;
    if(player.slot===0){exit=document.createElement("button");exit.type="button";exit.className="menu-exit";exit.textContent="Exit game";exit.addEventListener("click",attemptExitGame);}
    panel.append(title,desc,hearts,cat,classButton,drop);
    if(exit)panel.append(exit);
    panel._title=title;panel._catButton=cat;panel._classButton=classButton;panel._dropButton=drop;panel._exitButton=exit;panel._hearts=hearts;
    playerMenusEl.appendChild(panel);
    return panel;
  }
  function renderPlayerMenus(){
    for(const node of Array.from(playerMenusEl.children)){
      const id=Number(node.dataset.playerId);
      if(!players.some(p=>p.id===id&&p.menuOpen))node.remove();
    }
    for(const p of players){
      if(!p.menuOpen)continue;
      let panel=Array.from(playerMenusEl.children).find(n=>Number(n.dataset.playerId)===p.id);
      if(!panel)panel=createPlayerMenu(p);
      panel.className="player-menu corner-"+p.slot+(p.menuFaded?" idle-faded":"");
      panel._title.textContent=p.label+" · Your adventurer";
      panel._hearts.textContent="Hearts: "+ "♥ ".repeat(p.hp)+"♡ ".repeat(Math.max(0,p.maxHp-p.hp));
      const cat=getCatType(p.selectedCatId),klass=getClassType(p.selectedClassId);
      panel._catButton.textContent="Cat: "+cat.name+" · "+p.unlockedCats.length+"/"+CAT_TYPES.length+" rescued";
      panel._classButton.textContent="Class: "+klass.name+" · "+p.unlockedClasses.length+" unlocked";
      panel._catButton.classList.toggle("selected",p.characterSelected);
      panel._catButton.setAttribute("aria-pressed",String(p.characterSelected));
      panel._classButton.classList.toggle("selected",p.characterSelected);
      panel._classButton.setAttribute("aria-pressed",String(p.characterSelected));
      panel._dropButton.disabled=!p.characterSelected;
      panel._dropButton.style.opacity=p.characterSelected?"1":".48";
      panel._catButton.classList.toggle("menu-focused",p.menuFocus===0);
      panel._classButton.classList.toggle("menu-focused",p.menuFocus===1);
      panel._dropButton.classList.toggle("menu-focused",p.menuFocus===2);
      if(panel._exitButton)panel._exitButton.classList.toggle("menu-focused",p.menuFocus===3);
      panel._dropButton.textContent=p.characterSelected?"Drop into the world":"Choose a cat or class first";
    }
  }
  function resetPlayerMenuIdle(player){
    if(!player)return;
    player.menuIdleTimer=0;
    if(player.menuFaded){player.menuFaded=false;const panel=Array.from(playerMenusEl.children).find(n=>Number(n.dataset.playerId)===player.id);if(panel)panel.classList.remove("idle-faded");}
  }
  function updatePlayerMenuIdle(dt){
    for(const player of players){
      if(!player.menuOpen||player.menuFaded)continue;
      player.menuIdleTimer+=dt;
      if(player.menuIdleTimer>=10){
        player.menuFaded=true;
        const panel=Array.from(playerMenusEl.children).find(n=>Number(n.dataset.playerId)===player.id);
        if(panel)panel.classList.add("idle-faded");
      }
    }
  }
  function wakeFadedMenu(player){
    if(!player?.menuOpen||!player.menuFaded)return false;
    resetPlayerMenuIdle(player);
    return true;
  }
  function openPlayerMenu(player){
    if(!player||player.menuOpening)return;
    player.menuFocus=player.characterSelected?2:0;player.menuIdleTimer=0;player.menuFaded=false;
    if(player.joined&&player.characterSelected){
      player.menuOpening=true;player.menuGrabTimer=.55;
      showToast(player.label+" is heading to their menu");
      return;
    }
    player.joined=false;player.menuOpen=true;
    renderPlayerMenus();
    showToast(player.label+" opened their menu");
  }
  function closePlayerMenu(player){
    if(!player||!player.menuOpen||!player.characterSelected)return;
    const others=activePlayers().filter(p=>p!==player);
    unlockClassesForPlayer(player,false);
    const anchorX=others.length?wrapX(player.x+others.reduce((sum,p)=>sum+shortestWorldDx(p.x,player.x),0)/others.length):player.x;
    const anchorY=others.length?others.reduce((sum,p)=>sum+p.y,0)/others.length:player.y;
    const spawn=findSafeSpawn(player,anchorX,anchorY,others);
    player.x=spawn.x;player.y=spawn.y;player.vx=0;player.vy=0;
    player.menuOpen=false;player.joined=true;player.hasSavedPosition=false;
    if(!others.length){camera.x=player.x;camera.y=player.y;camera.zoom=1;}
    player.menuIdleTimer=0;player.menuFaded=false;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    player.dropFrom={x:player.slot===1||player.slot===3?w-28:28,y:player.slot>=2?h-90:88};
    player.dropTimer=.7;
    renderPlayerMenus();
    saveGame();showToast(player.label+" dropped into the adventure!");
  }
  function togglePlayerMenu(player){
    if(!player||player.menuOpening)return;
    if(player.menuOpen){if(wakeFadedMenu(player))return;if(player.characterSelected)closePlayerMenu(player);}
    else openPlayerMenu(player);
  }
  function menuOptionCount(player){return player?.slot===0?4:3;}
  function moveMenuFocus(player,direction){
    if(!player||!player.menuOpen)return;
    const count=menuOptionCount(player);
    player.menuFocus=(player.menuFocus+direction+count)%count;
    playMenuClick();renderPlayerMenus();
  }
  function activateMenuFocus(player){
    if(!player||!player.menuOpen)return;
    playMenuClick();
    if(player.menuFocus===0)cycleCat(player);
    else if(player.menuFocus===1)cycleClass(player);
    else if(player.menuFocus===2)closePlayerMenu(player);
    else if(player.menuFocus===3&&player.slot===0)attemptExitGame();
  }
  function attemptExitGame(){
    saveGame();
    try{window.close();}catch(e){}
    if(!window.closed)showToast("Your browser may block webpages from closing their own tab. Use the browser close button to exit Catico.");
  }
  function joinKeyboardPlayer(source){
    let player=findPlayer(source);
    if(player){if(!player.joined)openPlayerMenu(player);else showToast(player.label+" is already in the adventure");return player;}
    if(players.length>=MAX_PLAYERS){showToast("The party is full");return null;}
    player=makePlayer(source,null,false);
    if(!player)return null;
    welcome.classList.add("hidden");
    renderPlayerMenus();
    start();
    showToast(player.label+" joined on keyboard — choose your cat");
    return player;
  }
  function joinNextKeyboardPlayer(){
    const source=["keyboard1","keyboard2","keyboard3","keyboard4"].find(layout=>!players.some(p=>p.source===layout));
    if(!source){showToast("All four keyboard layouts are in use");return null;}
    return joinKeyboardPlayer(source);
  }
  function saveGame(){
    try{
      const world={version:9,worldType:"catico-atlas-v4",worldId,seed:worldSeed,width:WORLD_WIDTH,height:WORLD_HEIGHT,wrapsEastWest:true,defeatedEnemies:Array.from(defeatedEnemyIds),collectedFragments:Array.from(collectedFragmentIds),rescuedCats:Array.from(rescuedCats,([id,catId])=>({id,catId})),fragments:jarFragments,savedAt:Date.now()};
      const profilePlayers={...(loadedProfiles?.players||{})};
      for(const p of players){
        profilePlayers[p.slot]={x:p.x,y:p.y,hp:p.hp,maxHp:p.maxHp,characterSelected:p.characterSelected,
          unlockedCats:p.unlockedCats,unlockedClasses:p.unlockedClasses,selectedCatId:p.selectedCatId,selectedClassId:p.selectedClassId,
          combatMode:p.combatMode,difficulty:p.difficulty||"normal"};
      }
      localStorage.setItem(WORLD_SAVE_KEY,JSON.stringify(world));
      localStorage.setItem(PROFILE_SAVE_KEY,JSON.stringify({version:1,players:profilePlayers,savedAt:Date.now()}));
      if(saveStatus)saveStatus.textContent="Saved";
      return true;
    }catch(e){
      if(saveStatus)saveStatus.textContent="Save unavailable";
      if(!saveToastShown){showToast("Local saving is unavailable in this browser.");saveToastShown=true;}
      return false;
    }
  }
  function collectPickups(){
    for(let i=pickups.length-1;i>=0;i--){
      const item=pickups[i],collector=activePlayers().find(p=>Math.hypot(shortestWorldDx(p.x,item.x),p.y-item.y)<34);
      if(!collector)continue;
      if(item.type==="fragment"){
        if(collectedFragmentIds.has(item.id))continue;
        collectedFragmentIds.add(item.id);jarFragments++;
        activePlayers().forEach(p=>unlockClassesForPlayer(p,true));
        showToast("Jar fragment recovered! "+jarFragments+" found.");
      }else if(item.type==="rescue"){
        if(rescuedCats.has(item.id))continue;
        rescuedCats.set(item.id,item.catId);
        const cat=getCatType(item.catId);
        activePlayers().forEach(p=>{
          if(!p.unlockedCats.includes(item.catId)){p.unlockedCats.push(item.catId);showToast(p.label+" unlocked "+cat.name+"!");}
        });
        showToast("Rescued "+cat.name+"! Your cat roster has grown.");
      }
      for(const chunk of chunks.values())chunk.pickups=chunk.pickups.filter(p=>p.id!==item.id);
      pickups.splice(i,1);saveGame();
    }
  }
  function damageEnemy(enemy,amount){
    if(!enemy||enemy.hp<=0)return;
    enemy.hp=Math.max(0,enemy.hp-amount);enemy.flash=.2;
    if(enemy.hp<=0&&enemy.spawnId){defeatedEnemyIds.add(enemy.spawnId);saveGame();}
  }
  function launchProjectile(player,target,combat,damageOverride=null){
    projectiles.push({x:wrapX(player.x+player.faceX*12),y:player.y+player.faceY*12-5,target,targetX:target.x,targetY:target.y,
      speed:combat.projectileSpeed||400,damage:(damageOverride??combat.damage)*(1+.1*player.bondBonus),kind:combat.projectile,life:2.5});
  }
  function updateProjectiles(dt){
    for(let i=projectiles.length-1;i>=0;i--){
      const shot=projectiles[i],target=shot.target;
      if(target&&target.hp>0){shot.targetX=target.x;shot.targetY=target.y;}
      const dx=shortestWorldDx(shot.targetX,shot.x),dy=shot.targetY-shot.y,d=Math.hypot(dx,dy),step=shot.speed*dt;
      if(d<=step+(target?.r||8)){
        shot.x=wrapX(shot.targetX);shot.y=shot.targetY;
        if(target&&target.hp>0){damageEnemy(target,shot.damage);projectileImpacts.push({x:shot.x,y:shot.y,kind:shot.kind,life:.24});}
        projectiles.splice(i,1);
      }else if(d>0){shot.x=wrapX(shot.x+dx/d*step);shot.y+=dy/d*step;shot.life-=dt;if(shot.life<=0)projectiles.splice(i,1);}
      else projectiles.splice(i,1);
    }
    for(let i=projectileImpacts.length-1;i>=0;i--){projectileImpacts[i].life-=dt;if(projectileImpacts[i].life<=0)projectileImpacts.splice(i,1);}
  }
  function nearestEnemies(player,radius=520){
    return enemies.filter(e=>e.hp>0&&Math.hypot(shortestWorldDx(e.x,player.x),e.y-player.y)<=radius)
      .sort((a,b)=>Math.hypot(shortestWorldDx(a.x,player.x),a.y-player.y)-Math.hypot(shortestWorldDx(b.x,player.x),b.y-player.y));
  }
  function triggerJump(player){
    if(player.jumpTimer>0)return;
    player.jumpTimer=.52;playJumpSound();combatEffects.push({type:"jump",x:player.x,y:player.y,life:.38,maxLife:.38});
  }
  function triggerFocusAttack(player){
    if(player.focusCooldown>0)return;
    const target=nearestEnemies(player,560)[0];
    if(!target){player.focusCooldown=.2;return;}
    player.focusCooldown=.78;player.targetEnemy=target;player.targetLockTimer=.9;
    const dx=shortestWorldDx(target.x,player.x),dy=target.y-player.y,d=Math.hypot(dx,dy)||1;
    player.faceX=dx/d;player.faceY=dy/d;
    damageEnemy(target,(3.4+(player.selectedClassId==="mage"?.4:0))*(1+.1*player.bondBonus));
    combatEffects.push({type:"focus",x:target.x,y:target.y,angle:Math.atan2(dy,dx),life:.38,maxLife:.38});
  }
  function triggerMobAbility(player){
    if(player.abilityTimer>0)return;
    const radius=290,targets=enemies.filter(target=>target.hp>0&&Math.hypot(shortestWorldDx(target.x,player.x),target.y-player.y)<=radius);
    if(!targets.length){player.abilityTimer=.25;return;}
    player.abilityTimer=3.8;player.abilityFlash=.42;player.lastAbilityRadius=radius;
    for(const target of targets)damageEnemy(target,.9*(1+.1*player.bondBonus));
    combatEffects.push({type:"mob",x:player.x,y:player.y,radius,life:.55,maxLife:.55});
  }
  function triggerSpecialPower(player){
    if(player.specialCooldown>0)return;
    const targets=nearestEnemies(player,560),classId=player.selectedClassId;
    if(!targets.length){player.specialCooldown=.3;return;}
    player.specialCooldown=6.2;
    if(classId==="ranger"){
      targets.slice(0,3).forEach(target=>launchProjectile(player,target,{projectile:"arrow",projectileSpeed:620},2.2));
      combatEffects.push({type:"volley",x:player.x,y:player.y,life:.55,maxLife:.55});
      showToast(player.label+" unleashed a triple-shot volley!");
    }else if(classId==="mage"){
      const radius=330;
      for(const target of enemies)if(target.hp>0&&Math.hypot(shortestWorldDx(target.x,player.x),target.y-player.y)<=radius)damageEnemy(target,2.8*(1+.1*player.bondBonus));
      combatEffects.push({type:"nova",x:player.x,y:player.y,radius,life:.72,maxLife:.72});
      showToast(player.label+" unleashed an Arcane Nova!");
    }else{
      const radius=225;
      for(const target of enemies)if(target.hp>0&&Math.hypot(shortestWorldDx(target.x,player.x),target.y-player.y)<=radius)damageEnemy(target,3.1*(1+.1*player.bondBonus));
      combatEffects.push({type:"quake",x:player.x,y:player.y,radius,life:.68,maxLife:.68});
      showToast(player.label+" unleashed a Pawquake!");
    }
  }
  function updateCombatEffects(dt){
    for(let i=combatEffects.length-1;i>=0;i--){combatEffects[i].life-=dt;if(combatEffects[i].life<=0)combatEffects.splice(i,1);}
  }
  function showToast(message){
    toastEl.textContent=message;toastEl.classList.add("show");toastTimer=2.2;
  }

  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,2);
    const w=canvas.clientWidth,h=canvas.clientHeight;
    canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  window.addEventListener("resize",resize);resize();

  function clamp(v,min,max){return Math.max(min,Math.min(max,v));}
  function circleRect(x,y,r,rect){
    const nx=clamp(x,rect.x,rect.x+rect.w),ny=clamp(y,rect.y,rect.y+rect.h);
    const dx=x-nx,dy=y-ny;return dx*dx+dy*dy<r*r;
  }
  function collides(x,y,r){return obstacles.some(o=>circleRect(x,y,r,o));}
  function findSafeSpawn(player,anchorX,anchorY,others){
    const loadRadius=CHUNK_SIZE*2;
    ensureChunksAround(anchorX,anchorY,loadRadius);
    refreshActiveChunks(anchorX,anchorY,loadRadius);
    const isSafe=(x,y)=>!collides(x,y,player.r+5)
      &&others.every(other=>Math.hypot(shortestWorldDx(x,other.x),y-other.y)>=player.r+other.r+18)
      &&!enemies.some(enemy=>enemy.hp>0&&Math.hypot(shortestWorldDx(x,enemy.x),y-enemy.y)<player.r+enemy.r+28);
    if(!others.length&&isSafe(anchorX,anchorY))return {x:wrapX(anchorX),y:anchorY};
    const preferred=player.slot===1?0:player.slot===2?Math.PI/2:Math.PI;
    const radii=[56,80,104,128,160,192,224,256,300,360,420,480];
    for(const radius of radii){
      for(let i=0;i<24;i++){
        const angle=preferred+i*(Math.PI*2/24);
        const x=anchorX+Math.cos(angle)*radius,y=anchorY+Math.sin(angle)*radius;
        if(isSafe(x,y))return {x:wrapX(x),y};
      }
    }
    // Very dense terrain is unlikely, but keep expanding rather than dropping a cat into an obstacle.
    for(let radius=540;radius<=1200;radius+=80){
      for(let i=0;i<32;i++){
        const angle=preferred+i*(Math.PI*2/32);
        const x=anchorX+Math.cos(angle)*radius,y=anchorY+Math.sin(angle)*radius;
        if(isSafe(x,y))return {x:wrapX(x),y};
      }
    }
    return {x:wrapX(anchorX+Math.cos(preferred)*1280),y:clamp(anchorY+Math.sin(preferred)*1280,player.r,WORLD_HEIGHT-player.r)};
  }
  function syncGodModeButton(){
    if(!godModeButton)return;
    godModeButton.textContent="GOD MODE: "+(godMode?"ON":"OFF");
    godModeButton.classList.toggle("is-active",godMode);
    godModeButton.setAttribute("aria-pressed",String(godMode));
  }
  function toggleGodMode(){
    godMode=!godMode;
    syncGodModeButton();
    if(!godMode){
      const active=activePlayers();
      for(const player of active){
        if(collides(nearestWorldX(player.x,camera.x),player.y,player.r)){
          const others=active.filter(other=>other!==player);
          const safe=findSafeSpawn(player,player.x,player.y,others);
          player.x=safe.x;player.y=safe.y;
        }
      }
    }
    showToast("God mode "+(godMode?"enabled — terrain ignored":"disabled — terrain collision restored"));
  }
  function moveWithCollision(entity,dx,dy,ignoreTerrain=false){
    const currentX=nearestWorldX(entity.x,camera.x);
    const nextX=currentX+dx;
    const ny=clamp(entity.y+dy,entity.r,WORLD_HEIGHT-entity.r);
    if(ignoreTerrain){entity.x=wrapX(nextX);entity.y=ny;return;}
    if(!collides(nextX,entity.y,entity.r))entity.x=wrapX(nextX);
    const collisionX=nearestWorldX(entity.x,camera.x);
    if(!collides(collisionX,ny,entity.r))entity.y=ny;
  }
  function activePlayers(){return players.filter(p=>p.joined);}
  function closestPlayer(x,y){
    let best=null,bestD=Infinity;
    for(const p of activePlayers()){if(p.menuOpening)continue;const d=Math.hypot(shortestWorldDx(p.x,x),p.y-y);if(d<bestD){best=p;bestD=d;}}
    return best;
  }
  function moveEnemyToward(enemy,target,dt,dx,dy,distance){
    const step=enemy.speed*dt;
    const directAngle=Math.atan2(dy,dx);
    const offsets=[0,-Math.PI/4,Math.PI/4,-Math.PI/2,Math.PI/2,-3*Math.PI/4,3*Math.PI/4,Math.PI];
    let best=null,bestScore=Infinity;
    for(const offset of offsets){
      const angle=directAngle+offset;
      const rawX=enemy.x+Math.cos(angle)*step;
      const nextX=wrapX(rawX),nextY=clamp(enemy.y+Math.sin(angle)*step,enemy.r,WORLD_HEIGHT-enemy.r);
      const collisionX=nearestWorldX(nextX,camera.x);
      if(collides(collisionX,nextY,enemy.r))continue;
      const remaining=Math.hypot(shortestWorldDx(target.x,nextX),target.y-nextY);
      if(offset!==0&&remaining>distance+step*1.15)continue;
      const score=remaining+Math.abs(offset)*step*.16;
      if(score<bestScore){bestScore=score;best={angle};}
    }
    if(!best){enemy.aiState="idle";enemy.idleTimer=1.15;return false;}
    enemy.aiState="chasing";
    moveWithCollision(enemy,Math.cos(best.angle)*step,Math.sin(best.angle)*step);
    return true;
  }
  function getInput(p){
    if(p.source==="keyboard1"){
      const x=(keys.has("ArrowRight")||keys.has("KeyD")?1:0)-(keys.has("ArrowLeft")||keys.has("KeyA")?1:0);
      const y=(keys.has("ArrowDown")||keys.has("KeyS")?1:0)-(keys.has("ArrowUp")||keys.has("KeyW")?1:0);
      return {x,y,jump:keys.has("Space"),focus:keys.has("KeyQ"),mob:keys.has("KeyE"),special:keys.has("KeyN")};
    }
    if(p.source==="keyboard2"){
      const x=(keys.has("KeyL")?1:0)-(keys.has("KeyJ")?1:0);
      const y=(keys.has("KeyK")?1:0)-(keys.has("KeyI")?1:0);
      return {x,y,jump:keys.has("KeyU"),focus:keys.has("KeyO"),mob:keys.has("KeyP"),special:keys.has("Semicolon")};
    }
    if(p.source==="keyboard3"){
      const x=(keys.has("KeyH")?1:0)-(keys.has("KeyF")?1:0);
      const y=(keys.has("KeyV")?1:0)-(keys.has("KeyT")?1:0);
      return {x,y,jump:keys.has("KeyR"),focus:keys.has("KeyZ"),mob:keys.has("KeyX"),special:keys.has("KeyC")};
    }
    if(p.source==="keyboard4"){
      const x=(keys.has("Numpad6")?1:0)-(keys.has("Numpad4")?1:0);
      const y=(keys.has("Numpad2")?1:0)-(keys.has("Numpad8")?1:0);
      return {x,y,jump:keys.has("Numpad0"),focus:keys.has("Numpad1"),mob:keys.has("Numpad3"),special:keys.has("Numpad5")};
    }
    if(p.source==="touch")return {x:touchInput.x,y:touchInput.y,jump:false,focus:false,mob:touchInput.ability,special:false};
    const gp=gamepadSnapshot.find(g=>g&&g.index===p.gamepadIndex);
    if(!gp)return {x:0,y:0,jump:false,focus:false,mob:false,special:false};
    let x=gp.axes[0]||0,y=gp.axes[1]||0;
    if(Math.abs(x)<.18)x=0;if(Math.abs(y)<.18)y=0;
    if(gp.buttons[14]?.pressed)x=-1;if(gp.buttons[15]?.pressed)x=1;
    if(gp.buttons[12]?.pressed)y=-1;if(gp.buttons[13]?.pressed)y=1;
    return {x:clamp(x,-1,1),y:clamp(y,-1,1),jump:!!gp.buttons[0]?.pressed,focus:!!gp.buttons[1]?.pressed,
      special:!!gp.buttons[2]?.pressed,mob:!!gp.buttons[3]?.pressed};
  }

  function updatePlayers(dt){
    const active=activePlayers();
    for(const p of active){
      if(p.menuOpening){
        p.menuGrabTimer=Math.max(0,p.menuGrabTimer-dt);
        if(p.menuGrabTimer<=0){p.menuOpening=false;p.joined=false;p.menuOpen=true;renderPlayerMenus();}
        continue;
      }
      const nearestAlly=active.filter(other=>other!==p).reduce((best,other)=>Math.min(best,Math.hypot(shortestWorldDx(other.x,p.x),other.y-p.y)),Infinity);
      p.bondBonus=active.length>1?clamp(1-nearestAlly/220,0,1):0;
      const input=getInput(p);
      let x=input.x,y=input.y;
      const length=Math.hypot(x,y);if(length>1){x/=length;y/=length;}
      if(length>.08){p.faceX=x;p.faceY=y;}
      const speedMultiplier=(speedMode||keys.has("KeyB"))?5:1;
      let dx=x*p.speed*dt*speedMultiplier,dy=y*p.speed*dt*speedMultiplier;
      // A smooth team tether: only movement away from allies is eased,
      // leaving movement back towards the party completely unrestricted.
      if(active.length>1){
        const others=active.filter(o=>o!==p);
        const centreX=p.x+others.reduce((s,o)=>s+shortestWorldDx(o.x,p.x),0)/others.length;
        const centreY=others.reduce((s,o)=>s+o.y,0)/others.length;
        const offsetX=p.x-centreX,offsetY=p.y-centreY;
        const currentD=Math.hypot(offsetX,offsetY);
        if(currentD>0){
          const radialX=offsetX/currentD,radialY=offsetY/currentD;
          const outwardMovement=dx*radialX+dy*radialY;
          if(outwardMovement>0){
            const nextD=Math.hypot(offsetX+dx,offsetY+dy);
            const t=clamp((nextD-420)/(620-420),0,1);
            const eased=t*t*(3-2*t);
            const allowedOutward=outwardMovement*(1-eased);
            const reduction=outwardMovement-allowedOutward;
            dx-=radialX*reduction;
            dy-=radialY*reduction;
          }
        }
      }
      moveWithCollision(p,dx,dy,godMode);
      p.dropTimer=Math.max(0,p.dropTimer-dt);
      p.attackTimer-=dt;p.abilityTimer-=dt;p.abilityFlash=Math.max(0,p.abilityFlash-dt);p.hitTimer=Math.max(0,p.hitTimer-dt);
      p.jumpTimer=Math.max(0,p.jumpTimer-dt);p.focusCooldown=Math.max(0,p.focusCooldown-dt);p.specialCooldown=Math.max(0,p.specialCooldown-dt);p.targetLockTimer=Math.max(0,p.targetLockTimer-dt);
      const actions={jump:!!input.jump,focus:!!input.focus,mob:!!input.mob,special:!!input.special};
      if(actions.jump&&!p.actionPrev.jump)triggerJump(p);
      if(actions.focus&&!p.actionPrev.focus)p.combatMode=p.combatMode==="focus"?null:"focus";
      if(actions.mob&&!p.actionPrev.mob)p.combatMode=p.combatMode==="mob"?null:"mob";
      if(actions.special&&!p.actionPrev.special)p.combatMode=p.combatMode==="special"?null:"special";
      p.actionPrev=actions;
      if(p.targetLockTimer<=0||!p.targetEnemy||p.targetEnemy.hp<=0)p.targetEnemy=null;
      const combat=getClassType(p.selectedClassId);
      if(p.combatMode==="focus"){
        if(p.focusCooldown<=0)triggerFocusAttack(p);
      }else if(p.combatMode==="mob"){
        if(p.abilityTimer<=0)triggerMobAbility(p);
      }else if(p.combatMode==="special"){
        if(p.specialCooldown<=0)triggerSpecialPower(p);
      }else if(p.attackTimer<=0){
        const target=nearestEnemies(p,combat.range)[0];
        if(target){
          if(combat.projectile)launchProjectile(p,target,combat);
          else damageEnemy(target,combat.damage*(1+.1*p.bondBonus));
          p.attackTimer=combat.interval*(1-.1*p.bondBonus);
        }else p.attackTimer=.12;
      }
      if(p.hp<=0){p.hp=p.maxHp;p.x=players[0]?.x??0;p.y=players[0]?.y??0;showToast(p.label+" caught their breath and rejoined!");}
    }
    updateProjectiles(dt);
    updateCombatEffects(dt);
    collectPickups();
    for(const e of enemies){
      if(e.hp<=0)continue;
      e.flash=Math.max(0,e.flash-dt);e.attackTimer-=dt;
      const target=closestPlayer(e.x,e.y);
      const dx=target?shortestWorldDx(target.x,e.x):0,dy=target?target.y-e.y:0,d=target?Math.hypot(dx,dy):Infinity;
      const aggroRange=e.aiState==="chasing"?512:256;
      if(target&&d<=aggroRange){
        if(e.idleTimer>0)e.idleTimer=Math.max(0,e.idleTimer-dt);
        else if(d>34)moveEnemyToward(e,target,dt,dx,dy,d);
        else e.aiState="chasing";
        if(d<39&&e.attackTimer<=0&&target.hitTimer<=0){target.hp--;target.hitTimer=.8;e.attackTimer=1.1;showToast(target.label+" was bonked!");}
      }else{
        e.aiState="wandering";e.idleTimer=0;
        e.wanderTimer-=dt;
        if(e.wanderTimer<=0){
          const angle=Math.random()*TAU;e.wanderX=Math.cos(angle);e.wanderY=Math.sin(angle);
          e.wanderTimer=2+Math.random()*3;
        }
        const beforeX=e.x,beforeY=e.y;
        moveWithCollision(e,e.wanderX*18*dt,e.wanderY*18*dt);
        if(e.x===beforeX&&e.y===beforeY&&collides(nearestWorldX(e.x+e.wanderX*18*dt,camera.x),e.y+e.wanderY*18*dt,e.r))e.aiState="idle";
      }
    }
  }

  function updateCamera(dt){
    const active=activePlayers();if(!active.length||active.some(p=>p.dropTimer>0))return;
    const anchor=active[0].x;
    const unwrapped=active.map(p=>anchor+shortestWorldDx(p.x,anchor));
    const cx=wrapX(unwrapped.reduce((s,x)=>s+x,0)/active.length);
    const cy=active.reduce((s,p)=>s+p.y,0)/active.length;
    let spread=0;for(const p of active)spread=Math.max(spread,Math.hypot(shortestWorldDx(p.x,cx),p.y-cy));
    const targetZoom=active.length===1?1:clamp(1-spread/1050,.66,1);
    const smooth=1-Math.pow(.001,dt);
    camera.x=wrapX(camera.x+shortestWorldDx(cx,camera.x)*smooth);camera.y+=(cy-camera.y)*smooth;camera.zoom+=(targetZoom-camera.zoom)*smooth;
  }

  let showCoordinateGrid=false;
  const minimapCanvas=document.createElement("canvas");
  minimapCanvas.width=256;minimapCanvas.height=128;
  const minimapCtx=minimapCanvas.getContext("2d");
  const TERRAIN_COLOURS={beach:"#dfc58b",cliff:"#626b6a","rocky-shore":"#92958b",ocean:"#285b79",river:"#4e9db4",ice:"#e5f2ee",tundra:"#a9c2b5",snow:"#d8e2d0",mountain:"#747a78",desert:"#d7b66e",forest:"#39734d",grass:"#86bd69",meadow:"#a3c878"};
  function buildMinimap(){
    for(let ty=0;ty<minimapCanvas.height;ty++)for(let tx=0;tx<minimapCanvas.width;tx++){
      const tileX=Math.min(WORLD_TILES_X-1,Math.floor((tx+.5)*WORLD_TILES_X/minimapCanvas.width));
      const tileY=Math.min(WORLD_TILES_Y-1,Math.floor((ty+.5)*WORLD_TILES_Y/minimapCanvas.height));
      minimapCtx.fillStyle=TERRAIN_COLOURS[worldTerrainAt(tileX,tileY)]||"#86bd69";
      minimapCtx.fillRect(tx,ty,1,1);
    }
  }
  buildMinimap();
  // Small, deterministic pixel-noise textures are generated only for loaded terrain tiles.
  // Every tile has its own seed, so revisiting a sector recreates the exact same grain.
  const TERRAIN_TEXTURE_PALETTES={
    grass:["#78ad59","#86bd65","#94c96e","#699e50","#a0cb75"],
    meadow:["#9fbd70","#b2cb7c","#c4d58a","#83a85e","#d1d995"],
    forest:["#376b43","#427b49","#518a50","#315d3d","#679b55"],
    beach:["#d9bd7f","#e7cf96","#f0dba9","#c9a96f","#f5e4b8"],
    desert:["#c69c59","#d7b36f","#e2c27b","#b8894e","#ecd08b"],
    "rocky-shore":["#727b78","#89918a","#a2a69a","#626d6c","#b2b4a6"],
    cliff:["#555f60","#687273","#7b8580","#485455","#92968a"],
    mountain:["#69716d","#7c8580","#90968a","#555f5d","#a5a99b"],
    tundra:["#a7bca5","#b9cbb1","#d0d8bd","#91aa9d","#e0dfc7"],
    ice:["#c8e1df","#d9ece5","#edf2e5","#a9d0d5","#f5f3e6"],
    snow:["#d7e2d6","#e7eadb","#f3f0df","#bdcfca","#faf5e8"]
  };
  const TERRAIN_ATLAS_CELLS={
    grass:[0,0],meadow:[1,0],forest:[2,0],beach:[3,0],desert:[0,1],
    "rocky-shore":[1,1],cliff:[1,1],mountain:[1,1],tundra:[2,1],ice:[3,1],snow:[3,1]
  };
  function makePixelTerrainTexture(type,tileX,tileY){
    const palette=TERRAIN_TEXTURE_PALETTES[type];if(!palette)return null;
    const texture=document.createElement("canvas");
    const atlasReady=groundTextureAtlas.complete&&groundTextureAtlas.naturalWidth>0;
    texture.width=atlasReady?64:32;texture.height=atlasReady?64:32;
    const textureCtx=texture.getContext("2d");
    if(atlasReady){
      const cell=TERRAIN_ATLAS_CELLS[type]||[0,0];
      // Each 4x4 tile block samples a different transformed part of its biome panel.
      // The transform is seeded by block coordinates, so neighbouring tiles join cleanly
      // within each block and the same area is rebuilt identically after streaming.
      const blockX=Math.floor(tileX/4),blockY=Math.floor(tileY/4);
      const localX=((tileX%4)+4)%4,localY=((tileY%4)+4)%4;
      const rotation=Math.floor(seededValue(blockX,blockY,0x7421)*4);
      const flipX=seededValue(blockX,blockY,0x7422)<.5;
      const flipY=seededValue(blockX,blockY,0x7423)<.5;
      let tx=flipX?3-localX:localX,ty=flipY?3-localY:localY;
      let sourceX=tx,sourceY=ty;
      if(rotation===1){sourceX=ty;sourceY=3-tx;}
      else if(rotation===2){sourceX=3-tx;sourceY=3-ty;}
      else if(rotation===3){sourceX=3-ty;sourceY=tx;}
      const sx=cell[0]*256+sourceX*64,sy=cell[1]*256+sourceY*64;
      textureCtx.save();textureCtx.translate(32,32);textureCtx.rotate(rotation*Math.PI/2);
      textureCtx.scale(flipX?-1:1,flipY?-1:1);
      textureCtx.imageSmoothingEnabled=false;
      textureCtx.drawImage(groundTextureAtlas,sx,sy,64,64,-32,-32,64,64);
      textureCtx.restore();
      // Light seeded surface grain varies each tile without overpowering the painted texture.
      textureCtx.save();textureCtx.globalAlpha=.12;
      for(let i=0;i<10;i++){
        const px=Math.floor(seededValue(tileX*13+i,tileY*17,0x7431)*64);
        const py=Math.floor(seededValue(tileX*19,tileY*23+i,0x7432)*64);
        const colour=palette[1+Math.floor(seededValue(tileX+i,tileY-i,0x7433)*(palette.length-1))];
        textureCtx.fillStyle=colour;textureCtx.fillRect(px,py,1+Math.floor(seededValue(tileX+i,tileY+i,0x7434)*2),1);
      }
      textureCtx.restore();
      return texture;
    }
    // Procedural fallback is retained for the brief period before the atlas image loads.
    textureCtx.fillStyle=palette[0];textureCtx.fillRect(0,0,32,32);
    for(let patch=0;patch<18;patch++){
      const px=Math.floor(seededValue(tileX*37+patch,tileY*29,0x7301)*32);
      const py=Math.floor(seededValue(tileX*41,tileY*31+patch,0x7302)*32);
      const width=2+Math.floor(seededValue(tileX+patch,tileY,0x7303)*5);
      const height=2+Math.floor(seededValue(tileX,tileY+patch,0x7304)*4);
      const colour=palette[1+Math.floor(seededValue(tileX*11+patch,tileY*7,0x7305)*(palette.length-1))];
      textureCtx.fillStyle=colour;textureCtx.fillRect(px,py,width,height);
    }
    for(let i=0;i<115;i++){
      const px=Math.floor(seededValue(tileX*97+i,tileY*53,0x7311)*32);
      const py=Math.floor(seededValue(tileX*61,tileY*89+i,0x7312)*32);
      const colour=palette[1+Math.floor(seededValue(tileX+i,tileY-i,0x7313)*(palette.length-1))];
      textureCtx.fillStyle=colour;textureCtx.fillRect(px,py,1,1);
    }
    return texture;
  }
  function drawGroundTexture(tile,x,y){
    if(!tile.texture)return;
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=.92;
    ctx.drawImage(tile.texture,x,y,TILE_SIZE,TILE_SIZE);
    ctx.restore();
  }
  function drawWaterMotion(tile,x,y,time){
    const river=tile.type==="river",speed=river?.0018:.00105;
    ctx.save();ctx.globalAlpha=river?.43:.25;ctx.strokeStyle=river?"#b9e9df":"#a7dce9";ctx.lineWidth=river?2:1.4;
    for(let row=0;row<2;row++){
      ctx.beginPath();
      for(let step=0;step<5;step++){
        const px=x+5+step*14;
        const py=y+19+row*25+Math.sin(time*speed-px*.012+y*.006+row*.9)*2.2;
        if(step===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawWorldAsset(asset,ax,ay,time){
    const s=asset.size;
    const atlasReady=natureAtlasSprite.complete&&natureAtlasSprite.naturalWidth>0;
    if(asset.type==="tree"){
      if(atlasReady){
        // Six tree variants occupy the top row; crop away the tiny stray edge pixels in each cell.
        const col=asset.variant%6;
        ctx.drawImage(natureAtlasSprite,col*320+12,12,296,390,ax-55*s,ay-142*s,110*s,142*s);
      }else{
        ctx.fillStyle="#604a35";ctx.fillRect(ax-4*s,ay-2*s,8*s,31*s);
        const greens=asset.variant%2?["#376b43","#47864c","#285a3b"]:["#356f46","#4b8b4f","#2e6040"];
        ctx.fillStyle=greens[0];ctx.beginPath();ctx.arc(ax,ay-31*s,23*s,0,TAU);ctx.fill();
        ctx.fillStyle=greens[1];ctx.beginPath();ctx.arc(ax-11*s,ay-40*s,14*s,0,TAU);ctx.fill();
        ctx.fillStyle=greens[2];ctx.beginPath();ctx.arc(ax+12*s,ay-37*s,13*s,0,TAU);ctx.fill();
        ctx.fillStyle="#77a95a";ctx.fillRect(ax-4*s,ay-47*s,7*s,5*s);
      }
    }else if(asset.type==="bush"){
      if(atlasReady){
        // Five compact bush variants occupy the first five cells of the second row.
        const col=asset.variant%5;
        const cropLeft=col===4?52:12;
        const cropWidth=col===4?256:296;
        ctx.drawImage(natureAtlasSprite,col*320+cropLeft,530,cropWidth,220,ax-29*s,ay-37*s,58*s,43*s);
      }else{
        ctx.fillStyle=asset.variant%2?"#477c48":"#3b7147";ctx.beginPath();ctx.arc(ax-5*s,ay,8*s,0,TAU);ctx.arc(ax+4*s,ay-2*s,9*s,0,TAU);ctx.arc(ax+10*s,ay+2*s,6*s,0,TAU);ctx.fill();
        ctx.fillStyle="#78a85a";ctx.fillRect(ax-4*s,ay-6*s,4*s,3*s);
      }
    }else if(asset.type==="rock"){
      ctx.fillStyle=asset.variant%2?"#858c82":"#777f7b";ctx.beginPath();ctx.moveTo(ax-10*s,ay+5*s);ctx.lineTo(ax-7*s,ay-6*s);ctx.lineTo(ax+1*s,ay-10*s);ctx.lineTo(ax+11*s,ay-2*s);ctx.lineTo(ax+9*s,ay+6*s);ctx.closePath();ctx.fill();
      ctx.fillStyle="#b4b9a7";ctx.fillRect(ax-4*s,ay-5*s,5*s,3*s);
    }else if(asset.type==="reeds"){
      ctx.strokeStyle="#91a85c";ctx.lineWidth=2*s;
      for(let i=0;i<4;i++){const rx=ax+(i-1.5)*4*s;ctx.beginPath();ctx.moveTo(rx,ay+8*s);ctx.quadraticCurveTo(rx+Math.sin(time*.001+rx*.03)*3*s,ay-3*s,rx+Math.sin(time*.001+rx*.03)*5*s,ay-15*s);ctx.stroke();}
    }
  }
  function drawWorldAssets(time,left=-Infinity,right=Infinity,top=-Infinity,bottom=Infinity){
    for(const chunk of chunks.values()){
      const offset=Math.round((camera.x-(chunk.terrain[0]?.x||0))/WORLD_WIDTH)*WORLD_WIDTH;
      for(const tile of chunk.terrain){
        if(!tile.assets?.length)continue;
        const x=tile.x+offset;
        if(x+TILE_SIZE<left||x>right||tile.y+TILE_SIZE<top||tile.y>bottom)continue;
        for(const asset of tile.assets)drawWorldAsset(asset,x+asset.x,tile.y+asset.y,time);
      }
    }
  }
  function drawForegroundWorldAssets(time,left,right,top,bottom){
    const active=activePlayers().filter(p=>!p.menuOpening&&p.dropTimer<=0);
    if(!active.length)return;
    for(const chunk of chunks.values()){
      const offset=Math.round((camera.x-(chunk.terrain[0]?.x||0))/WORLD_WIDTH)*WORLD_WIDTH;
      for(const tile of chunk.terrain){
        if(!tile.assets?.length)continue;
        const tileX=tile.x+offset;
        if(tileX+TILE_SIZE<left||tileX>right||tile.y+TILE_SIZE<top||tile.y>bottom)continue;
        for(const asset of tile.assets){
          if(asset.type!=="tree"&&asset.type!=="bush")continue;
          const ax=tileX+asset.x,ay=tile.y+asset.y,s=asset.size;
          const depth=asset.type==="tree"?ay+41*s:ay+9*s;
          const halfWidth=asset.type==="tree"?53*s:20*s;
          // A cat on the far side is hidden by the plant; below its base it stays in front.
          if(active.some(p=>Math.abs(nearestWorldX(ax,p.x)-p.x)<halfWidth+p.r&&p.y+17<depth&&p.y+17>depth-82*s)){
            drawWorldAsset(asset,ax,ay,time);
          }
        }
      }
    }
  }
  function drawWorldTerrain(time=0,left=-Infinity,right=Infinity,top=-Infinity,bottom=Infinity){
    for(const chunk of chunks.values()){
      const offset=Math.round((camera.x-(chunk.terrain[0]?.x||0))/WORLD_WIDTH)*WORLD_WIDTH;
      for(const tile of chunk.terrain){
        const x=tile.x+offset,y=tile.y;
        if(x+TILE_SIZE<left||x>right||y+TILE_SIZE<top||y>bottom)continue;
        const base=TERRAIN_COLOURS[tile.type]||"#86bd69";
        ctx.fillStyle=blendHex(base,tile.region.tint,.13);
        ctx.fillRect(x,y,TILE_SIZE+1,TILE_SIZE+1);
        if(tile.type==="ocean"||tile.type==="river")drawWaterMotion(tile,x,y,time);
        else drawGroundTexture(tile,x,y);
      }
    }
  }
  function drawCoordinateGrid(left,right,top,bottom){
    if(!showCoordinateGrid)return;
    ctx.save();ctx.strokeStyle="#fff2c044";ctx.fillStyle="#fff7d8";ctx.lineWidth=2;ctx.font="bold 13px monospace";
    const startX=Math.floor(left/CHUNK_SIZE)*CHUNK_SIZE,startY=Math.floor(top/CHUNK_SIZE)*CHUNK_SIZE;
    for(let x=startX;x<=right;x+=CHUNK_SIZE){ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();}
    for(let y=startY;y<=bottom;y+=CHUNK_SIZE){ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();}
    for(let y=startY;y<=bottom;y+=CHUNK_SIZE)for(let x=startX;x<=right;x+=CHUNK_SIZE){
      const sx=((Math.floor(x/CHUNK_SIZE)%WORLD_SECTORS_X)+WORLD_SECTORS_X)%WORLD_SECTORS_X;
      ctx.fillText("Q"+String(sx).padStart(3,"0")+"-"+String(Math.floor(y/CHUNK_SIZE)).padStart(3,"0"),x+8,y+18);
    }
    ctx.restore();
  }
  function drawMiniMap(w,h){
    const active=activePlayers();
    const anchor=active.length?active[0].x:camera.x;
    const centreX=active.length?wrapX(anchor+active.reduce((s,p)=>s+shortestWorldDx(p.x,anchor),0)/active.length):camera.x;
    const centreY=active.length?active.reduce((s,p)=>s+p.y,0)/active.length:camera.y;
    const mw=144,mh=72,x=Math.round((w-mw)/2),y=20;
    ctx.save();ctx.fillStyle="#10231feF";ctx.fillRect(x-5,y-20,mw+10,mh+30);
    ctx.drawImage(minimapCanvas,x,y,mw,mh);
    ctx.strokeStyle="#dce8d0";ctx.lineWidth=1;ctx.strokeRect(x,y,mw,mh);
    // Starting camp marker and authored Pawhaven landmarks.
    ctx.fillStyle="#ffe28b";ctx.fillRect(x+WORLD_START.x/WORLD_WIDTH*mw-2,y+WORLD_START.y/WORLD_HEIGHT*mh-2,4,4);
    for(const landmark of window.CATICO_WORLD.landmarks||[]){
      if(!landmark.mapMarker)continue;
      const lx=x+landmark.x/WORLD_WIDTH*mw,ly=y+landmark.y/WORLD_HEIGHT*mh;
      ctx.fillStyle=landmark.mapMarker==="village"?"#ffe28b":"#f3eee0";
      ctx.fillRect(Math.round(lx)-1,Math.round(ly)-1,3,3);
    }
    for(const p of active){
      ctx.fillStyle=p.colour;ctx.beginPath();ctx.arc(x+wrapX(p.x)/WORLD_WIDTH*mw,y+p.y/WORLD_HEIGHT*mh,3,0,TAU);ctx.fill();
    }
    const tileX=Math.floor(wrapX(centreX)/TILE_SIZE),tileY=Math.floor(clamp(centreY,0,WORLD_HEIGHT-1)/TILE_SIZE);
    const sectorX=Math.floor(tileX/SECTOR_TILES),sectorY=Math.floor(tileY/SECTOR_TILES);
    ctx.fillStyle="#fff0d9";ctx.font="bold 10px monospace";ctx.textAlign="left";
    ctx.fillText("X"+String(Math.floor(wrapX(centreX))).padStart(6,"0")+" Y"+String(Math.floor(clamp(centreY,0,WORLD_HEIGHT-1))).padStart(6,"0"),x,y-7);
    ctx.fillStyle="#f4c96b";ctx.textAlign="right";ctx.fillText("Q"+String(sectorX).padStart(3,"0")+"-"+String(sectorY).padStart(3,"0"),x+mw,y-7);
    ctx.restore();
  }
  function draw(time=performance.now()){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    ctx.clearRect(0,0,w,h);ctx.fillStyle="#285b79";ctx.fillRect(0,0,w,h);
    const zoom=camera.zoom;ctx.save();ctx.translate(w/2,h/2);ctx.scale(zoom,zoom);ctx.translate(-camera.x,-camera.y);
    const left=camera.x-w/(2*zoom)-TILE_SIZE,right=camera.x+w/(2*zoom)+TILE_SIZE,top=Math.max(0,camera.y-h/(2*zoom)-TILE_SIZE),bottom=Math.min(WORLD_HEIGHT,camera.y+h/(2*zoom)+TILE_SIZE);
    drawWorldTerrain(time,left,right,top,bottom);
    drawWorldAssets(time,left,right,top,bottom);
    drawCoordinateGrid(left,right,top,bottom);
    for(const o of obstacles){
      if(o.terrain==="water"||o.terrain==="tree-trunk")continue;
      ctx.fillStyle="#606b68";ctx.fillRect(o.x,o.y,o.w,o.h);
      ctx.fillStyle="#89938d";ctx.fillRect(o.x+5,o.y+5,o.w-10,o.h-10);
      ctx.fillStyle="#e2e8dc";ctx.beginPath();ctx.moveTo(o.x+o.w*.5,o.y+9);ctx.lineTo(o.x+o.w-13,o.y+o.h-12);ctx.lineTo(o.x+13,o.y+o.h-12);ctx.closePath();ctx.fill();
    }
    for(const item of pickups){
      const itemX=nearestWorldX(item.x,camera.x);
      if(item.type==="fragment"){
        ctx.fillStyle="#f5d46d";ctx.beginPath();ctx.moveTo(itemX,item.y-14);ctx.lineTo(itemX+10,item.y);ctx.lineTo(itemX,item.y+14);ctx.lineTo(itemX-10,item.y);ctx.closePath();ctx.fill();ctx.strokeStyle="#fff2b0";ctx.stroke();
      }else{
        ctx.fillStyle="#d8b99a";ctx.beginPath();ctx.arc(itemX,item.y,13,0,TAU);ctx.fill();
        ctx.fillStyle="#59483e";ctx.fillRect(itemX-8,item.y-4,4,4);ctx.fillRect(itemX+4,item.y-4,4,4);
        ctx.fillStyle="#d8b99a";ctx.beginPath();ctx.moveTo(itemX-10,item.y-7);ctx.lineTo(itemX-8,item.y-20);ctx.lineTo(itemX,item.y-10);ctx.fill();ctx.beginPath();ctx.moveTo(itemX+10,item.y-7);ctx.lineTo(itemX+8,item.y-20);ctx.lineTo(itemX,item.y-10);ctx.fill();
      }
    }
    for(const e of enemies){
      if(e.hp<=0)continue;
      const ex=nearestWorldX(e.x,camera.x);
      ctx.fillStyle=e.flash>0?"#fff0b0":e.kind==="possessed-fox"?"#d98a45":e.kind==="possessed-boar"?"#846d72":"#d9534f";ctx.fillRect(ex-e.r,e.y-e.r,e.r*2,e.r*2);
      ctx.fillStyle="#522f37";ctx.fillRect(ex-7,e.y-4,4,4);ctx.fillRect(ex+3,e.y-4,4,4);
      if(e.aiState==="idle"){ctx.fillStyle="#fff0d9";ctx.font="bold 11px monospace";ctx.textAlign="center";ctx.fillText("z",ex+e.r-1,e.y-e.r-6);}
      if(e.kind==="possessed-fox"){
        ctx.fillStyle="#a85e34";ctx.beginPath();ctx.moveTo(ex-e.r+2,e.y-e.r+5);ctx.lineTo(ex-e.r+5,e.y-e.r-10);ctx.lineTo(ex-1,e.y-e.r+4);ctx.fill();
        ctx.beginPath();ctx.moveTo(ex+e.r-2,e.y-e.r+5);ctx.lineTo(ex+e.r-5,e.y-e.r-10);ctx.lineTo(ex+1,e.y-e.r+4);ctx.fill();
      }else if(e.kind==="possessed-boar"){
        ctx.fillStyle="#f0e0bf";ctx.beginPath();ctx.moveTo(ex-12,e.y+5);ctx.lineTo(ex-18,e.y+14);ctx.lineTo(ex-7,e.y+10);ctx.fill();
        ctx.beginPath();ctx.moveTo(ex+12,e.y+5);ctx.lineTo(ex+18,e.y+14);ctx.lineTo(ex+7,e.y+10);ctx.fill();
      }
      ctx.fillStyle="#24352c";ctx.fillRect(ex-19,e.y-29,38,5);
      ctx.fillStyle="#f4c96b";ctx.fillRect(ex-19,e.y-29,38*(e.hp/e.maxHp),5);
    }
    for(const effect of combatEffects){
      const t=1-effect.life/effect.maxLife,ex=nearestWorldX(effect.x,camera.x);
      ctx.save();ctx.globalAlpha=Math.max(0,1-t);
      if(effect.type==="focus"){
        ctx.translate(ex,effect.y);ctx.rotate(effect.angle);ctx.strokeStyle="#fff0a6";ctx.lineWidth=5;
        ctx.beginPath();ctx.moveTo(-24,-19);ctx.lineTo(19,0);ctx.lineTo(-24,19);ctx.stroke();
        ctx.strokeStyle="#f28d75";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,13+t*18,-.8,2.2);ctx.stroke();
      }else if(effect.type==="jump"){
        ctx.strokeStyle="#d8e8c0";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(ex,effect.y+15,10+t*24,4+t*7,0,0,TAU);ctx.stroke();
      }else if(effect.type==="mob"||effect.type==="nova"||effect.type==="quake"){
        const radius=effect.radius*(effect.type==="mob"?t:Math.min(1,t*1.25));
        ctx.strokeStyle=effect.type==="mob"?"#8de8d0":effect.type==="nova"?"#c7a7ff":"#ffcf78";
        ctx.lineWidth=effect.type==="nova"?8:5;ctx.beginPath();ctx.arc(ex,effect.y,radius,0,TAU);ctx.stroke();
        if(effect.type!=="mob"){ctx.globalAlpha*=.7;ctx.beginPath();ctx.arc(ex,effect.y,radius*.68,0,TAU);ctx.stroke();}
      }else if(effect.type==="volley"){
        ctx.strokeStyle="#ffe4a2";ctx.lineWidth=3;
        for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(ex,effect.y,18+t*48,i*TAU/3,i*TAU/3+1.05);ctx.stroke();}
      }
      ctx.restore();
    }
    for(const shot of projectiles){
      ctx.save();
      if(shot.kind==="arrow"){
        const target=shot.target,angle=Math.atan2((target&&target.hp>0?target.y:shot.targetY)-shot.y,shortestWorldDx(target&&target.hp>0?target.x:shot.targetX,shot.x));
        ctx.translate(nearestWorldX(shot.x,camera.x),shot.y);ctx.rotate(angle);ctx.strokeStyle="#f5e5b1";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(8,0);ctx.stroke();
        ctx.fillStyle="#fff0a6";ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(4,-4);ctx.lineTo(4,4);ctx.closePath();ctx.fill();
      }else{
        const sx=nearestWorldX(shot.x,camera.x);
        ctx.fillStyle="#b9a2ff";ctx.strokeStyle="#f2eaff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(sx,shot.y,7,0,TAU);ctx.fill();ctx.stroke();
        ctx.fillStyle="#f5eaff";ctx.beginPath();ctx.arc(sx-2,shot.y-2,2,0,TAU);ctx.fill();
      }
      ctx.restore();
    }
    for(const burst of projectileImpacts){
      const t=1-burst.life/.24;ctx.strokeStyle=burst.kind==="orb"?"#d8c8ff":"#fff0a6";ctx.lineWidth=3*(1-t)+1;ctx.beginPath();ctx.arc(nearestWorldX(burst.x,camera.x),burst.y,5+t*13,0,TAU);ctx.stroke();
    }
    for(const p of activePlayers()){
      if(p.dropTimer>0)continue;
      let renderX=p.x,renderY=p.y;
      if(p.menuOpening){
        const t=1-p.menuGrabTimer/.55,ease=t*t*(3-2*t);
        const targetScreenX=p.slot===1||p.slot===3?w-38:38;
        const targetScreenY=p.slot>=2?h-104:126;
        const targetWorldX=camera.x+(targetScreenX-w/2)/zoom;
        const targetWorldY=camera.y+(targetScreenY-h/2)/zoom;
        renderX=p.x+shortestWorldDx(targetWorldX,p.x)*ease;
        renderY=p.y+(targetWorldY-p.y)*ease;
      }
      const px=nearestWorldX(renderX,camera.x),py=renderY;
      const jumpProgress=p.jumpTimer>0?1-p.jumpTimer/.52:0;
      const jumpHeight=p.jumpTimer>0?Math.sin(jumpProgress*Math.PI)*30:0;
      ctx.fillStyle="#315d42";ctx.beginPath();ctx.ellipse(px,py+17,18-jumpHeight*.12,7-jumpHeight*.045,0,0,TAU);ctx.fill();
      if(catSoldierSprite.complete&&catSoldierSprite.naturalWidth>0){
        const frame=Math.abs(p.faceX)>Math.abs(p.faceY)?2:(p.faceY<0?1:0);
        ctx.save();
        if(frame===2&&p.faceX<0){ctx.translate(px*2,0);ctx.scale(-1,1);}
        ctx.imageSmoothingEnabled=false;
        if(p.hitTimer>0)ctx.globalAlpha=.72;
        ctx.drawImage(catSoldierSprite,frame*64,0,64,64,px-24,py-30-jumpHeight,48,48);
        ctx.restore();
      }else{
        ctx.fillStyle=p.hitTimer>0?"#ffffff":getCatType(p.selectedCatId).colour;ctx.fillRect(px-p.r,py-p.r,p.r*2,p.r*2);
        ctx.fillStyle="#604d43";ctx.fillRect(px-10,py-10,7,7);ctx.fillRect(px+4,py-10,7,7);
      }
      if(p.abilityFlash>0){ctx.strokeStyle="#8de8d0";ctx.lineWidth=4;ctx.beginPath();ctx.arc(px,py,p.lastAbilityRadius*(1-p.abilityFlash/.42),0,TAU);ctx.stroke();}
      if(p.targetLockTimer>0&&p.targetEnemy&&p.targetEnemy.hp>0){
        const tx=nearestWorldX(p.targetEnemy.x,camera.x);ctx.strokeStyle="#ffdf76";ctx.lineWidth=3;ctx.setLineDash([5,4]);
        ctx.beginPath();ctx.arc(tx,p.targetEnemy.y,p.targetEnemy.r+10,0,TAU);ctx.stroke();ctx.setLineDash([]);
      }
      ctx.fillStyle="#203b35";ctx.fillRect(px-20,py-43,40,5);ctx.fillStyle=p.colour;ctx.fillRect(px-20,py-43,40*(p.hp/p.maxHp),5);
      const modeIcon=p.combatMode==="focus"?"Ⅰ":p.combatMode==="mob"?"✹":p.combatMode==="special"?"✦":"·";
      ctx.fillStyle="#142622dd";ctx.fillRect(px-9,py-59,18,12);ctx.fillStyle="#fff0d9";ctx.font="bold 10px monospace";ctx.textAlign="center";ctx.fillText(modeIcon,px,py-50);
    }
    drawForegroundWorldAssets(time,left,right,top,bottom);
    ctx.restore();
    const active=activePlayers();
    // Compact player cards remain anchored to each player's own screen corner.
    for(const p of activePlayers()){
      const x=p.slot===1||p.slot===3?w-158:12;
      const y=p.slot===2||p.slot===3?h-58:112;
      ctx.fillStyle="#142622e8";ctx.fillRect(x,y,146,42);
      ctx.fillStyle=p.colour;ctx.fillRect(x+7,y+7,5,28);
      ctx.fillStyle="#fff0d9";ctx.font="bold 11px monospace";ctx.textAlign="left";ctx.fillText(p.label.toUpperCase(),x+18,y+15);
      ctx.fillStyle="#f38b9b";ctx.fillText("♥ ".repeat(p.hp)+"♡ ".repeat(Math.max(0,p.maxHp-p.hp)),x+18,y+30);
      const modeLabel=p.combatMode==="focus"?"1V1":p.combatMode==="mob"?"1V ALL":p.combatMode==="special"?"ABILITY":"AUTO";
      ctx.fillStyle="#9dded0";ctx.textAlign="right";ctx.font="bold 9px monospace";ctx.fillText(modeLabel,x+138,y+15);
    }
    const progressX=Math.max(12,(w-220)/2),progressY=h-62;ctx.fillStyle="#142622ee";ctx.fillRect(progressX,progressY,220,42);ctx.fillStyle="#fff0d9";ctx.font="bold 11px monospace";ctx.textAlign="center";ctx.fillText("FRAGMENTS "+jarFragments+"   CATS "+rescuedCats.size,w/2,progressY+16);
    ctx.fillStyle="#ffe28b";ctx.fillText((godMode?"GOD ":"")+(speedMode||keys.has("KeyB")?"5× SPEED":""),w/2,progressY+32);
    // A newly selected cat visibly drops in from the same corner as its menu.
    for(const p of active){
      if(p.dropTimer<=0||!p.dropFrom)continue;
      const t=1-p.dropTimer/.7,ease=1-Math.pow(1-t,3);
      const targetX=w/2+shortestWorldDx(p.x,camera.x)*camera.zoom;
      const targetY=h/2+(p.y-camera.y)*camera.zoom;
      const x=p.dropFrom.x+(targetX-p.dropFrom.x)*ease;
      const y=p.dropFrom.y+(targetY-p.dropFrom.y)*ease-24*Math.sin(t*Math.PI);
      ctx.fillStyle="#315d4288";ctx.beginPath();ctx.ellipse(x,y+18,18,7,0,0,TAU);ctx.fill();
      ctx.fillStyle=getCatType(p.selectedCatId).colour;ctx.fillRect(x-15,y-15,30,30);
      ctx.fillStyle="#604d43";ctx.fillRect(x-10,y-10,7,7);ctx.fillRect(x+4,y-10,7,7);
      ctx.fillStyle="#26362c";ctx.fillRect(x-5,y+2,10,3);
    }
    if(!active.length){ctx.fillStyle="#142622aa";ctx.fillRect(0,0,w,h);}
    drawMiniMap(w,h);
    renderTouchControls();
  }

  function pollGamepads(){
    const pads=Array.from(navigator.getGamepads?navigator.getGamepads():[]);
    gamepadSnapshot=pads;
    if(!welcome.classList.contains("hidden")){
      handleTitleGamepad(pads);
      renderDiagnostics(pads);
      return;
    }
    const assigned=new Set(players.filter(p=>p.source==="gamepad").map(p=>p.gamepadIndex));
    const justJoined=new Set();
    for(const gp of pads){
      if(!gp||assigned.has(gp.index))continue;
      const pressed=gp.buttons.some(b=>b&&b.pressed);
      if(pressed&&players.length<MAX_PLAYERS){
        const p=makePlayer("gamepad",gp.index,false);
        p.menuOpen=true;p.menuPrevConfirm=!!gp.buttons[0]?.pressed;p.menuPrevPause=!!gp.buttons[9]?.pressed;p.menuPrevGod=!!gp.buttons[5]?.pressed;p.menuPrevSpeed=!!gp.buttons[7]?.pressed;
        assigned.add(gp.index);justJoined.add(p.id);
        renderPlayerMenus();
        showToast(p.label+" joined — choose your cat");
      }
    }
    for(const p of players.filter(p=>p.source==="gamepad")){
      const gp=pads.find(g=>g&&g.index===p.gamepadIndex);
      if(!gp||justJoined.has(p.id))continue;
      const anyActivity=gp.buttons.some(b=>b&&b.pressed)||gp.axes.some(axis=>Math.abs(axis)>.22);
      if(p.menuOpen&&anyActivity){
        if(wakeFadedMenu(p)){p.menuPrevConfirm=!!gp.buttons[0]?.pressed;p.menuPrevPause=!!gp.buttons[9]?.pressed;p.menuPrevGod=!!gp.buttons[5]?.pressed;p.menuPrevSpeed=!!gp.buttons[7]?.pressed;continue;}
        resetPlayerMenuIdle(p);
      }
      const confirm=!!gp.buttons[0]?.pressed;
      const pause=!!gp.buttons[9]?.pressed;
      const godToggle=!!gp.buttons[5]?.pressed;
      const triggerValue=gp.buttons[7]?.value??(gp.buttons[7]?.pressed?1:0);
      const speedToggle=triggerValue>.55;
      if(godToggle&&!p.menuPrevGod)toggleGodMode();
      if(speedToggle&&!p.menuPrevSpeed){speedMode=!speedMode;showToast("5× speed "+(speedMode?"enabled":"disabled"));}
      const stickY=gp.axes[1]||0;
      const up=!!gp.buttons[12]?.pressed||stickY<-.55;
      const down=!!gp.buttons[13]?.pressed||stickY>.55;
      if(p.menuOpen){
        if(up&&!p.menuPrevUp)moveMenuFocus(p,-1);
        if(down&&!p.menuPrevDown)moveMenuFocus(p,1);
        if(confirm&&!p.menuPrevConfirm)activateMenuFocus(p);
      }
      if(pause&&!p.menuPrevPause)togglePlayerMenu(p);
      p.menuPrevConfirm=confirm;p.menuPrevPause=pause;p.menuPrevUp=up;p.menuPrevDown=down;p.menuPrevGod=godToggle;p.menuPrevSpeed=speedToggle;
    }
    renderDiagnostics(pads);
  }
  function renderTouchControls(){
    const player=findPlayer("touch");
    if(!touchControls)return;
    touchControls.classList.toggle("active",!!player&&player.joined&&!player.menuOpen);
  }
  function renderDiagnostics(pads){
    gamepadsEl.innerHTML="";
    const connected=pads.filter(Boolean);
    if(!connected.length)gamepadsEl.textContent="No gamepads reported by this browser yet. Press a controller button after connecting it.";
    connected.forEach(gp=>{
      const assigned=players.find(p=>p.source==="gamepad"&&p.gamepadIndex===gp.index);
      const axes=gp.axes.map(v=>Number(v).toFixed(2)).join(", ");
      const pressed=gp.buttons.map((b,i)=>b&&b.pressed?i:null).filter(v=>v!==null).join(", ")||"none";
      const row=document.createElement("div");row.className="gamepad-row";
      row.textContent="Index "+gp.index+" · "+gp.id+" · "+(gp.mapping||"unknown mapping")+" · "+(assigned?assigned.label:"not assigned")+" | axes ["+axes+"] | buttons pressed: "+pressed;
      gamepadsEl.appendChild(row);
    });
    playerListEl.innerHTML="";
    players.forEach(p=>{const row=document.createElement("div");row.className="player-row";const device=p.source==="keyboard1"?"Keyboard WASD":p.source==="keyboard2"?"Keyboard IJKL":p.source==="keyboard3"?"Keyboard TFGH":p.source==="touch"?"Touchscreen":"Gamepad index "+p.gamepadIndex;row.textContent=p.label+" — "+device+" · "+getCatType(p.selectedCatId).name+" / "+getClassType(p.selectedClassId).name+" · "+(p.joined?"In world":"In menu")+" · "+p.hp+"/"+p.maxHp+" hearts";playerListEl.appendChild(row);});
  }

  function loop(time){
    if(!running)return;
    const dt=Math.min((time-lastTime)/1000||0,.04);lastTime=time;
    pollGamepads();
    const viewRadius=Math.max(canvas.clientWidth,canvas.clientHeight)/(2*camera.zoom)+CHUNK_SIZE*.55;
    ensureChunksAround(camera.x,camera.y,viewRadius);
    refreshActiveChunks(camera.x,camera.y,viewRadius);
    updatePlayerMenuIdle(dt);updatePlayers(dt);updateCamera(dt);updatePartyLocation();draw(time);
    fpsFrames++;fpsTimer+=dt;if(fpsTimer>=.5){fps=Math.round(fpsFrames/fpsTimer);fpsFrames=0;fpsTimer=0;fpsEl.textContent=fps+" FPS";}
    saveTimer+=dt;if(saveTimer>=3){saveTimer=0;saveGame();}
    if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toastEl.classList.remove("show");}
    requestAnimationFrame(loop);
  }
  function start(){if(running)return;running=true;lastTime=performance.now();requestAnimationFrame(loop);}
  function toggleDiagnostics(){diagnostics.classList.toggle("hidden");}
  async function toggleFullscreen(){
    try{if(!document.fullscreenElement)await document.getElementById("game-shell").requestFullscreen();else await document.exitFullscreen();}
    catch(e){showToast("Fullscreen is not available in this browser.");}
  }

  document.addEventListener("click",e=>{if(e.target.closest("button"))playMenuClick();},true);
  if(soundToggle)soundToggle.addEventListener("click",toggleSound);
  continueButton.addEventListener("click",()=>continueAdventure("keyboard1"));
  startButton.addEventListener("click",newGame);
  godModeButton.addEventListener("click",toggleGodMode);
  titleExitButton.addEventListener("click",attemptExitGame);
  if(touchMenu)touchMenu.addEventListener("click",()=>togglePlayerMenu(findPlayer("touch")));
  if(touchStick){
    const updateStick=e=>{
      const rect=touchStick.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
      const max=Math.min(rect.width,rect.height)*.34,dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy),scale=d>max?max/d:1;
      touchInput.x=clamp(dx*scale/max,-1,1);touchInput.y=clamp(dy*scale/max,-1,1);
      touchKnob.style.transform="translate("+touchInput.x*max+"px,"+touchInput.y*max+"px)";
    };
    touchStick.addEventListener("pointerdown",e=>{e.preventDefault();touchInput.pointerId=e.pointerId;touchStick.setPointerCapture(e.pointerId);updateStick(e);});
    touchStick.addEventListener("pointermove",e=>{if(touchInput.pointerId===e.pointerId)updateStick(e);});
    const releaseStick=e=>{if(touchInput.pointerId!==e.pointerId)return;touchInput.pointerId=null;touchInput.x=0;touchInput.y=0;touchKnob.style.transform="translate(0,0)";};
    touchStick.addEventListener("pointerup",releaseStick);touchStick.addEventListener("pointercancel",releaseStick);
  }
  if(touchAbility){
    touchAbility.addEventListener("pointerdown",e=>{e.preventDefault();touchInput.ability=true;touchAbility.setPointerCapture(e.pointerId);});
    const releaseAbility=()=>{touchInput.ability=false;};
    touchAbility.addEventListener("pointerup",releaseAbility);touchAbility.addEventListener("pointercancel",releaseAbility);touchAbility.addEventListener("lostpointercapture",releaseAbility);
  }
  document.getElementById("fullscreen").addEventListener("click",toggleFullscreen);
  document.getElementById("diagnostics-toggle").addEventListener("click",toggleDiagnostics);
  window.addEventListener("keydown",e=>{
    ensureAudio();
    const controls=["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","KeyW","KeyA","KeyS","KeyD","KeyI","KeyJ","KeyK","KeyL","KeyU","KeyT","KeyF","KeyG","KeyH","KeyR","KeyY","KeyV","KeyB","KeyQ","KeyE","KeyN","KeyO","KeyP","KeyZ","KeyX","KeyC","Semicolon","Numpad1","Numpad3","Numpad5","Backspace"];
    if(controls.includes(e.code)||e.code==="Escape")e.preventDefault();
    const wasDown=keys.has(e.code);keys.add(e.code);
    if(e.code==="F3"&&!e.repeat)toggleDiagnostics();
    if(e.code==="F4"&&!e.repeat){showCoordinateGrid=!showCoordinateGrid;showToast("Coordinate grid "+(showCoordinateGrid?"enabled":"hidden"));}
    if(e.code==="KeyG"&&!e.repeat&&welcome.classList.contains("hidden"))toggleGodMode();
    if(!welcome.classList.contains("hidden")){
      if(e.code==="Enter"||e.code==="Space")e.preventDefault();
      if(!wasDown&&(e.code==="ArrowUp"||e.code==="KeyW"))moveTitleFocus(-1);
      if(!wasDown&&(e.code==="ArrowDown"||e.code==="KeyS"))moveTitleFocus(1);
      if(!e.repeat&&(e.code==="Enter"||e.code==="Space"))activateTitleOption("keyboard1");
      if(!e.repeat&&e.code==="Escape"&&titleSettingsOpen)closeTitleSettings();
      return;
    }
    if(e.code==="Enter"&&!e.repeat){
      const p=findPlayer("keyboard1");if(p&&p.menuOpen)activateMenuFocus(p);
    }
    if(e.code==="Escape"&&!e.repeat)togglePlayerMenu(findPlayer("keyboard1"));
    if(e.code==="Backspace"&&!e.repeat)togglePlayerMenu(findPlayer("keyboard2"));
    if(e.code==="KeyY"&&!e.repeat)togglePlayerMenu(findPlayer("keyboard3"));
    if(e.code==="NumpadDecimal"&&!e.repeat)togglePlayerMenu(findPlayer("keyboard4"));
    if((e.code==="Digit2"||e.code==="Digit3"||e.code==="Digit4")&&!e.repeat)joinNextKeyboardPlayer();
    const p1=findPlayer("keyboard1"),p2=findPlayer("keyboard2"),p3=findPlayer("keyboard3"),p4=findPlayer("keyboard4");
    const menuKeys=[["keyboard1",["ArrowUp","ArrowDown","KeyW","KeyS","Space","Escape","Enter"]],["keyboard2",["KeyI","KeyK","KeyU","Backspace"]],["keyboard3",["KeyT","KeyV","KeyR","KeyY"]],["keyboard4",["Numpad8","Numpad2","Numpad0","NumpadDecimal"]]];
    for(const [source,codes] of menuKeys){const player=findPlayer(source);if(player?.menuOpen&&codes.includes(e.code)){if(wakeFadedMenu(player))return;resetPlayerMenuIdle(player);}}
    if(p1?.menuOpen&&!wasDown){
      if(e.code==="ArrowUp"||e.code==="KeyW")moveMenuFocus(p1,-1);
      if(e.code==="ArrowDown"||e.code==="KeyS")moveMenuFocus(p1,1);
      if(e.code==="Space")activateMenuFocus(p1);
    }
    if(p2?.menuOpen&&!wasDown){
      if(e.code==="KeyI")moveMenuFocus(p2,-1);
      if(e.code==="KeyK")moveMenuFocus(p2,1);
      if(e.code==="KeyU")activateMenuFocus(p2);
    }
    if(p3?.menuOpen&&!wasDown){
      if(e.code==="KeyT")moveMenuFocus(p3,-1);
      if(e.code==="KeyV")moveMenuFocus(p3,1);
      if(e.code==="KeyR")activateMenuFocus(p3);
    }
    if(p4?.menuOpen&&!wasDown){
      if(e.code==="Numpad8")moveMenuFocus(p4,-1);
      if(e.code==="Numpad2")moveMenuFocus(p4,1);
      if(e.code==="Numpad0")activateMenuFocus(p4);
    }
  },true);
  window.addEventListener("keyup",e=>keys.delete(e.code),true);
  window.addEventListener("gamepadconnected",e=>showToast("Controller detected: "+e.gamepad.id));
  window.addEventListener("gamepaddisconnected",e=>showToast("Controller disconnected: "+e.gamepad.id));
  document.addEventListener("visibilitychange",()=>{if(document.hidden){keys.clear();touchInput.x=0;touchInput.y=0;touchInput.ability=false;saveGame();}});
  window.addEventListener("pagehide",saveGame);
  window.addEventListener("blur",()=>keys.clear());
  updateMenu();
  syncGodModeButton();
  syncSoundButton();
  try{
    const freshStart=JSON.parse(sessionStorage.getItem("catico.startFresh")||"null");
    if(freshStart){
      sessionStorage.removeItem("catico.startFresh");
      startAdventure(freshStart.source||"keyboard1",Number.isInteger(freshStart.gamepadIndex)?freshStart.gamepadIndex:null);
    }
  }catch(e){}
  if(saveStatus)saveStatus.textContent=isFixedWorldSave?"Atlas loaded":"New atlas";
  ensureChunksAround(WORLD_START.x,WORLD_START.y,CHUNK_SIZE*2);
  refreshActiveChunks(WORLD_START.x,WORLD_START.y,CHUNK_SIZE*2);

  // Keep the loop running so a gamepad can join before anyone uses the keyboard.
  start();
})();