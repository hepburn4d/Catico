/* Catico authored archipelago atlas.
   Coordinates are normalised longitude/latitude: x wraps east-west, y runs north-south.
   The atlas remains 163,840 × 81,920 world units. Pawhaven is centred on the original
   starting coordinate; island and zone metadata is deliberately separate from terrain. */
window.CATICO_WORLD = {
  land: [
    // Golden Sands Isle.
    [[.04,.24],[.10,.16],[.19,.13],[.27,.18],[.32,.27],[.30,.37],[.24,.43],[.19,.52],[.11,.49],[.06,.39]],
    // Gloomwater Isle.
    [[.29,.53],[.36,.50],[.40,.56],[.39,.68],[.35,.80],[.30,.84],[.27,.72],[.28,.62]],
    // Frostpaw Isle.
    [[.43,.20],[.52,.15],[.61,.17],[.67,.23],[.65,.32],[.59,.38],[.54,.36],[.50,.43],[.44,.37]],
    // Pawhaven Isle. The original starting coordinate and approximate 30k × 25k footprint are retained.
    [[.49,.45],[.505,.438],[.522,.428],[.543,.423],[.56,.425],[.574,.418],[.592,.428],
     [.609,.439],[.628,.451],[.642,.466],[.651,.484],[.659,.504],[.664,.525],[.659,.545],
     [.665,.563],[.654,.582],[.649,.601],[.644,.616],[.646,.64],[.638,.659],[.626,.678],
     [.61,.696],[.588,.708],[.568,.712],[.55,.706],[.537,.691],[.519,.681],[.503,.665],[.491,.645],
     [.481,.624],[.475,.603],[.468,.58],[.474,.558],[.466,.538],[.474,.518],[.47,.498],
     [.478,.477],[.482,.46]],
    // Emberclaw Isle.
    [[.70,.20],[.79,.16],[.89,.20],[.95,.29],[.92,.39],[.85,.44],[.78,.40],[.72,.34]],
    // Forgotten Isle.
    [[.70,.55],[.78,.49],[.88,.52],[.95,.60],[.91,.72],[.84,.77],[.77,.71],[.72,.65]],
    // Southreach Keys.
    [[.10,.68],[.17,.64],[.22,.69],[.23,.77],[.18,.83],[.12,.80]],
    // Northern ice-island chain replaces the former continuous ice shelf.
    [[.035,.035],[.075,.025],[.112,.045],[.125,.083],[.098,.112],[.055,.105],[.025,.075]],
    [[.255,.035],[.292,.018],[.33,.03],[.35,.068],[.326,.105],[.282,.102],[.25,.071]],
    [[.485,.025],[.525,.018],[.558,.04],[.57,.078],[.54,.108],[.5,.098],[.475,.063]],
    [[.715,.032],[.755,.018],[.79,.035],[.81,.075],[.78,.108],[.735,.102],[.705,.068]],
    [[.91,.035],[.95,.025],[.982,.052],[.975,.092],[.94,.112],[.905,.085]],
    // Southern ice-island chain.
    [[.045,.925],[.08,.895],[.125,.91],[.15,.95],[.12,.98],[.07,.975],[.035,.95]],
    [[.285,.925],[.325,.9],[.365,.918],[.38,.955],[.35,.985],[.305,.978],[.275,.95]],
    [[.525,.925],[.565,.9],[.605,.92],[.62,.958],[.59,.985],[.545,.98],[.515,.95]],
    [[.765,.925],[.805,.9],[.845,.92],[.86,.958],[.83,.985],[.785,.98],[.755,.95]],
    // Gullrock Islet sits just off Pawhaven's eastern coast.
    [[.672,.501],[.684,.493],[.698,.504],[.704,.522],[.692,.539],[.678,.535],[.669,.518]]
  ],
  mountains: [
    [[.20,.25],[.27,.23],[.30,.29],[.28,.36],[.23,.39],[.19,.33]],
    [[.50,.20],[.57,.19],[.61,.25],[.59,.31],[.54,.34],[.50,.28]],
    [[.78,.25],[.86,.23],[.89,.29],[.86,.35],[.81,.36],[.77,.31]],
    // A compact rocky ridge in Northwatch Hills; it does not divide the home island.
    [[.535,.428],[.554,.422],[.573,.431],[.579,.447],[.565,.459],[.545,.454],[.532,.441]],
    [[.80,.57],[.87,.56],[.90,.63],[.86,.69],[.82,.68],[.78,.62]]
  ],
  deserts: [
    [[.12,.40],[.19,.39],[.23,.44],[.21,.49],[.15,.50],[.11,.46]],
    [[.73,.36],[.81,.35],[.86,.40],[.83,.45],[.76,.44]]
  ],
  forests: [
    [[.08,.29],[.15,.24],[.19,.29],[.18,.37],[.12,.40],[.08,.35]],
    [[.33,.57],[.38,.55],[.40,.62],[.37,.69],[.33,.66]],
    [[.62,.25],[.68,.24],[.70,.30],[.67,.36],[.62,.34]],
    [[.86,.62],[.92,.60],[.94,.67],[.90,.72],[.86,.69]],
    // Mushroomwood: compact woodland north-west of Whiskerwick.
    [[.476,.463],[.489,.449],[.505,.458],[.512,.476],[.504,.493],[.489,.501],[.477,.488]]
  ],
  rivers: [
    [[.25,.30],[.23,.34],[.21,.38],[.19,.42],[.17,.45]],
    [[.56,.25],[.57,.31],[.58,.36],[.59,.42],[.60,.48]],
    [[.83,.29],[.84,.34],[.85,.39],[.87,.43]],
    // A small stream through Pawhaven's southern woodland edge.
    [[.585,.574],[.568,.594],[.551,.615],[.535,.637],[.516,.654]]
  ],
  islands: [
    {id:"golden-sands",name:"Golden Sands Isle",landIndices:[0],access:"sailing"},
    {id:"gloomwater",name:"Gloomwater Isle",landIndices:[1],access:"sailing"},
    {id:"frostpaw",name:"Frostpaw Isle",landIndices:[2],access:"sailing"},
    {id:"pawhaven",name:"Pawhaven Isle",landIndices:[3],access:"walking"},
    {id:"emberclaw",name:"Emberclaw Isle",landIndices:[4],access:"sailing"},
    {id:"forgotten-isle",name:"Forgotten Isle",landIndices:[5],access:"sailing"},
    {id:"southreach-keys",name:"Southreach Keys",landIndices:[6],access:"sailing"},
    {id:"northwind-keys",name:"Northwind Keys",landIndices:[7,8,9,10,11],access:"sailing"},
    {id:"southern-ice-reach",name:"Southern Ice Reach",landIndices:[12,13,14,15],access:"sailing"},
    {id:"gullrock",name:"Gullrock Islet",landIndices:[16],access:"sailing"}
  ],
  zones: [
    {id:"whiskerwick",islandId:"pawhaven",name:"Whiskerwick Village",
      polygon:[[.493,.486],[.511,.478],[.53,.485],[.539,.503],[.535,.535],[.52,.55],[.499,.545],[.488,.526]]},
    {id:"mushroomwood",islandId:"pawhaven",name:"Mushroomwood",
      polygon:[[.468,.451],[.49,.438],[.516,.45],[.526,.475],[.514,.501],[.494,.516],[.473,.501],[.462,.478]]},
    {id:"northwatch-hills",islandId:"pawhaven",name:"Northwatch Hills",
      polygon:[[.508,.421],[.543,.414],[.576,.416],[.598,.431],[.593,.462],[.57,.48],[.539,.469],[.515,.456]]},
    {id:"lighthouse-headland",islandId:"pawhaven",name:"Lighthouse Headland",
      polygon:[[.615,.505],[.645,.505],[.663,.52],[.663,.55],[.65,.572],[.628,.565],[.612,.54]]},
    {id:"sunwhisker-meadows",islandId:"pawhaven",name:"Sunwhisker Meadows",
      polygon:[[.526,.472],[.565,.458],[.613,.464],[.645,.49],[.651,.527],[.632,.563],[.601,.581],[.567,.567],[.539,.545],[.522,.513]]},
    {id:"pawprint-coast",islandId:"pawhaven",name:"Pawprint Coast",
      polygon:[[.548,.574],[.58,.565],[.615,.57],[.65,.581],[.66,.608],[.646,.64],[.638,.659],[.626,.678],[.61,.696],[.588,.695],[.558,.685],[.535,.655],[.526,.622]]}
  ],
  landmarks: [
    {id:"whiskerwick-square",name:"Whiskerwick Village",kind:"village",x:83722,y:42189,mapMarker:"village"},
    {id:"hollowroot-burrow",name:"Hollowroot Burrow",kind:"dungeon",x:80118,y:39649,zoneId:"mushroomwood"},
    {id:"northwatch-lookout",name:"Northwatch Lookout",kind:"viewpoint",x:92569,y:36454,zoneId:"northwatch-hills"},
    {id:"old-lighthouse",name:"The Old Lighthouse",kind:"landmark",x:105677,y:43418,zoneId:"lighthouse-headland",mapMarker:"landmark"},
    {id:"shipwreck-cove",name:"Shipwreck Cove",kind:"story-location",x:99942,y:55296,zoneId:"pawprint-coast",hidden:true},
    {id:"gullrock-islet",name:"Gullrock Islet",kind:"islet",x:112230,y:42800,hidden:true}
  ],
  features: [
    {id:"atlas-fragment-01",type:"fragment",x:31360,y:23680},
    {id:"atlas-fragment-02",type:"fragment",x:56960,y:44160},
    {id:"atlas-fragment-03",type:"fragment",x:83840,y:24960},
    {id:"atlas-fragment-04",type:"fragment",x:103040,y:53120},
    {id:"atlas-fragment-05",type:"fragment",x:136320,y:30080},
    {id:"atlas-fragment-06",type:"fragment",x:147840,y:58240},
    {id:"atlas-rescue-01",type:"rescue",catId:"tuxedo",x:35200,y:37760},
    {id:"atlas-rescue-02",type:"rescue",catId:"calico",x:59520,y:62080},
    {id:"atlas-rescue-03",type:"rescue",catId:"black-cat",x:95360,y:36480},
    {id:"atlas-rescue-04",type:"rescue",catId:"siamese",x:122240,y:45440},
    {id:"atlas-enemy-01",type:"enemy",kind:"possessed-rabbit",x:24960,y:30080},
    {id:"atlas-enemy-02",type:"enemy",kind:"possessed-fox",x:49280,y:56960},
    {id:"atlas-enemy-03",type:"enemy",kind:"possessed-boar",x:77440,y:27520},
    {id:"atlas-enemy-04",type:"enemy",kind:"possessed-rabbit",x:104320,y:40320},
    {id:"atlas-enemy-05",type:"enemy",kind:"possessed-fox",x:145280,y:48000}
  ]
};

