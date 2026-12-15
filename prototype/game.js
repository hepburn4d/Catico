(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  const welcome = document.getElementById("welcome");
  const diagnostics = document.getElementById("diagnostics");
  const gamepadsEl = document.getElementById("gamepads");
  const playerListEl = document.getElementById("player-list");
  const fpsEl = document.getElementById("fps");
  const toastEl = document.getElementById("toast");
  const TAU = Math.PI * 2;
  const WORLD = { width: 1800, height: 1200 };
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

  const obstacles = [
    {x:260,y:190,w:150,h:90},{x:610,y:120,w:90,h:190},{x:980,y:210,w:190,h:85},
    {x:1390,y:150,w:110,h:160},{x:180,y:590,w:110,h:180},{x:520,y:760,w:210,h:90},
    {x:900,y:600,w:100,h:210},{x:1260,y:780,w:180,h:100},{x:1510,y:560,w:100,h:180},
    {x:760,y:980,w:150,h:70},{x:1100,y:1040,w:90,h:70}
  ];
  const players = [];
  const enemies = [
    makeEnemy(520,390),makeEnemy(1050,470),makeEnemy(1430,900),
    makeEnemy(360,940),makeEnemy(1160,300),makeEnemy(820,350)
  ];
  const camera = {x:WORLD.width/2,y:WORLD.height/2,zoom:1};
  const playerColours = ["#f38bb5","#f4c96b","#8fd7d0"];

  function makeEnemy(x,y){return {x,y,r:18,hp:3,maxHp:3,speed:56,attackTimer:0,flash:0};}
  function makePlayer(source, gamepadIndex=null){
    const index=players.length;
    const p={id:nextPlayerId++,label:"Player "+(index+1),x:WORLD.width/2+(index-1)*54,y:WORLD.height/2,
      vx:0,vy:0,faceX:1,faceY:0,r:15,speed:230,hp:5,maxHp:5,attackTimer:.2,abilityTimer:0,
      abilityFlash:0,hitTimer:0,source,gamepadIndex,colour:playerColours[index],joined:true};
    players.push(p);
    showToast(p.label+" joined"+(gamepadIndex===null?" with keyboard":" on controller "+gamepadIndex));
    welcome.classList.add("hidden");
    return p;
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
  function moveWithCollision(entity,dx,dy){
    const nx=clamp(entity.x+dx,entity.r,WORLD.width-entity.r);
    if(!collides(nx,entity.y,entity.r))entity.x=nx;
    const ny=clamp(entity.y+dy,entity.r,WORLD.height-entity.r);
    if(!collides(entity.x,ny,entity.r))entity.y=ny;
  }
  function activePlayers(){return players.filter(p=>p.joined);}
  function closestPlayer(x,y){
    let best=null,bestD=Infinity;
    for(const p of activePlayers()){const d=Math.hypot(p.x-x,p.y-y);if(d<bestD){best=p;bestD=d;}}
    return best;
  }
  function getInput(p){
    if(p.source==="keyboard"){
      let x=(keys.has("ArrowRight")||keys.has("KeyD")?1:0)-(keys.has("ArrowLeft")||keys.has("KeyA")?1:0);
      let y=(keys.has("ArrowDown")||keys.has("KeyS")?1:0)-(keys.has("ArrowUp")||keys.has("KeyW")?1:0);
      return {x,y,ability:keys.has("Space")};
    }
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
      const input=getInput(p);
      let x=input.x,y=input.y;
      const length=Math.hypot(x,y);if(length>1){x/=length;y/=length;}
      if(length>.08){p.faceX=x;p.faceY=y;}
      let dx=x*p.speed*dt,dy=y*p.speed*dt;
      // Keep the party together without making brief separation feel punishing.
      if(active.length>1){
        const others=active.filter(o=>o!==p);
        const centreX=others.reduce((s,o)=>s+o.x,0)/others.length;
        const centreY=others.reduce((s,o)=>s+o.y,0)/others.length;
        const nextD=Math.hypot(p.x+dx-centreX,p.y+dy-centreY);
        if(nextD>620){const currentD=Math.hypot(p.x-centreX,p.y-centreY);if(nextD>currentD){dx*=.12;dy*=.12;}}
      }
      moveWithCollision(p,dx,dy);
      p.attackTimer-=dt;p.abilityTimer-=dt;p.abilityFlash=Math.max(0,p.abilityFlash-dt);p.hitTimer=Math.max(0,p.hitTimer-dt);
      if(p.attackTimer<=0){
        const target=enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
        if(target&&Math.hypot(target.x-p.x,target.y-p.y)<105){
          target.hp--;target.flash=.18;p.attackTimer=.72;
          showToast(p.label+" auto-attacked!");
        }else p.attackTimer=.12;
      }
      if(input.ability&&p.abilityTimer<=0){
        p.abilityTimer=3.2;p.abilityFlash=.32;
        for(const e of enemies){if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<145){e.hp-=2;e.flash=.3;}}
        showToast(p.label+" used a paw-power burst!");
      }
      if(p.hp<=0){p.hp=p.maxHp;p.x=WORLD.width/2;p.y=WORLD.height/2;showToast(p.label+" caught their breath and rejoined!");}
    }
    for(const e of enemies){
      if(e.hp<=0)continue;
      e.flash=Math.max(0,e.flash-dt);e.attackTimer-=dt;
      const target=closestPlayer(e.x,e.y);if(!target)continue;
      const dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy)||1;
      if(d>34){const step=e.speed*dt;const nx=e.x+dx/d*step,ny=e.y+dy/d*step;if(!collides(nx,e.y,e.r))e.x=nx;if(!collides(e.x,ny,e.r))e.y=ny;}
      if(d<39&&e.attackTimer<=0&&target.hitTimer<=0){target.hp--;target.hitTimer=.8;e.attackTimer=1.1;showToast(target.label+" was bonked!");}
    }
  }

  function updateCamera(dt){
    const active=activePlayers();if(!active.length)return;
    const cx=active.reduce((s,p)=>s+p.x,0)/active.length;
    const cy=active.reduce((s,p)=>s+p.y,0)/active.length;
    let spread=0;for(const p of active)spread=Math.max(spread,Math.hypot(p.x-cx,p.y-cy));
    const targetZoom=active.length===1?1:clamp(1-spread/1050,.66,1);
    const smooth=1-Math.pow(.001,dt);
    camera.x+=(cx-camera.x)*smooth;camera.y+=(cy-camera.y)*smooth;camera.zoom+=(targetZoom-camera.zoom)*smooth;
    const vw=canvas.clientWidth/camera.zoom,vh=canvas.clientHeight/camera.zoom;
    camera.x=clamp(camera.x,vw/2,WORLD.width-vw/2);camera.y=clamp(camera.y,vh/2,WORLD.height-vh/2);
  }

  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    ctx.clearRect(0,0,w,h);ctx.fillStyle="#83c66d";ctx.fillRect(0,0,w,h);
    const zoom=camera.zoom;ctx.save();ctx.translate(w/2,h/2);ctx.scale(zoom,zoom);ctx.translate(-camera.x,-camera.y);
    ctx.fillStyle="#8dcc75";ctx.fillRect(0,0,WORLD.width,WORLD.height);
    // Subtle ground grid makes movement and camera response easier to judge.
    ctx.strokeStyle="#6fb65e55";ctx.lineWidth=1;
    for(let x=0;x<=WORLD.width;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,WORLD.height);ctx.stroke();}
    for(let y=0;y<=WORLD.height;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(WORLD.width,y);ctx.stroke();}
    ctx.strokeStyle="#d9e8a766";ctx.lineWidth=5;ctx.strokeRect(0,0,WORLD.width,WORLD.height);
    for(const o of obstacles){
      ctx.fillStyle="#397c4c";ctx.fillRect(o.x,o.y,o.w,o.h);
      ctx.fillStyle="#58a45a";ctx.fillRect(o.x+7,o.y+7,o.w-14,o.h-14);
      ctx.fillStyle="#a6d37a";ctx.fillRect(o.x+12,o.y+12,Math.max(10,o.w-24),7);
    }
    for(const e of enemies){
      if(e.hp<=0)continue;
      ctx.fillStyle=e.flash>0?"#fff0b0":"#d9534f";ctx.fillRect(e.x-e.r,e.y-e.r,e.r*2,e.r*2);
      ctx.fillStyle="#522f37";ctx.fillRect(e.x-7,e.y-4,4,4);ctx.fillRect(e.x+3,e.y-4,4,4);
      ctx.fillStyle="#24352c";ctx.fillRect(e.x-19,e.y-29,38,5);
      ctx.fillStyle="#f4c96b";ctx.fillRect(e.x-19,e.y-29,38*(e.hp/e.maxHp),5);
    }
    for(const p of activePlayers()){
      ctx.fillStyle="#315d42";ctx.beginPath();ctx.ellipse(p.x,p.y+17,18,7,0,0,TAU);ctx.fill();
      ctx.fillStyle=p.hitTimer>0?"#ffffff":p.colour;ctx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2);
      ctx.fillStyle="#604d43";ctx.fillRect(p.x-10,p.y-10,7,7);ctx.fillRect(p.x+4,p.y-10,7,7);
      ctx.fillStyle="#26362c";ctx.beginPath();ctx.moveTo(p.x+p.faceX*23,p.y+p.faceY*23);ctx.lineTo(p.x+p.faceX*9-p.faceY*6,p.y+p.faceY*9+p.faceX*6);ctx.lineTo(p.x+p.faceX*9+p.faceY*6,p.y+p.faceY*9-p.faceX*6);ctx.closePath();ctx.fill();
      if(p.abilityFlash>0){ctx.strokeStyle="#fff0a6";ctx.lineWidth=5;ctx.beginPath();ctx.arc(p.x,p.y,145*(1-p.abilityFlash/.32),0,TAU);ctx.stroke();}
      ctx.fillStyle="#203b35";ctx.fillRect(p.x-20,p.y-32,40,5);ctx.fillStyle="#ef8c9b";ctx.fillRect(p.x-20,p.y-32,40*(p.hp/p.maxHp),5);
      ctx.fillStyle="#26362c";ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.fillText(p.label,p.x,p.y-40);
    }
    ctx.restore();
    // Compact player HUD
    const active=activePlayers();ctx.textAlign="left";ctx.font="bold 12px system-ui";
    active.forEach((p,i)=>{const x=14+i*150;ctx.fillStyle="#142622cc";ctx.fillRect(x,h-70,140,42);ctx.fillStyle=p.colour;ctx.fillRect(x+9,h-59,9,22);ctx.fillStyle="#fff0d9";ctx.fillText(p.label+"  ♥ "+p.hp+"/"+p.maxHp,x+25,h-43);});
    if(!active.length){ctx.fillStyle="#142622aa";ctx.fillRect(0,0,w,h);}
  }

  function pollGamepads(){
    const pads=Array.from(navigator.getGamepads?navigator.getGamepads():[]);
    gamepadSnapshot=pads;
    const assigned=new Set(players.filter(p=>p.source==="gamepad"&&p.joined).map(p=>p.gamepadIndex));
    for(const gp of pads){
      if(!gp||assigned.has(gp.index))continue;
      const pressed=gp.buttons.some(b=>b&&b.pressed);
      if(pressed&&players.length<MAX_PLAYERS){
        makePlayer("gamepad",gp.index);assigned.add(gp.index);
      }
    }
    renderDiagnostics(pads);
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
    players.forEach(p=>{const row=document.createElement("div");row.className="player-row";row.innerHTML="<strong>"+p.label+"</strong> — "+(p.source==="keyboard"?"Keyboard":("Gamepad index "+p.gamepadIndex))+" · "+p.hp+"/"+p.maxHp+" hearts";playerListEl.appendChild(row);});
  }

  function loop(time){
    if(!running)return;
    const dt=Math.min((time-lastTime)/1000||0,.04);lastTime=time;
    pollGamepads();updatePlayers(dt);updateCamera(dt);draw();
    fpsFrames++;fpsTimer+=dt;if(fpsTimer>=.5){fps=Math.round(fpsFrames/fpsTimer);fpsFrames=0;fpsTimer=0;fpsEl.textContent=fps+" FPS";}
    if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toastEl.classList.remove("show");}
    requestAnimationFrame(loop);
  }
  function start(){if(running)return;running=true;lastTime=performance.now();requestAnimationFrame(loop);}
  function toggleDiagnostics(){diagnostics.classList.toggle("hidden");}

  document.getElementById("start").addEventListener("click",()=>{if(!players.length)makePlayer("keyboard");start();});
  document.getElementById("fullscreen").addEventListener("click",async()=>{
    try{if(!document.fullscreenElement)await document.getElementById("game-shell").requestFullscreen();else await document.exitFullscreen();}catch(e){showToast("Fullscreen is not available in this browser.");}
  });
  document.getElementById("diagnostics-toggle").addEventListener("click",toggleDiagnostics);
  window.addEventListener("keydown",e=>{
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();
    keys.add(e.code);
    if(e.code==="KeyD"&&!e.repeat)toggleDiagnostics();
    if(e.code==="Enter"&&!e.repeat&&!players.length){makePlayer("keyboard");start();}
  });
  window.addEventListener("keyup",e=>keys.delete(e.code));
  window.addEventListener("gamepadconnected",e=>showToast("Controller detected: "+e.gamepad.id));
  window.addEventListener("gamepaddisconnected",e=>showToast("Controller disconnected: "+e.gamepad.id));
  document.addEventListener("visibilitychange",()=>{if(document.hidden){keys.clear();}});
  window.addEventListener("blur",()=>keys.clear());

  // Draw a static arena behind the join screen; the simulation starts when the first player joins.
  draw();
})();