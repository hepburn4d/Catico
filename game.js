(() => {
  "use strict";

  const BUILD_VERSION = "0.8.0";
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
  const addPlayer2Button = document.getElementById("add-player2");
  const buildVersionEl = document.getElementById("build-version");
  buildVersionEl.textContent = "Catico v" + BUILD_VERSION;
  const fpsEl = document.getElementById("fps");
  const toastEl = document.getElementById("toast");
  const joinHintEl = document.getElementById("join-hint");
  const lateKeyboardJoinButton = document.getElementById("join-keyboard-late");
  const TAU = Math.PI * 2;
  const CHUNK_SIZE = 640;
  const WORLD_SAVE_KEY = "catico.world.v1";
  const PROFILE_SAVE_KEY = "catico.profiles.v1";
  function readLocalSave(key){
    try{return JSON.parse(localStorage.getItem(key)||"null");}catch(e){return null;}
  }
  const loadedWorldSave = readLocalSave(WORLD_SAVE_KEY);
  const loadedProfiles = readLocalSave(PROFILE_SAVE_KEY);
  const worldSeed = Number.isInteger(loadedWorldSave?.seed)?loadedWorldSave.seed:Math.floor(Math.random()*0x7fffffff);
  const worldId = loadedWorldSave?.worldId||("catico-"+worldSeed.toString(36));
  const defeatedEnemyIds = new Set(Array.isArray(loadedWorldSave?.defeatedEnemies)?loadedWorldSave.defeatedEnemies:[]);
  const collectedFragmentIds = new Set(Array.isArray(loadedWorldSave?.collectedFragments)?loadedWorldSave.collectedFragments:[]);
  const rescuedCats = new Map(Array.isArray(loadedWorldSave?.rescuedCats)?loadedWorldSave.rescuedCats.filter(v=>v&&typeof v.id==="string"&&typeof v.catId==="string").map(v=>[v.id,v.catId]):[]);
  let jarFragments = Number.isInteger(loadedWorldSave?.fragments)?Math.max(0,loadedWorldSave.fragments):collectedFragmentIds.size;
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
  const discoveredChunks = new Set(Array.isArray(loadedWorldSave?.discoveredChunks)?loadedWorldSave.discoveredChunks:[]);
  let saveTimer = 0;
  let saveToastShown = false;
  const touchInput = {x:0,y:0,ability:false,pointerId:null};
  const chunks = new Map();
  const obstacles = [];
  const enemies = [];
  const pickups = [];
  const projectiles = [];
  const projectileImpacts = [];
  const MAX_PLAYERS = 3;
  const keys = new Set();
  let running = false;
  let lastTime = 0;
  let fpsFrames = 0;
  let fpsTimer = 0;
  let fps = 0;
  let toastTimer = 0;
  let gamepadSnapshot = [];
  let nextPlayerId = 1;


  const players = [];
  const camera = {x:0,y:0,zoom:1};
  const playerColours = ["#f38bb5","#f4c96b","#8fd7d0"];

  function makeEnemy(x,y,kind="possessed-rabbit"){const spec=kind==="possessed-fox"?{hp:2,speed:82,r:15}:kind==="possessed-boar"?{hp:6,speed:39,r:22}:{hp:3,speed:56,r:18};return {x,y,kind,r:spec.r,hp:spec.hp,maxHp:spec.hp,speed:spec.speed,attackTimer:0,flash:0,wanderX:Math.random()*2-1,wanderY:Math.random()*2-1,wanderTimer:1+Math.random()*3};}
  function seededRandom(seed){
    let state=seed>>>0;
    return ()=>{state=(state+0x6D2B79F5)|0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  }
  function chunkSeed(cx,cy){
    let h=worldSeed|0;h=Math.imul(h^Math.imul(cx|0,0x45d9f3b),0x45d9f3b);h=Math.imul(h^Math.imul(cy|0,0x119de1f3),0x45d9f3b);return h|0;
  }
  function ensureChunk(cx,cy){
    const key=cx+","+cy;if(chunks.has(key))return;
    const random=seededRandom(chunkSeed(cx,cy));
    const chunk={obstacles:[],enemies:[],pickups:[]};
    discoveredChunks.add(key);
    const left=cx*CHUNK_SIZE,top=cy*CHUNK_SIZE;
    const obstacleCount=3+Math.floor(random()*3);
    for(let i=0;i<obstacleCount;i++){
      const w=72+Math.floor(random()*92),h=64+Math.floor(random()*100);
      const x=left+48+Math.floor(random()*(CHUNK_SIZE-w-96));
      const y=top+48+Math.floor(random()*(CHUNK_SIZE-h-96));
      if(Math.hypot(x+w/2,y+h/2)<390)continue;
      const candidate={x,y,w,h};
      if(chunk.obstacles.some(o=>x<o.x+o.w+28&&x+w+28>o.x&&y<o.y+o.h+28&&y+h+28>o.y))continue;
      chunk.obstacles.push(candidate);
    }
    const enemyCount=1+Math.floor(random()*2);
    for(let i=0;i<enemyCount;i++){
      const x=left+80+Math.floor(random()*(CHUNK_SIZE-160));
      const y=top+80+Math.floor(random()*(CHUNK_SIZE-160));
      if(Math.hypot(x,y)<520)continue;
      if(chunk.obstacles.some(o=>circleRect(x,y,30,o)))continue;
      const spawnId=key+":"+i;
      if(!defeatedEnemyIds.has(spawnId)){
        const roll=random(),kind=roll<.2?"possessed-fox":roll>.82?"possessed-boar":"possessed-rabbit";
        const enemy=makeEnemy(x,y,kind);enemy.spawnId=spawnId;chunk.enemies.push(enemy);
      }
    }
    const fragmentId=key+":fragment";
    if(random()<.58&&!collectedFragmentIds.has(fragmentId)){
      const px=left+90+Math.floor(random()*(CHUNK_SIZE-180)),py=top+90+Math.floor(random()*(CHUNK_SIZE-180));
      if(!chunk.obstacles.some(o=>circleRect(px,py,18,o)))chunk.pickups.push({id:fragmentId,type:"fragment",x:px,y:py});
    }
    const rescueId=key+":rescue";
    if(random()<.34&&!rescuedCats.has(rescueId)){
      const px=left+90+Math.floor(random()*(CHUNK_SIZE-180)),py=top+90+Math.floor(random()*(CHUNK_SIZE-180));
      const cat=CAT_TYPES[1+Math.floor(random()*(CAT_TYPES.length-1))];
      if(!chunk.obstacles.some(o=>circleRect(px,py,22,o)))chunk.pickups.push({id:rescueId,type:"rescue",catId:cat.id,x:px,y:py});
    }
    chunks.set(key,chunk);
  }
  function ensureChunksAround(x,y,radius){
    const minX=Math.floor((x-radius)/CHUNK_SIZE),maxX=Math.floor((x+radius)/CHUNK_SIZE);
    const minY=Math.floor((y-radius)/CHUNK_SIZE),maxY=Math.floor((y+radius)/CHUNK_SIZE);
    for(let cy=minY;cy<=maxY;cy++)for(let cx=minX;cx<=maxX;cx++)ensureChunk(cx,cy);
  }
  function refreshActiveChunks(x,y,radius){
    obstacles.length=0;enemies.length=0;pickups.length=0;
    const minX=Math.floor((x-radius)/CHUNK_SIZE),maxX=Math.floor((x+radius)/CHUNK_SIZE);
    const minY=Math.floor((y-radius)/CHUNK_SIZE),maxY=Math.floor((y+radius)/CHUNK_SIZE);
    for(let cy=minY;cy<=maxY;cy++)for(let cx=minX;cx<=maxX;cx++){
      const chunk=chunks.get(cx+","+cy);if(!chunk)continue;
      obstacles.push(...chunk.obstacles);enemies.push(...chunk.enemies);pickups.push(...chunk.pickups);
    }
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
    const index=[0,1,2].find(slot=>!players.some(p=>p.slot===slot));
    if(index===undefined)return null;
    const savedProfile=loadedProfiles?.players?.[index]||null;
    const p={id:nextPlayerId++,slot:index,label:"Player "+(index+1),x:Number.isFinite(savedProfile?.x)?savedProfile.x:0,y:Number.isFinite(savedProfile?.y)?savedProfile.y:0,
      vx:0,vy:0,faceX:1,faceY:0,r:15,speed:230,hp:Number.isFinite(savedProfile?.hp)?Math.max(1,Math.min(9,savedProfile.hp)):9,maxHp:9,attackTimer:.2,abilityTimer:0,
      abilityFlash:0,lastAbilityRadius:145,hitTimer:0,source,gamepadIndex,colour:playerColours[index%playerColours.length],
      joined,menuOpen:!joined,menuFocus:savedProfile?.characterSelected?2:0,characterSelected:!!savedProfile?.characterSelected,
      unlockedCats:Array.isArray(savedProfile?.unlockedCats)?savedProfile.unlockedCats.filter(id=>CAT_TYPES.some(c=>c.id===id)):["ginger-tabby"],
      unlockedClasses:Array.isArray(savedProfile?.unlockedClasses)?savedProfile.unlockedClasses.filter(id=>CLASS_TYPES.some(c=>c.id===id)):["sword-shield"],
      selectedCatId:savedProfile?.selectedCatId||"ginger-tabby",selectedClassId:savedProfile?.selectedClassId||"sword-shield",
      hasSavedPosition:Number.isFinite(savedProfile?.x)&&Number.isFinite(savedProfile?.y),difficulty:savedProfile?.difficulty||"normal",
      dropTimer:0,dropFrom:null,
      menuPrevConfirm:false,menuPrevPause:false,menuPrevUp:false,menuPrevDown:false};
    players.push(p);
    unlockClassesForPlayer(p,false);
    updateJoinHint();
    if(joined)showToast(p.label+" joined"+(gamepadIndex===null?" with keyboard":" on controller "+gamepadIndex));
    return p;
  }
  function findPlayer(source){return players.find(p=>p.source===source)||null;}
  function updateJoinHint(){
    if(!joinHintEl)return;
    joinHintEl.classList.toggle("visible",players.length>0&&players.length<MAX_PLAYERS);
  }
  function updateMenu(){
    menuTitle.textContent="Welcome to Catico";
    menuDescription.textContent="Explore to find lost jar fragments and rescue cats. Fragments unlock new classes; rescued cats join your personal roster.";
    startButton.textContent="Join as Player 1";
    addPlayer2Button.textContent="Join on keyboard";
  }
  function createPlayerMenu(player){
    const panel=document.createElement("section");
    panel.className="player-menu corner-"+Math.min(player.slot,2);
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
    panel.append(title,desc,hearts,cat,classButton,drop);
    panel._title=title;panel._catButton=cat;panel._classButton=classButton;panel._dropButton=drop;panel._hearts=hearts;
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
      panel.className="player-menu corner-"+Math.min(p.slot,2);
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
      panel._catButton.style.outline=p.menuFocus===0?"2px solid #fff0a6":"none";
      panel._classButton.style.outline=p.menuFocus===1?"2px solid #fff0a6":"none";
      panel._dropButton.style.outline=p.menuFocus===2?"2px solid #fff0a6":"none";
      panel._dropButton.textContent=p.characterSelected?"Drop into the world":"Choose a cat or class first";
    }
  }
  function openPlayerMenu(player){
    if(!player)return;
    player.joined=false;player.menuOpen=true;player.menuFocus=player.characterSelected?2:0;
    renderPlayerMenus();
    showToast(player.label+" opened their menu");
  }
  function closePlayerMenu(player){
    if(!player||!player.menuOpen||!player.characterSelected)return;
    const others=activePlayers().filter(p=>p!==player);
    unlockClassesForPlayer(player,false);
    const anchorX=others.length?others.reduce((sum,p)=>sum+p.x,0)/others.length:(player.hasSavedPosition?player.x:camera.x);
    const anchorY=others.length?others.reduce((sum,p)=>sum+p.y,0)/others.length:(player.hasSavedPosition?player.y:camera.y);
    const spawn=findSafeSpawn(player,anchorX,anchorY,others);
    player.x=spawn.x;player.y=spawn.y;player.vx=0;player.vy=0;
    player.menuOpen=false;player.joined=true;player.hasSavedPosition=false;
    if(!others.length){camera.x=player.x;camera.y=player.y;camera.zoom=1;}
    const w=canvas.clientWidth,h=canvas.clientHeight;
    player.dropFrom={x:player.slot===1?w-28:28,y:player.slot===2?h-90:88};
    player.dropTimer=.7;
    renderPlayerMenus();
    saveGame();showToast(player.label+" dropped into the adventure!");
  }
  function togglePlayerMenu(player){
    if(!player)return;
    if(player.menuOpen){if(player.characterSelected)closePlayerMenu(player);}
    else openPlayerMenu(player);
  }
  function moveMenuFocus(player,direction){
    if(!player||!player.menuOpen)return;
    player.menuFocus=(player.menuFocus+direction+3)%3;
    renderPlayerMenus();
  }
  function activateMenuFocus(player){
    if(!player||!player.menuOpen)return;
    if(player.menuFocus===0)cycleCat(player);
    else if(player.menuFocus===1)cycleClass(player);
    else closePlayerMenu(player);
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
    const source=["keyboard1","keyboard2","keyboard3"].find(layout=>!players.some(p=>p.source===layout));
    if(!source){showToast("All three keyboard layouts are in use");return null;}
    return joinKeyboardPlayer(source);
  }
  function saveGame(){
    try{
      const world={version:2,worldId,seed:worldSeed,defeatedEnemies:Array.from(defeatedEnemyIds),collectedFragments:Array.from(collectedFragmentIds),rescuedCats:Array.from(rescuedCats,([id,catId])=>({id,catId})),fragments:jarFragments,discoveredChunks:Array.from(discoveredChunks),savedAt:Date.now()};
      const profilePlayers={...(loadedProfiles?.players||{})};
      for(const p of players){
        profilePlayers[p.slot]={x:p.x,y:p.y,hp:p.hp,maxHp:p.maxHp,characterSelected:p.characterSelected,
          unlockedCats:p.unlockedCats,unlockedClasses:p.unlockedClasses,selectedCatId:p.selectedCatId,selectedClassId:p.selectedClassId,
          difficulty:p.difficulty||"normal"};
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
      const item=pickups[i],collector=activePlayers().find(p=>Math.hypot(p.x-item.x,p.y-item.y)<34);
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
  function launchProjectile(player,target,combat){
    projectiles.push({x:player.x+player.faceX*12,y:player.y+player.faceY*12-5,target,targetX:target.x,targetY:target.y,
      speed:combat.projectileSpeed||400,damage:combat.damage*(1+.1*player.bondBonus),kind:combat.projectile,life:2.5});
  }
  function updateProjectiles(dt){
    for(let i=projectiles.length-1;i>=0;i--){
      const shot=projectiles[i],target=shot.target;
      if(target&&target.hp>0){shot.targetX=target.x;shot.targetY=target.y;}
      const dx=shot.targetX-shot.x,dy=shot.targetY-shot.y,d=Math.hypot(dx,dy),step=shot.speed*dt;
      if(d<=step+(target?.r||8)){
        shot.x=shot.targetX;shot.y=shot.targetY;
        if(target&&target.hp>0){damageEnemy(target,shot.damage);projectileImpacts.push({x:shot.x,y:shot.y,kind:shot.kind,life:.24});}
        projectiles.splice(i,1);
      }else if(d>0){shot.x+=dx/d*step;shot.y+=dy/d*step;shot.life-=dt;if(shot.life<=0)projectiles.splice(i,1);}
      else projectiles.splice(i,1);
    }
    for(let i=projectileImpacts.length-1;i>=0;i--){projectileImpacts[i].life-=dt;if(projectileImpacts[i].life<=0)projectileImpacts.splice(i,1);}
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
      &&others.every(other=>Math.hypot(x-other.x,y-other.y)>=player.r+other.r+18)
      &&!enemies.some(enemy=>enemy.hp>0&&Math.hypot(x-enemy.x,y-enemy.y)<player.r+enemy.r+28);
    if(!others.length&&isSafe(anchorX,anchorY))return {x:anchorX,y:anchorY};
    const preferred=player.slot===1?0:player.slot===2?Math.PI/2:Math.PI;
    const radii=[56,80,104,128,160,192,224,256,300,360,420,480];
    for(const radius of radii){
      for(let i=0;i<24;i++){
        const angle=preferred+i*(Math.PI*2/24);
        const x=anchorX+Math.cos(angle)*radius,y=anchorY+Math.sin(angle)*radius;
        if(isSafe(x,y))return {x,y};
      }
    }
    // Very dense terrain is unlikely, but keep expanding rather than dropping a cat into an obstacle.
    for(let radius=540;radius<=1200;radius+=80){
      for(let i=0;i<32;i++){
        const angle=preferred+i*(Math.PI*2/32);
        const x=anchorX+Math.cos(angle)*radius,y=anchorY+Math.sin(angle)*radius;
        if(isSafe(x,y))return {x,y};
      }
    }
    return {x:anchorX+Math.cos(preferred)*1280,y:anchorY+Math.sin(preferred)*1280};
  }
  function moveWithCollision(entity,dx,dy){
    const nx=entity.x+dx;
    if(!collides(nx,entity.y,entity.r))entity.x=nx;
    const ny=entity.y+dy;
    if(!collides(entity.x,ny,entity.r))entity.y=ny;
  }
  function activePlayers(){return players.filter(p=>p.joined);}
  function closestPlayer(x,y){
    let best=null,bestD=Infinity;
    for(const p of activePlayers()){const d=Math.hypot(p.x-x,p.y-y);if(d<bestD){best=p;bestD=d;}}
    return best;
  }
  function getInput(p){
    if(p.source==="keyboard1"){
      const x=(keys.has("ArrowRight")||keys.has("KeyD")?1:0)-(keys.has("ArrowLeft")||keys.has("KeyA")?1:0);
      const y=(keys.has("ArrowDown")||keys.has("KeyS")?1:0)-(keys.has("ArrowUp")||keys.has("KeyW")?1:0);
      return {x,y,ability:keys.has("Space")};
    }
    if(p.source==="keyboard2"){
      const x=(keys.has("KeyL")?1:0)-(keys.has("KeyJ")?1:0);
      const y=(keys.has("KeyK")?1:0)-(keys.has("KeyI")?1:0);
      return {x,y,ability:keys.has("KeyU")};
    }
    if(p.source==="keyboard3"){
      const x=(keys.has("KeyH")?1:0)-(keys.has("KeyF")?1:0);
      const y=(keys.has("KeyG")?1:0)-(keys.has("KeyT")?1:0);
      return {x,y,ability:keys.has("KeyR")};
    }
    if(p.source==="touch")return {x:touchInput.x,y:touchInput.y,ability:touchInput.ability};
    const gp=gamepadSnapshot.find(g=>g&&g.index===p.gamepadIndex);
    if(!gp)return {x:0,y:0,ability:false};
    let x=gp.axes[0]||0,y=gp.axes[1]||0;
    if(Math.abs(x)<.18)x=0;if(Math.abs(y)<.18)y=0;
    if(gp.buttons[14]?.pressed)x=-1;if(gp.buttons[15]?.pressed)x=1;
    if(gp.buttons[12]?.pressed)y=-1;if(gp.buttons[13]?.pressed)y=1;
    return {x:clamp(x,-1,1),y:clamp(y,-1,1),ability:!!gp.buttons[0]?.pressed};
  }

  function updatePlayers(dt){
    const active=activePlayers();
    for(const p of active){
      const nearestAlly=active.filter(other=>other!==p).reduce((best,other)=>Math.min(best,Math.hypot(other.x-p.x,other.y-p.y)),Infinity);
      p.bondBonus=active.length>1?clamp(1-nearestAlly/220,0,1):0;
      const input=getInput(p);
      let x=input.x,y=input.y;
      const length=Math.hypot(x,y);if(length>1){x/=length;y/=length;}
      if(length>.08){p.faceX=x;p.faceY=y;}
      let dx=x*p.speed*dt,dy=y*p.speed*dt;
      // A smooth team tether: only movement away from allies is eased,
      // leaving movement back towards the party completely unrestricted.
      if(active.length>1){
        const others=active.filter(o=>o!==p);
        const centreX=others.reduce((s,o)=>s+o.x,0)/others.length;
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
      moveWithCollision(p,dx,dy);
      p.dropTimer=Math.max(0,p.dropTimer-dt);
      p.attackTimer-=dt;p.abilityTimer-=dt;p.abilityFlash=Math.max(0,p.abilityFlash-dt);p.hitTimer=Math.max(0,p.hitTimer-dt);
      const combat=getClassType(p.selectedClassId);
      if(p.attackTimer<=0){
        const target=enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
        if(target&&Math.hypot(target.x-p.x,target.y-p.y)<combat.range){
          if(combat.projectile)launchProjectile(p,target,combat);
          else damageEnemy(target,combat.damage*(1+.1*p.bondBonus));
          p.attackTimer=combat.interval*(1-.1*p.bondBonus);
          // The visible projectile provides feedback without repeatedly covering the screen with combat toasts.
        }else p.attackTimer=.12;
      }
      if(input.ability&&p.abilityTimer<=0){
        p.abilityTimer=combat.cooldown*(1-.1*p.bondBonus);p.abilityFlash=.32;p.lastAbilityRadius=combat.abilityRadius;
        for(const e of enemies){if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<combat.abilityRadius)damageEnemy(e,combat.abilityDamage*(1+.1*p.bondBonus));}
        showToast(p.label+" used "+combat.name+" power!");
      }
      if(p.hp<=0){p.hp=p.maxHp;p.x=players[0]?.x??0;p.y=players[0]?.y??0;showToast(p.label+" caught their breath and rejoined!");}
    }
    updateProjectiles(dt);
    collectPickups();
    for(const e of enemies){
      if(e.hp<=0)continue;
      e.flash=Math.max(0,e.flash-dt);e.attackTimer-=dt;
      const target=closestPlayer(e.x,e.y);
      const dx=target?target.x-e.x:0,dy=target?target.y-e.y:0,d=target?Math.hypot(dx,dy):Infinity;
      if(target&&d<=900){
        if(d>34){const step=e.speed*dt;const nx=e.x+dx/d*step,ny=e.y+dy/d*step;if(!collides(nx,e.y,e.r))e.x=nx;if(!collides(e.x,ny,e.r))e.y=ny;}
        if(d<39&&e.attackTimer<=0&&target.hitTimer<=0){target.hp--;target.hitTimer=.8;e.attackTimer=1.1;showToast(target.label+" was bonked!");}
      }else{
        e.wanderTimer-=dt;
        if(e.wanderTimer<=0){
          const angle=Math.random()*TAU;e.wanderX=Math.cos(angle);e.wanderY=Math.sin(angle);
          e.wanderTimer=2+Math.random()*3;
        }
        moveWithCollision(e,e.wanderX*18*dt,e.wanderY*18*dt);
      }
    }
  }

  function updateCamera(dt){
    const active=activePlayers();if(!active.length||active.some(p=>p.dropTimer>0))return;
    const cx=active.reduce((s,p)=>s+p.x,0)/active.length;
    const cy=active.reduce((s,p)=>s+p.y,0)/active.length;
    let spread=0;for(const p of active)spread=Math.max(spread,Math.hypot(p.x-cx,p.y-cy));
    const targetZoom=active.length===1?1:clamp(1-spread/1050,.66,1);
    const smooth=1-Math.pow(.001,dt);
    camera.x+=(cx-camera.x)*smooth;camera.y+=(cy-camera.y)*smooth;camera.zoom+=(targetZoom-camera.zoom)*smooth;
    // The world has no outer edge: the camera follows the party freely.
  }

  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    ctx.clearRect(0,0,w,h);ctx.fillStyle="#83c66d";ctx.fillRect(0,0,w,h);
    const zoom=camera.zoom;ctx.save();ctx.translate(w/2,h/2);ctx.scale(zoom,zoom);ctx.translate(-camera.x,-camera.y);
    ctx.fillStyle="#8dcc75";
    const left=Math.floor((camera.x-w/(2*zoom))/48)*48-48;
    const right=camera.x+w/(2*zoom)+48,top=Math.floor((camera.y-h/(2*zoom))/48)*48-48,bottom=camera.y+h/(2*zoom)+48;
    ctx.strokeStyle="#6fb65e55";ctx.lineWidth=1;
    for(let x=left;x<=right;x+=48){ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();}
    for(let y=top;y<=bottom;y+=48){ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();}
    for(const o of obstacles){
      ctx.fillStyle="#397c4c";ctx.fillRect(o.x,o.y,o.w,o.h);
      ctx.fillStyle="#58a45a";ctx.fillRect(o.x+7,o.y+7,o.w-14,o.h-14);
      ctx.fillStyle="#a6d37a";ctx.fillRect(o.x+12,o.y+12,Math.max(10,o.w-24),7);
    }
    for(const item of pickups){
      if(item.type==="fragment"){
        ctx.fillStyle="#f5d46d";ctx.beginPath();ctx.moveTo(item.x,item.y-14);ctx.lineTo(item.x+10,item.y);ctx.lineTo(item.x,item.y+14);ctx.lineTo(item.x-10,item.y);ctx.closePath();ctx.fill();ctx.strokeStyle="#fff2b0";ctx.stroke();
      }else{
        ctx.fillStyle="#d8b99a";ctx.beginPath();ctx.arc(item.x,item.y,13,0,TAU);ctx.fill();
        ctx.fillStyle="#59483e";ctx.fillRect(item.x-8,item.y-4,4,4);ctx.fillRect(item.x+4,item.y-4,4,4);
        ctx.fillStyle="#d8b99a";ctx.beginPath();ctx.moveTo(item.x-10,item.y-7);ctx.lineTo(item.x-8,item.y-20);ctx.lineTo(item.x,item.y-10);ctx.fill();ctx.beginPath();ctx.moveTo(item.x+10,item.y-7);ctx.lineTo(item.x+8,item.y-20);ctx.lineTo(item.x,item.y-10);ctx.fill();
      }
    }
    for(const e of enemies){
      if(e.hp<=0)continue;
      ctx.fillStyle=e.flash>0?"#fff0b0":e.kind==="possessed-fox"?"#d98a45":e.kind==="possessed-boar"?"#846d72":"#d9534f";ctx.fillRect(e.x-e.r,e.y-e.r,e.r*2,e.r*2);
      ctx.fillStyle="#522f37";ctx.fillRect(e.x-7,e.y-4,4,4);ctx.fillRect(e.x+3,e.y-4,4,4);
      if(e.kind==="possessed-fox"){
        ctx.fillStyle="#a85e34";ctx.beginPath();ctx.moveTo(e.x-e.r+2,e.y-e.r+5);ctx.lineTo(e.x-e.r+5,e.y-e.r-10);ctx.lineTo(e.x-1,e.y-e.r+4);ctx.fill();
        ctx.beginPath();ctx.moveTo(e.x+e.r-2,e.y-e.r+5);ctx.lineTo(e.x+e.r-5,e.y-e.r-10);ctx.lineTo(e.x+1,e.y-e.r+4);ctx.fill();
      }else if(e.kind==="possessed-boar"){
        ctx.fillStyle="#f0e0bf";ctx.beginPath();ctx.moveTo(e.x-12,e.y+5);ctx.lineTo(e.x-18,e.y+14);ctx.lineTo(e.x-7,e.y+10);ctx.fill();
        ctx.beginPath();ctx.moveTo(e.x+12,e.y+5);ctx.lineTo(e.x+18,e.y+14);ctx.lineTo(e.x+7,e.y+10);ctx.fill();
      }
      ctx.fillStyle="#24352c";ctx.fillRect(e.x-19,e.y-29,38,5);
      ctx.fillStyle="#f4c96b";ctx.fillRect(e.x-19,e.y-29,38*(e.hp/e.maxHp),5);
    }
    for(const shot of projectiles){
      ctx.save();
      if(shot.kind==="arrow"){
        const target=shot.target,angle=Math.atan2((target&&target.hp>0?target.y:shot.targetY)-shot.y,(target&&target.hp>0?target.x:shot.targetX)-shot.x);
        ctx.translate(shot.x,shot.y);ctx.rotate(angle);ctx.strokeStyle="#f5e5b1";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(8,0);ctx.stroke();
        ctx.fillStyle="#fff0a6";ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(4,-4);ctx.lineTo(4,4);ctx.closePath();ctx.fill();
      }else{
        ctx.fillStyle="#b9a2ff";ctx.strokeStyle="#f2eaff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(shot.x,shot.y,7,0,TAU);ctx.fill();ctx.stroke();
        ctx.fillStyle="#f5eaff";ctx.beginPath();ctx.arc(shot.x-2,shot.y-2,2,0,TAU);ctx.fill();
      }
      ctx.restore();
    }
    for(const burst of projectileImpacts){
      const t=1-burst.life/.24;ctx.strokeStyle=burst.kind==="orb"?"#d8c8ff":"#fff0a6";ctx.lineWidth=3*(1-t)+1;ctx.beginPath();ctx.arc(burst.x,burst.y,5+t*13,0,TAU);ctx.stroke();
    }
    for(const p of activePlayers()){
      if(p.dropTimer>0)continue;
      ctx.fillStyle="#315d42";ctx.beginPath();ctx.ellipse(p.x,p.y+17,18,7,0,0,TAU);ctx.fill();
      ctx.fillStyle=p.hitTimer>0?"#ffffff":getCatType(p.selectedCatId).colour;ctx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2);
      ctx.fillStyle="#604d43";ctx.fillRect(p.x-10,p.y-10,7,7);ctx.fillRect(p.x+4,p.y-10,7,7);
      if(p.abilityFlash>0){ctx.strokeStyle="#fff0a6";ctx.lineWidth=5;ctx.beginPath();ctx.arc(p.x,p.y,p.lastAbilityRadius*(1-p.abilityFlash/.32),0,TAU);ctx.stroke();}
      ctx.fillStyle="#203b35";ctx.fillRect(p.x-20,p.y-32,40,5);ctx.fillStyle="#ef8c9b";ctx.fillRect(p.x-20,p.y-32,40*(p.hp/p.maxHp),5);
      ctx.fillStyle="#26362c";ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.fillText(p.label,p.x,p.y-40);
    }
    ctx.restore();
    // Personal HUDs stay anchored to each player's joining corner.
    const progressX=Math.max(12,(w-162)/2);ctx.fillStyle="#142622dd";ctx.fillRect(progressX,62,162,42);ctx.fillStyle="#fff0d9";ctx.font="bold 12px system-ui";ctx.textAlign="left";ctx.fillText("Jar fragments: "+jarFragments,progressX+10,79);ctx.fillText("Cats rescued: "+rescuedCats.size,progressX+10,94);
    const active=activePlayers();ctx.font="bold 12px system-ui";ctx.textAlign="left";
    active.forEach(p=>{
      const x=p.slot===1?w-158:12;
      const y=p.slot===2?h-58:66;
      ctx.fillStyle="#142622dd";ctx.fillRect(x,y,146,40);
      ctx.fillStyle=p.colour;ctx.fillRect(x+8,y+9,8,22);
      ctx.fillStyle="#fff0d9";ctx.fillText(p.label,x+23,y+16);
      ctx.fillStyle="#f38b9b";ctx.fillText("♥ ".repeat(p.hp)+"♡ ".repeat(Math.max(0,p.maxHp-p.hp)),x+23,y+31);
    });
    // A newly selected cat visibly drops in from the same corner as its menu.
    for(const p of active){
      if(p.dropTimer<=0||!p.dropFrom)continue;
      const t=1-p.dropTimer/.7,ease=1-Math.pow(1-t,3);
      const targetX=w/2+(p.x-camera.x)*camera.zoom;
      const targetY=h/2+(p.y-camera.y)*camera.zoom;
      const x=p.dropFrom.x+(targetX-p.dropFrom.x)*ease;
      const y=p.dropFrom.y+(targetY-p.dropFrom.y)*ease-24*Math.sin(t*Math.PI);
      ctx.fillStyle="#315d4288";ctx.beginPath();ctx.ellipse(x,y+18,18,7,0,0,TAU);ctx.fill();
      ctx.fillStyle=getCatType(p.selectedCatId).colour;ctx.fillRect(x-15,y-15,30,30);
      ctx.fillStyle="#604d43";ctx.fillRect(x-10,y-10,7,7);ctx.fillRect(x+4,y-10,7,7);
      ctx.fillStyle="#26362c";ctx.fillRect(x-5,y+2,10,3);
    }
    if(!active.length){ctx.fillStyle="#142622aa";ctx.fillRect(0,0,w,h);}
    renderTouchControls();
  }

  function pollGamepads(){
    const pads=Array.from(navigator.getGamepads?navigator.getGamepads():[]);
    gamepadSnapshot=pads;
    const assigned=new Set(players.filter(p=>p.source==="gamepad").map(p=>p.gamepadIndex));
    const justJoined=new Set();
    for(const gp of pads){
      if(!gp||assigned.has(gp.index))continue;
      const pressed=gp.buttons.some(b=>b&&b.pressed);
      if(pressed&&players.length<MAX_PLAYERS){
        const p=makePlayer("gamepad",gp.index,false);
        p.menuOpen=true;p.menuPrevConfirm=!!gp.buttons[0]?.pressed;p.menuPrevPause=!!gp.buttons[9]?.pressed;
        assigned.add(gp.index);justJoined.add(p.id);
        welcome.classList.add("hidden");renderPlayerMenus();
        showToast(p.label+" joined — choose your cat");
      }
    }
    for(const p of players.filter(p=>p.source==="gamepad")){
      const gp=pads.find(g=>g&&g.index===p.gamepadIndex);
      if(!gp||justJoined.has(p.id))continue;
      const confirm=!!gp.buttons[0]?.pressed;
      const pause=!!gp.buttons[9]?.pressed;
      const up=!!gp.buttons[12]?.pressed;
      const down=!!gp.buttons[13]?.pressed;
      if(p.menuOpen){
        if(up&&!p.menuPrevUp)moveMenuFocus(p,-1);
        if(down&&!p.menuPrevDown)moveMenuFocus(p,1);
        if(confirm&&!p.menuPrevConfirm)activateMenuFocus(p);
      }
      if(pause&&!p.menuPrevPause)togglePlayerMenu(p);
      p.menuPrevConfirm=confirm;p.menuPrevPause=pause;p.menuPrevUp=up;p.menuPrevDown=down;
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
    const viewRadius=Math.max(canvas.clientWidth,canvas.clientHeight)/(2*camera.zoom)+CHUNK_SIZE;
    ensureChunksAround(camera.x,camera.y,viewRadius);
    refreshActiveChunks(camera.x,camera.y,viewRadius);
    updatePlayers(dt);updateCamera(dt);draw();
    fpsFrames++;fpsTimer+=dt;if(fpsTimer>=.5){fps=Math.round(fpsFrames/fpsTimer);fpsFrames=0;fpsTimer=0;fpsEl.textContent=fps+" FPS";}
    saveTimer+=dt;if(saveTimer>=3){saveTimer=0;saveGame();}
    if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toastEl.classList.remove("show");}
    requestAnimationFrame(loop);
  }
  function start(){if(running)return;running=true;lastTime=performance.now();requestAnimationFrame(loop);}
  function toggleDiagnostics(){diagnostics.classList.toggle("hidden");}

  startButton.addEventListener("click",()=>joinKeyboardPlayer("keyboard1"));
  const touchJoinButton=document.getElementById("touch-join");
  if(touchJoinButton)touchJoinButton.addEventListener("click",()=>joinKeyboardPlayer("touch"));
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
  addPlayer2Button.addEventListener("click",joinNextKeyboardPlayer);
  if(lateKeyboardJoinButton)lateKeyboardJoinButton.addEventListener("click",joinNextKeyboardPlayer);
  document.getElementById("fullscreen").addEventListener("click",async()=>{
    try{if(!document.fullscreenElement)await document.getElementById("game-shell").requestFullscreen();else await document.exitFullscreen();}catch(e){showToast("Fullscreen is not available in this browser.");}
  });
  document.getElementById("diagnostics-toggle").addEventListener("click",toggleDiagnostics);
  window.addEventListener("keydown",e=>{
    const controls=["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","KeyW","KeyA","KeyS","KeyD","KeyI","KeyJ","KeyK","KeyL","KeyU","KeyT","KeyF","KeyG","KeyH","KeyR","KeyY","Backspace"];
    if(controls.includes(e.code)||e.code==="Escape")e.preventDefault();
    const wasDown=keys.has(e.code);keys.add(e.code);
    if(e.code==="F3"&&!e.repeat)toggleDiagnostics();
    if(e.code==="Enter"&&!e.repeat){
      if(!welcome.classList.contains("hidden"))joinKeyboardPlayer("keyboard1");
      else {const p=findPlayer("keyboard1");if(p&&p.menuOpen)activateMenuFocus(p);}
    }
    if(e.code==="Escape"&&!e.repeat)togglePlayerMenu(findPlayer("keyboard1"));
    if(e.code==="Backspace"&&!e.repeat)togglePlayerMenu(findPlayer("keyboard2"));
    if(e.code==="KeyY"&&!e.repeat)togglePlayerMenu(findPlayer("keyboard3"));
    if((e.code==="Digit2"||e.code==="Digit3")&&!e.repeat)joinNextKeyboardPlayer();
    const p1=findPlayer("keyboard1"),p2=findPlayer("keyboard2"),p3=findPlayer("keyboard3");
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
      if(e.code==="KeyG")moveMenuFocus(p3,1);
      if(e.code==="KeyR")activateMenuFocus(p3);
    }
  },true);
  window.addEventListener("keyup",e=>keys.delete(e.code),true);
  window.addEventListener("gamepadconnected",e=>showToast("Controller detected: "+e.gamepad.id));
  window.addEventListener("gamepaddisconnected",e=>showToast("Controller disconnected: "+e.gamepad.id));
  document.addEventListener("visibilitychange",()=>{if(document.hidden){keys.clear();touchInput.x=0;touchInput.y=0;touchInput.ability=false;saveGame();}});
  window.addEventListener("pagehide",saveGame);
  window.addEventListener("blur",()=>keys.clear());
  updateMenu();
  if(saveStatus)saveStatus.textContent=loadedWorldSave?"World loaded":"New world";

  // Keep the loop running so a gamepad can join before anyone uses the keyboard.
  start();
})();