// Give every authored island a fractured, fault-cut silhouette. Each original edge is
// split into short angular facets; the modest offsets preserve the established landmass
// footprint and keep authored zones, landmarks and encounters in place.
(function fractureIslandCoasts(){
  function hash(a,b){let n=(Math.imul(a+17,0x45d9f3b)^Math.imul(b+31,0x119de1f3))>>>0;n^=n>>>16;n=Math.imul(n,0x45d9f3b);n^=n>>>16;return (n>>>0)/4294967296;}
  window.CATICO_WORLD.land=window.CATICO_WORLD.land.map((polygon,polyIndex)=>{
    const centre=polygon.reduce((p,v)=>[p[0]+v[0]/polygon.length,p[1]+v[1]/polygon.length],[0,0]);
    const result=[];
    for(let i=0;i<polygon.length;i++){
      const a=polygon[i],b=polygon[(i+1)%polygon.length];
      result.push(a);
      for(let step=1;step<=2;step++){
        const t=step/3,mx=a[0]+(b[0]-a[0])*t,my=a[1]+(b[1]-a[1])*t;
        let nx=-(b[1]-a[1]),ny=b[0]-a[0],length=Math.hypot(nx,ny)||1;nx/=length;ny/=length;
        const radial=(mx-centre[0])*nx+(my-centre[1])*ny;
        if(radial<0){nx=-nx;ny=-ny;}
        const sign=hash(polyIndex,i*3+step)>.48?1:-1;
        const amount=(.00065+hash(i+polyIndex*19,step)*.00125)*sign;
        result.push([mx+nx*amount,my+ny*amount]);
      }
    }
    return result;
  });
})();
