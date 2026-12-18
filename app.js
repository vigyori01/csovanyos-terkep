'use strict';
{
/* ====== alapok ====== */
const AREAS=DATA.areas;
let AREA_ID=null,AREA=null,SEGS=[],ROUTES={},ORDER={},PTS=[],RAILS=[],MEAD=[];
function setAreaData(id){AREA_ID=AREAS[id]?id:Object.keys(AREAS)[0];AREA=AREAS[AREA_ID];({SEGS,ROUTES,ORDER}=AREA);PTS=AREA.PTS||[];RAILS=AREA.RAILS||[];MEAD=AREA.MEAD||[];}
const C={K:'#1a5fc8',Z:'#20893a',P:'#d12b20',S:'#e2ab00'};
const LINE0={K:'#1a5fc8',Z:'#20893a',P:'#d12b20',S:'#e2ab00'};
const PISTE={b:'#1a5fc8',r:'#d12b20',k:'#17201b'};
const lc=s=>!s?'#4d5550':s[0]==='@'?(PISTE[s[1]]||'#4d5550'):s==='^'?'#0f7a52':s==='~'?'#e07a10':(LINE0[s[0]]||'#4d5550');
const dashOf=s=>s==='-'?'6 6':s==='?'?'1 7':s==='~'?'2 7':null;
const $=id=>document.getElementById(id);
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function dm(a,b){const k=Math.cos((a[0]+b[0])/2*Math.PI/180);return 6371000*Math.PI/180*Math.hypot((b[1]-a[1])*k,b[0]-a[0]);}
function toast(t,ms=2600){const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>el.hidden=true,ms);}
const fmtD=m=>m<950?Math.round(m/10)*10+' m':(m/1000).toFixed(m<9950?1:0).replace('.',',')+' km';

/* ====== turistajelzés-jelvények ====== */
function badge(sym){
  const c=C[sym[0]],sh=sym.slice(1);
  let fg='';
  if(sym==='-')return '<svg viewBox="0 0 40 40"><rect x="1.5" y="1.5" width="37" height="37" rx="5" fill="#eef0ed" stroke="#9aa39d" stroke-width="1.5"/><path d="M8 20h24" stroke="#4d5550" stroke-width="4" stroke-dasharray="5 4" stroke-linecap="round"/></svg>';
  if(sym==='?')return '<svg viewBox="0 0 40 40"><rect x="1.5" y="1.5" width="37" height="37" rx="5" fill="#eef0ed" stroke="#9aa39d" stroke-width="1.5"/><text x="20" y="28" text-anchor="middle" font-size="22" font-weight="800" fill="#4d5550" font-family="system-ui,sans-serif">?</text></svg>';
  if(sym[0]==='@'){const col=PISTE[sym[1]]||'#4d5550',ref=sym.slice(2).replace(/[<&>]/g,'');return `<svg viewBox="0 0 40 40"><rect x="1.5" y="1.5" width="37" height="37" rx="8" fill="${col}"/><text x="20" y="${ref.length>2?26:28}" text-anchor="middle" font-size="${ref.length>2?14:19}" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">${ref||'⛷'}</text></svg>`;}
  if(sym==='^')return '<svg viewBox="0 0 40 40"><rect x="1.5" y="1.5" width="37" height="37" rx="5" fill="#e3f3ea" stroke="#0f7a52" stroke-width="2"/><path d="M20 8 30 20h-6v12h-8V20h-6z" fill="#0f7a52"/></svg>';
  if(sym==='~')return '<svg viewBox="0 0 40 40"><rect x="1.5" y="1.5" width="37" height="37" rx="5" fill="#fff4e6" stroke="#e07a10" stroke-width="2"/><path d="M20 7 34 32H6z" fill="#e07a10"/><rect x="18.5" y="15" width="3" height="9" fill="#fff"/><rect x="18.5" y="26" width="3" height="3" fill="#fff"/></svg>';
  if(!c)return badge('-');
  if(sh==='')fg=`<rect x="1.5" y="13.5" width="37" height="13" fill="${c}"/>`;
  else if(sh==='+')fg=`<rect x="15" y="6" width="10" height="28" fill="${c}"/><rect x="6" y="15" width="28" height="10" fill="${c}"/>`;
  else if(sh==='4')fg=`<rect x="11" y="11" width="18" height="18" fill="${c}"/>`;
  else if(sh==='3')fg=`<polygon points="20,8 33,31 7,31" fill="${c}"/>`;
  else if(sh==='q')fg=`<circle cx="20" cy="20" r="10" fill="${c}"/>`;
  else if(sh==='L')fg=`<path d="M11 8h7v17h11v7H11z" fill="${c}"/>`;
  else fg=`<text x="20" y="29" text-anchor="middle" font-size="24" font-weight="900" fill="${c}" font-family="system-ui,sans-serif">${sh.replace(/[<&>]/g,'')}</text>`;
  return `<svg viewBox="0 0 40 40"><rect x="1.5" y="1.5" width="37" height="37" rx="4" fill="#fff" stroke="#9aa39d" stroke-width="1.5"/>${fg}</svg>`;
}
function symName(sym){
  if(sym==='-')return 'Jelöletlen út';
  if(sym==='?')return 'Bizonytalan nyomvonal';
  if(sym[0]==='@')return ({b:'Kék',r:'Piros',k:'Fekete'}[sym[1]]||'')+' pálya'+(sym.length>2?' ('+sym.slice(2)+')':'');
  if(sym==='^')return 'Jelölt skitúra-nyomvonal';
  if(sym==='~')return 'Jelöletlen terep – tájékozódj!';
  const col={K:'kék',Z:'zöld',P:'piros',S:'sárga'}[sym[0]]||'';
  const sh=sym.slice(1);
  const nm={'':'sáv','+':'kereszt','4':'négyzet','3':'háromszög','q':'kör','L':'rom (L)','X':'X – síút','T':'tanösvény (T)','M':'Mária-út (M)'}[sh]||sh;
  const code=sym[0]+({'':'','+':'+','4':'□','3':'▲','q':'●','L':'▙','X':' X'}[sh]??sh);
  return col.charAt(0).toUpperCase()+col.slice(1)+' '+nm+' ('+code.trim()+')';
}

/* ====== térkép ====== */
const LAYERS={
  topo:L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxZoom:17,maxNativeZoom:17,attribution:'© OpenStreetMap, SRTM | OpenTopoMap'}),
  carto:L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',{maxZoom:19,subdomains:'abcd',attribution:'© OpenStreetMap © CARTO'}),
  osm:L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'})
};
const LNAMES={topo:'OpenTopoMap',carto:'CARTO Voyager',osm:'OSM standard'};
const wmt=L.tileLayer('https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png',{maxZoom:18,opacity:.75,attribution:'Waymarked Trails'});
const map=L.map('map',{zoomControl:false,maxZoom:18,attributionControl:true}).setView([47.947,18.975],13);
let curLayer=store.get('layer','topo');if(!LAYERS[curLayer])curLayer='topo';LAYERS[curLayer].addTo(map);
if(store.get('wmt',false))wmt.addTo(map);
L.control.scale({imperial:false,position:'topleft'}).addTo(map);
const areaLayer=L.layerGroup().addTo(map);let baseLines=[];
function drawArea(){
areaLayer.clearLayers();
MEAD.forEach(m=>L.polygon(m,{color:'#5f9b3a',weight:1,fillColor:'#a6d27a',fillOpacity:.3,interactive:false}).addTo(areaLayer));
RAILS.forEach(r=>L.polyline(r,{color:'#8a5a2b',weight:2,dashArray:'3 4',opacity:.6,interactive:false}).addTo(areaLayer));
baseLines=SEGS.map(s=>L.polyline(s.e.map(q=>[q[0],q[1]]),{color:lc(s.sym),weight:3.5,opacity:.55,dashArray:dashOf(s.sym),interactive:false}).addTo(map));
PTS.forEach(([n,la,lo,d,dir])=>{
  const cm=L.circleMarker([la,lo],{radius:5,color:'#17201b',weight:1.5,fillColor:'#fff',fillOpacity:1,bubblingMouseEvents:false}).addTo(areaLayer);
  cm.bindTooltip(n,{permanent:true,direction:dir,offset:dir==='left'?[-6,0]:dir==='right'?[6,0]:dir==='top'?[0,-6]:[0,6],className:'lbl2'});
  cm.on('click',()=>{if(PLAN.on)planAdd([la,lo],n);else toast(n+(d?' – '+d:''));});
});
}
function switchArea(id,fit=true){
  baseLines.forEach(l=>map.removeLayer(l));
  if(PLAN.on)planEnd();
  setAreaData(id);store.set('area',AREA_ID);NET=null;netLoading=null;
  PLAN.wps=store.get('planWps_'+AREA_ID,[]);
  drawArea();setRoute(null,false,false);
  if(fit)map.fitBounds(L.latLngBounds(SEGS.flatMap(s=>s.e.map(q=>[q[0],q[1]]))),{padding:[30,30]});
}
const routeLayer=L.layerGroup().addTo(map);
const planLayer=L.layerGroup().addTo(map);

/* ====== útvonalak ====== */
let ROUTE=null; /* {id,name,pts:[{lat,lon,z,sym,note,lab,d}],len} */
function buildDescribed(id){
  const segs=ORDER[id].map(k=>SEGS.find(s=>s.k===k));let raw=[];
  segs.forEach((s,si)=>{let e=s.e.slice();
    if(raw.length){const last=raw[raw.length-1];if(dm(last,e[e.length-1])<dm(last,e[0]))e.reverse();}
    else if(segs.length>1){const nx=segs[1].e;const dn=q=>Math.min(dm(q,nx[0]),dm(q,nx[nx.length-1]));if(dn(e[0])<dn(e[e.length-1]))e.reverse();}
    e.forEach((q,i)=>{if(raw.length&&i===0&&dm(raw[raw.length-1],q)<2)return;raw.push([q[0],q[1],q[2],s]);});});
  if((AREA.rev||[]).includes(id))raw.reverse();
  return finishRoute(id,ROUTES[id][0],raw.map(q=>({lat:q[0],lon:q[1],z:q[2],sym:q[3].sym,note:q[3].note,lab:q[3].lab})));
}
function finishRoute(id,name,pts){
  let d=0;pts.forEach((p,i)=>{if(i)d+=dm([pts[i-1].lat,pts[i-1].lon],[p.lat,p.lon]);p.d=d;});
  const hasZ=pts.every(p=>p.z!=null);
  if(hasZ){const sm=pts.map((p,i)=>{const w=pts.slice(Math.max(0,i-2),i+3);return w.reduce((a,b)=>a+b.z,0)/w.length;});
    let up=0;for(let i=pts.length-1;i>0;i--){const dz=sm[i]-sm[i-1];if(dz>0)up+=dz;pts[i-1].upLeft=up;}pts[pts.length-1].upLeft=0;}
  return {id,name,pts,len:d,hasZ};
}
function drawRoute(){
  routeLayer.clearLayers();
  baseLines.forEach(l=>{if(ROUTE){if(map.hasLayer(l))map.removeLayer(l);}else if(!map.hasLayer(l))l.addTo(map);});
  if(!ROUTE)return;
  const P=ROUTE.pts;
  L.polyline(P.map(p=>[p.lat,p.lon]),{color:'#fff',weight:10,opacity:.95,interactive:false}).addTo(routeLayer);
  let run=[P[0]];
  const flush=()=>{if(run.length>1){const s=run[run.length-1].sym;L.polyline(run.map(p=>[p.lat,p.lon]),{color:lc(s),weight:6,dashArray:s==='-'?'9 7':s==='?'?'1 9':s==='~'?'3 9':null,lineCap:'round',interactive:false}).addTo(routeLayer);}};
  for(let i=1;i<P.length;i++){if(P[i].sym!==run[run.length-1].sym&&run.length>1){flush();run=[P[i-1]];}run.push(P[i]);}flush();
  const arrowAt=[];for(let d=400;d<ROUTE.len;d+=600)arrowAt.push(d);
  arrowAt.forEach(d=>{const i=P.findIndex(p=>p.d>=d);if(i<1)return;const a=P[i-1],b=P[i];
    const ang=Math.atan2((b.lon-a.lon)*Math.cos(a.lat*Math.PI/180),b.lat-a.lat)*180/Math.PI;
    L.marker([b.lat,b.lon],{interactive:false,icon:L.divIcon({className:'',iconSize:[16,16],iconAnchor:[8,8],html:`<svg width="16" height="16" viewBox="0 0 16 16" style="transform:rotate(${ang}deg)"><path d="M8 2 13 12 8 9.5 3 12z" fill="#17201b" stroke="#fff" stroke-width="1.2"/></svg>`})}).addTo(routeLayer);});
  L.circleMarker([P[0].lat,P[0].lon],{radius:7,color:'#fff',weight:2.5,fillColor:'#20893a',fillOpacity:1,interactive:false}).addTo(routeLayer);
  L.circleMarker([P[P.length-1].lat,P[P.length-1].lon],{radius:7,color:'#fff',weight:2.5,fillColor:'#c62f1f',fillOpacity:1,interactive:false}).addTo(routeLayer);
}
function setRoute(r,fit=true,save=true){
  ROUTE=r;snapIdx=0;$('routeName').textContent=AREA.short+' · '+(r?r.name:'Szabad mód');
  $('routeDot').style.background=r?(r.id==='plan'?'#b0258a':ROUTES[r.id][1]):'#c9cfc6';
  $('rtitle').hidden=!r;if(r){$('rtName').textContent=r.name;$('rtSub').textContent=(r.id==='plan'?'Saját útvonal':'Leírt útvonal')+' · '+fmtD(r.len);}
  if(save)store.set('route_'+AREA_ID,r?(r.id==='plan'?'plan':r.id):null);
  drawRoute();drawProfile();updateNav();
  if(r&&fit)map.fitBounds(L.latLngBounds(r.pts.map(p=>[p.lat,p.lon])),{padding:[40,40]});
}

/* ====== helymeghatározás ====== */
let ME=null,meMarker=null,accCircle=null,watchId=null,follow=false;
const meIcon=L.divIcon({className:'',html:'<div class="me"></div>',iconSize:[20,20],iconAnchor:[10,10]});
function startGeo(){
  if(!('geolocation' in navigator)){toast('Ez a böngésző nem támogatja a helymeghatározást.');return;}
  if(watchId!=null)return;
  toast('Helyzet keresése…');
  watchId=navigator.geolocation.watchPosition(onPos,err=>{
    const m={1:'A helyhozzáférés le van tiltva. Engedélyezd a böngésző beállításaiban!',2:'Nem sikerült meghatározni a helyzetet.',3:'A helymeghatározás túl sokáig tartott.'}[err.code]||'Helymeghatározási hiba.';
    if(err.code===1||!ME)toast(m,4500);if(err.code===1){navigator.geolocation.clearWatch(watchId);watchId=null;setFollow(false);}
  },{enableHighAccuracy:true,maximumAge:3000,timeout:30000});
}
function onPos(pos){
  const first=!ME;
  ME={lat:pos.coords.latitude,lon:pos.coords.longitude,acc:pos.coords.accuracy||30};
  const ll=[ME.lat,ME.lon];
  if(!meMarker){accCircle=L.circle(ll,{radius:ME.acc,color:'#1f6fd1',weight:1,fillOpacity:.12,interactive:false}).addTo(map);meMarker=L.marker(ll,{icon:meIcon,interactive:false,zIndexOffset:2000}).addTo(map);}
  else{meMarker.setLatLng(ll);accCircle.setLatLng(ll).setRadius(ME.acc);}
  if(first&&!NET)loadNet().then(updateNav).catch(()=>{});
  if(follow)map.setView(ll,first?Math.max(map.getZoom(),15):map.getZoom(),{animate:!first});
  updateNav();
}
function setFollow(on){follow=on;$('btnLocate').classList.toggle('follow',on);if(on&&ME)map.setView([ME.lat,ME.lon],Math.max(map.getZoom(),15));}
$('btnLocate').onclick=()=>{startGeo();setFollow(true);};
map.on('dragstart',()=>{if(follow)setFollow(false);});

/* ====== navigáció ====== */
let snapIdx=0;
function project(q,a,b){const k=Math.cos(q[0]*Math.PI/180);const ax=a.lon*k,ay=a.lat,bx=b.lon*k,by=b.lat,px=q[1]*k,py=q[0];const dx=bx-ax,dy=by-ay;const L2=dx*dx+dy*dy||1e-14;const t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/L2));return {t,dist:Math.hypot(px-ax-t*dx,py-ay-t*dy)*111320,lat:a.lat+(b.lat-a.lat)*t,lon:a.lon+(b.lon-a.lon)*t};}
function snap(q){
  const P=ROUTE.pts;let best=null;
  const scan=(i0,i1)=>{for(let i=Math.max(0,i0);i<Math.min(P.length-1,i1);i++){const r=project(q,P[i],P[i+1]);if(!best||r.dist<best.dist)best={...r,i};}};
  scan(snapIdx-15,snapIdx+120);
  if(!best||best.dist>60){const local=best;best=null;scan(0,P.length);if(local&&local.dist<=best.dist+25)best=local;}
  snapIdx=best.i;best.prog=P[best.i].d+best.t*(P[best.i+1].d-P[best.i].d);return best;
}
function bearingTxt(a,b){const y=(b[1]-a[1])*Math.cos(a[0]*Math.PI/180),x=b[0]-a[0];let deg=(Math.atan2(y,x)*180/Math.PI+360)%360;return ['É','ÉK','K','DK','D','DNy','Ny','ÉNy'][Math.round(deg/45)%8];}
function nextChange(i,cur){
  const P=ROUTE.pts;
  for(let j=i+1;j<P.length;j++){if(P[j].sym===cur&&P[j].lab!==P[j-1].lab&&P[j].note)return {j,sym:P[j].sym,note:P[j].note,d:P[j-1].d};if(P[j].sym!==cur){
    let k=j;while(k<P.length&&P[k].sym===P[j].sym)k++;const runLen=(P[Math.min(k,P.length-1)].d-P[j-1].d);
    if(runLen<50&&k<P.length){cur=cur;j=k-1;continue;}
    return {j,sym:P[j].sym,note:P[j].note,d:P[j-1].d};}}
  return null;
}
function nearbyMarks(q){
  const found=new Map();
  if(NET){for(let i=0;i<NET.X.length;i++){if(Math.abs(NET.X[i]-q[0])>0.0006||Math.abs(NET.Y[i]-q[1])>0.0009)continue;const d=dm(q,[NET.X[i],NET.Y[i]]);if(d>45)continue;for(const e of NET.adj[i])if(e[3]&&(!found.has(e[3])||found.get(e[3])>d))found.set(e[3],d);}}
  else SEGS.forEach(s=>{if(s.sym==='-'||s.sym==='?')return;for(let i=1;i<s.e.length;i++){const d=segDist(q,s.e[i-1],s.e[i]);if(d<45){if(!found.has(s.sym)||found.get(s.sym)>d)found.set(s.sym,d);}}});
  return [...found.entries()].sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
}
function updateNav(){
  const off=$('offBanner'),nx=$('next'),st=$('stats'),nb=$('nearby');
  off.hidden=true;nx.hidden=true;nb.hidden=true;st.innerHTML='';
  if(!ROUTE){
    $('nowBadge').innerHTML=badge('-');
    if(!ME){$('nowName').textContent='Szabad mód';$('nowNote').textContent='Koppints a helymeghatározás gombra, vagy válassz útvonalat fent.';}
    else{const ms=nearbyMarks([ME.lat,ME.lon]);
      if(ms.length){$('nowBadge').innerHTML=badge(ms[0]);$('nowName').textContent=symName(ms[0]);$('nowNote').textContent=ms.length>1?'Itt több jelzés is fut:':'A legközelebbi jelzett út (45 m-en belül).';
        if(ms.length>1){nb.hidden=false;nb.innerHTML=ms.slice(1,6).map(s=>`<span class="chip"><span class="badge">${badge(s)}</span>${symName(s)}</span>`).join('');}}
      else{$('nowName').textContent='Nincs jelzett út a közelben';$('nowNote').textContent=NET?'45 m-en belül nincs jelzett turistaút.':'Csak a leírt útvonalakat vizsgálom – a tervezőben letöltött OSM-hálózattal minden jelzést látnék.';}
      st.innerHTML=`<span>Pontosság: <b>±${Math.round(ME.acc)} m</b></span>`;}
    setProfMarker(null);fitSheet();return;
  }
  const P=ROUTE.pts;
  if(!ME){const p=P[0];$('nowBadge').innerHTML=badge(p.sym);$('nowName').textContent=symName(p.sym);$('nowNote').textContent='Indulás: '+(p.lab||'')+(p.note?' – '+p.note:'');
    st.innerHTML=`<span>Hossz: <b>${fmtD(ROUTE.len)}</b></span>`+(ROUTE.hasZ?`<span>Emelkedés: <b>${Math.round(P[0].upLeft||0)} m</b></span>`:'');
    const ch=nextChange(0,p.sym);if(ch){nx.hidden=false;$('nextBadge').innerHTML=badge(ch.sym);$('nextDist').textContent=fmtD(ch.d)+' után:';$('nextName').textContent=symName(ch.sym);}
    setProfMarker(null);fitSheet();return;}
  const s=snap([ME.lat,ME.lon]);const p=P[s.t>.5?s.i+1:s.i];const cur=P[s.i].sym;
  const lim=Math.max(40,Math.min(ME.acc,80));
  if(s.dist>lim){off.hidden=false;off.textContent=`Letértél az útvonalról: ${fmtD(s.dist)} – az útvonal ${bearingTxt([ME.lat,ME.lon],[s.lat,s.lon])} felé van.`;}
  $('nowBadge').innerHTML=badge(cur);$('nowName').textContent=symName(cur);$('nowNote').textContent=P[s.i].note||P[s.i].lab||'';
  const ch=nextChange(s.i,cur),left=ROUTE.len-s.prog;
  if(ch){nx.hidden=false;$('nextBadge').innerHTML=badge(ch.sym);$('nextDist').textContent=fmtD(Math.max(0,ch.d-s.prog))+' múlva:';$('nextName').textContent=symName(ch.sym)+(ch.note?' – '+ch.note:'');}
  else if(left<40){nx.hidden=false;$('nextBadge').innerHTML='';$('nextDist').textContent='Megérkeztél!';$('nextName').textContent=P[P.length-1].lab||'';}
  st.innerHTML=`<span>Hátra: <b>${fmtD(left)}</b></span>`+(ROUTE.hasZ?`<span>Még fel: <b>${Math.round(p.upLeft||0)} m</b></span><span>Magasság: <b>${Math.round(p.z)} m</b></span>`:'')+`<span>±${Math.round(ME.acc)} m</span>`;
  setProfMarker(s.prog);fitSheet();
}
function fitSheet(){requestAnimationFrame(()=>{const h=$('sheet').offsetHeight;document.documentElement.style.setProperty('--sheetH',(innerWidth>=760?0:h)+'px');map.invalidateSize();});}

/* ====== magassági profil ====== */
const psvg=$('psvg');let PX=null;
function drawProfile(){
  const box=$('prof');if(!ROUTE||!ROUTE.hasZ){box.hidden=true;PX=null;fitSheet();return;}
  box.hidden=false;const W=psvg.clientWidth,H=psvg.clientHeight;if(!W){requestAnimationFrame(drawProfile);return;}
  const P=ROUTE.pts,zs=P.map(p=>p.z),mn=Math.min(...zs),mx=Math.max(...zs);
  const lo=Math.floor((mn-10)/50)*50,hi=Math.ceil((mx+10)/50)*50,ml=34,mr=6,mt=4,mb=16,iw=W-ml-mr,ih=H-mt-mb;
  const X=d=>ml+d/ROUTE.len*iw,Y=z=>mt+(hi-z)/(hi-lo)*ih;PX={X,Y,mt,ih};
  let g='';const step=(hi-lo)>300?100:50;
  for(let z=lo;z<=hi;z+=step)g+=`<line x1="${ml}" x2="${W-mr}" y1="${Y(z)}" y2="${Y(z)}" stroke="#e7ebe6"/><text x="${ml-4}" y="${Y(z)+4}" text-anchor="end" font-size="10" fill="#7a847e">${z}</text>`;
  const ks=ROUTE.len>6000?2000:1000;for(let d=0;d<=ROUTE.len;d+=ks)g+=`<text x="${X(d)}" y="${H-3}" text-anchor="middle" font-size="10" fill="#7a847e">${d/1000} km</text>`;
  let run=[P[0]];const flush=()=>{if(run.length<2)return;const c=lc(run[run.length-1].sym);const a=run.map(p=>X(p.d).toFixed(1)+','+Y(p.z).toFixed(1)).join(' ');
    g+=`<polygon points="${X(run[0].d).toFixed(1)},${Y(lo)} ${a} ${X(run[run.length-1].d).toFixed(1)},${Y(lo)}" fill="${c}" fill-opacity=".15"/><polyline points="${a}" fill="none" stroke="${c}" stroke-width="2"/>`;};
  for(let i=1;i<P.length;i++){if(P[i].sym!==run[run.length-1].sym&&run.length>1){flush();run=[P[i-1]];}run.push(P[i]);}flush();
  psvg.innerHTML=g+`<line id="pm" y1="${mt}" y2="${mt+ih}" stroke="#1f6fd1" stroke-width="2" visibility="hidden"/>`;
  fitSheet();
}
function setProfMarker(d){const l=psvg.querySelector('#pm');if(!l||!PX)return;if(d==null){l.setAttribute('visibility','hidden');return;}const x=PX.X(d);l.setAttribute('x1',x);l.setAttribute('x2',x);l.setAttribute('visibility','visible');}
new ResizeObserver(()=>{if(ROUTE)drawProfile();}).observe($('prof'));

/* ====== modális ablakok ====== */
function openModal(title,html){$('mTitle').textContent=title;$('mBody').innerHTML=html;$('modal').hidden=false;}
$('mClose').onclick=()=>$('modal').hidden=true;
$('modal').onclick=e=>{if(e.target.id==='modal')$('modal').hidden=true;};
function routeMenu(){
  const cur=ROUTE?ROUTE.id:null;
  let h='<div class="sec">Terület</div><div class="lay">'+Object.entries(AREAS).map(([k,a])=>`<button data-area="${k}" class="${k===AREA_ID?'on':''}">${a.name}</button>`).join('')+'</div>';
  if(AREA.info){h+='<details class="ainfo"><summary>Szabályok és lavinahelyzet – '+AREA.name+'</summary><ul>'+AREA.info.rules.map(x=>'<li>'+x+'</li>').join('')+'</ul><p>'+AREA.info.links.map(([l,u])=>`<a href="${u}" target="_blank" rel="noopener">${l}</a>`).join(' · ')+'</p></details>';}
  h+='<div class="sec">Saját útvonal</div>';
  h+=`<button class="ritem" data-r="planNew"><span class="badges"><span class="badge">${badge('-')}</span></span><span>Új útvonal tervezése<small>Pontok összekötése a saját sorrendedben</small></span></button>`;
  if(PLAN.wps.length>1)h+=`<button class="ritem${cur==='plan'?' on':''}" data-r="plan"><span class="badges"><span class="badge">${badge('Z')}</span></span><span>Utolsó saját útvonal<small>${PLAN.wps.map(w=>w.name).join(' → ').replace(/[<&>]/g,'')}</small></span></button>`;
  const GROUPS=AREA.groups;
  for(const [gt,ks] of GROUPS){h+=`<div class="sec">${gt}</div>`;
  for(const k of ks){const syms=[...new Set(ORDER[k].map(x=>SEGS.find(s=>s.k===x).sym))];const len=ORDER[k].reduce((a,x)=>a+SEGS.find(s=>s.k===x).len,0);
    h+=`<button class="ritem${cur===k?' on':''}" data-r="${k}"><span class="badges">${syms.slice(0,3).map(s=>`<span class="badge">${badge(s)}</span>`).join('')}</span><span>${ROUTES[k][0]}<small>kb. ${fmtD(len)}</small></span></button>`;}}
  h+=`<button class="ritem${!cur?' on':''}" data-r="none"><span class="badges"></span><span>Szabad mód<small>Csak a helyzetem és a közeli jelzések</small></span></button>`;
  openModal('Útvonal választása',h);
  $('mBody').querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>{$('modal').hidden=true;if(b.dataset.area!==AREA_ID){switchArea(b.dataset.area);toast(AREA.name+' – válassz útvonalat!');setTimeout(routeMenu,400);}});
  $('mBody').querySelectorAll('.ritem').forEach(b=>b.onclick=()=>{const r=b.dataset.r;$('modal').hidden=true;
    if(r==='none')setRoute(null);else if(r==='planNew')planStart();else if(r==='plan')planBuildRoute(true);else setRoute(buildDescribed(r));});
}
$('routeBtn').onclick=routeMenu;
$('rtClear').onclick=()=>setRoute(null);
$('rtChange').onclick=routeMenu;
$('btnLayers').onclick=()=>{
  let h='<div class="sec">Alaptérkép</div><div class="lay">'+Object.keys(LAYERS).map(k=>`<button data-l="${k}" class="${k===curLayer?'on':''}">${LNAMES[k]}</button>`).join('')+'</div>';
  h+=`<div class="sec">Rétegek</div><div class="lay"><button data-w="1" class="${map.hasLayer(wmt)?'on':''}">Turistajelzések (Waymarked Trails)</button></div>`;
  h+='<div class="sec">Verzió</div><p style="font-size:13px;color:#4a554f;margin:0">'+APP_VER+'</p>';
  h+='<div class="sec">Offline használat</div><p style="font-size:13px;color:#4a554f;margin:0">Az app és a már megnézett térképrészletek az eszközön maradnak. Indulás előtt, wifin nézd végig a túra környékét a használni kívánt nagyításokon – így térerő nélkül is látszik a térkép. A GPS internet nélkül is működik.</p>';
  openModal('Térkép',h);
  $('mBody').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{map.removeLayer(LAYERS[curLayer]);curLayer=b.dataset.l;LAYERS[curLayer].addTo(map);store.set('layer',curLayer);$('modal').hidden=true;});
  $('mBody').querySelector('[data-w]').onclick=()=>{if(map.hasLayer(wmt))map.removeLayer(wmt);else wmt.addTo(map);store.set('wmt',map.hasLayer(wmt));$('modal').hidden=true;};
};

/* ====== képernyő ébren tartása ====== */
let wakeLock=null;
async function wake(on){
  try{if(on){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{if(!document.hidden)$('btnWake').classList.remove('on');});$('btnWake').classList.add('on');toast('A képernyő ébren marad.');}
    else{if(wakeLock)await wakeLock.release();wakeLock=null;$('btnWake').classList.remove('on');toast('Képernyő-ébrentartás kikapcsolva.');}}
  catch(e){toast('Ez a böngésző nem tudja ébren tartani a képernyőt.');}
}
$('btnWake').onclick=()=>wake(!$('btnWake').classList.contains('on'));
document.addEventListener('visibilitychange',async()=>{if(!document.hidden&&$('btnWake').classList.contains('on')&&(!wakeLock||wakeLock.released)){try{wakeLock=await navigator.wakeLock.request('screen');}catch(e){}}});


/* ---- Magassági adatok: helyi adatok + tartós gyorsítótár + Open-Meteo, türelmes újrapróbálással ---- */
const ELEV=(()=>{
  const LS='csov_elev_v2';let cache={};try{cache=JSON.parse(localStorage.getItem(LS)||'{}');}catch(e){}
  const save=()=>{try{const ks=Object.keys(cache);if(ks.length>30000)ks.slice(0,ks.length-25000).forEach(k=>delete cache[k]);localStorage.setItem(LS,JSON.stringify(cache));}catch(e){}};
  const key=(la,lo)=>la.toFixed(4)+','+lo.toFixed(4);
  /* a leírt útvonalak beépített magasságai, rácsba rendezve */
  let grid=new Map(),gridFor=null;const gk=(la,lo)=>Math.floor(la*500)+'_'+Math.floor(lo*350);
  function ensureGrid(){if(gridFor===SEGS)return;grid=new Map();gridFor=SEGS;SEGS.forEach(s=>s.e.forEach(q=>{const k=gk(q[0],q[1]);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(q);}));}
  function local(la,lo){ensureGrid();const a=Math.floor(la*500),b=Math.floor(lo*350);let best=null,bd=30;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const arr=grid.get((a+i)+'_'+(b+j));if(!arr)continue;for(const q of arr){const d=dm([la,lo],q);if(d<bd){bd=d;best=q[2];}}}return best;}
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  async function om(keys){
    const r=await fetch('https://api.open-meteo.com/v1/elevation?latitude='+keys.map(k=>k.split(',')[0]).join(',')+'&longitude='+keys.map(k=>k.split(',')[1]).join(','));
    let j=null;try{j=await r.json();}catch(e){}
    if(!r.ok||!j||!j.elevation){const e=new Error('om');e.rate=r.status===429||/limit/i.test((j&&j.reason)||'');throw e;}
    j.elevation.forEach((z,i)=>{if(z!=null&&isFinite(z))cache[keys[i]]=Math.round(z);});
  }
  /* pts: [{lat,lon}] → minden ponthoz z; onStatus(szöveg) a várakozásról; isStale() → true, ha már nem kell */
  async function fill(pts,onStatus,isStale){
    const need=new Set();
    pts.forEach(p=>{const l=local(p.lat,p.lon);if(l!=null){p.z=l;return;}const k=key(p.lat,p.lon);if(k in cache)p.z=cache[k];else{p.z=null;need.add(k);}});
    const list=[...need];
    for(let i=0;i<list.length;i+=100){
      const c=list.slice(i,i+100);let ok=false;
      for(let t=0;t<3&&!ok;t++){
        if(isStale&&isStale())return false;
        try{await om(c);ok=true;}
        catch(e){const wait=e.rate?65:8*(t+1);
          for(let s=wait;s>0;s--){if(isStale&&isStale())return false;onStatus&&onStatus(`Magassági adatok: a szolgáltató most korlátozza a lekéréseket – ${s} mp múlva újrapróbálom…`);await sleep(1000);}}
      }
      if(ok&&i+100<list.length)await sleep(600);
    }
    save();
    pts.forEach(p=>{if(p.z==null){const k=key(p.lat,p.lon);if(k in cache)p.z=cache[k];}});
    /* hiányzó pontok kitöltése a szomszédokból */
    const known=pts.filter(p=>p.z!=null).length;
    if(known<2||known<pts.length*0.7)return false;
    let last=-1;
    for(let i=0;i<pts.length;i++){if(pts[i].z==null)continue;
      if(last<0){for(let k=0;k<i;k++)pts[k].z=pts[i].z;}
      else if(i-last>1){for(let k=last+1;k<i;k++){const t=(k-last)/(i-last);pts[k].z=Math.round(pts[last].z+(pts[i].z-pts[last].z)*t);}}
      last=i;}
    for(let k=last+1;k<pts.length;k++)pts[k].z=pts[last].z;
    return true;
  }
  return {fill};
})();

/* ====== útvonaltervező (OSM-hálózat, a leírt útvonalak előnyben) ====== */
const OVERPASS=['https://overpass-api.de/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter'];
const queryFor=b=>`[out:json][timeout:60];(way(${b})[highway~"^(track|path|footway|unclassified|service|bridleway|residential|tertiary|secondary|living_street|cycleway|steps|pedestrian)$"];way(${b})[railway~"^(abandoned|disused|razed)$"];)->.w;.w out geom qt;rel(bw.w)[route=hiking];out body qt;`;
let NET=null,netLoading=null;
const PLAN={on:false,wps:[]};
function osmcToSym(s){
  if(!s)return '';const p=s.split(':');const col={blue:'K',green:'Z',red:'P',yellow:'S'}[p[0]];if(!col)return '';
  const fg=(p[2]||'').split('_').slice(1).join('_'),txt=p[4]||'';
  if(txt)return col+txt.slice(0,1);
  return col+({bar:'',cross:'+',rectangle:'4',triangle:'3',dot:'q',L:'L'}[fg]??'');
}
function buildNet(j){
  const wsym={};
  j.elements.filter(e=>e.type==='relation').forEach(r=>{const sym=osmcToSym(r.tags&&r.tags['osmc:symbol']);if(!sym)return;r.members.forEach(m=>{if(m.type!=='way')return;(wsym[m.ref]=wsym[m.ref]||[]).push(sym);});});
  const id2i=new Map(),X=[],Y=[],adj=[];
  const ni=(id,g)=>{let i=id2i.get(id);if(i===undefined){i=X.length;id2i.set(id,i);X.push(+g.lat.toFixed(6));Y.push(+g.lon.toFixed(6));adj.push([]);}return i;};
  j.elements.filter(e=>e.type==='way').forEach(w=>{const t=w.tags||{};
    const cls=t.railway?'r':t.highway==='track'?'t':/^(path|footway|bridleway|cycleway|steps)$/.test(t.highway)?'p':'d';
    const ss=wsym[w.id]||[];const sym=ss.find(s=>s.length===1)||ss[0]||'';
    for(let i=1;i<w.nodes.length;i++){const a=ni(w.nodes[i-1],w.geometry[i-1]),b=ni(w.nodes[i],w.geometry[i]);const L=Math.round(dm([X[a],Y[a]],[X[b],Y[b]])*10)/10;adj[a].push([b,L,cls,sym]);adj[b].push([a,L,cls,sym]);}});
  return {X,Y,adj};
}
function segDist(q,a,b){const k=Math.cos(q[0]*Math.PI/180);const ax=a[1]*k,ay=a[0],bx=b[1]*k,by=b[0],px=q[1]*k,py=q[0];const dx=bx-ax,dy=by-ay;const L2=dx*dx+dy*dy||1e-14;const t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/L2));return Math.hypot(px-ax-t*dx,py-ay-t*dy)*111320;}
function markOnNet(){
  const n=NET.X.length,on=new Uint8Array(n),lines=[];
  SEGS.forEach(s=>{for(let i=1;i<s.e.length;i++){const a=s.e[i-1],b=s.e[i];lines.push([a,b,Math.min(a[0],b[0])-2e-4,Math.max(a[0],b[0])+2e-4,Math.min(a[1],b[1])-3e-4,Math.max(a[1],b[1])+3e-4]);}});
  for(let i=0;i<n;i++){const q=[NET.X[i],NET.Y[i]];for(const l of lines){if(q[0]<l[2]||q[0]>l[3]||q[1]<l[4]||q[1]>l[5])continue;if(segDist(q,l[0],l[1])<15){on[i]=1;break;}}}
  NET.on=on;
}
function loadNet(){
  if(NET)return Promise.resolve(NET);if(netLoading)return netLoading;
  netLoading=(async()=>{
    const c=store.get('net_v3',null);if(c&&c.X&&c.area===AREA_ID){NET=c;markOnNet();return NET;}const forArea=AREA_ID;
    for(const ep of OVERPASS){try{
      const ac=new AbortController();const to=setTimeout(()=>ac.abort(),40000);
      const r=await fetch(ep,{method:'POST',body:'data='+encodeURIComponent(queryFor(AREA.bbox)),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ac.signal});clearTimeout(to);
      if(!r.ok)throw 0;const g=buildNet(await r.json());g.area=forArea;if(forArea!==AREA_ID)throw 0;NET=g;try{localStorage.removeItem('net_v2');}catch(e){}store.set('net_v3',NET);markOnNet();return NET;}catch(e){}}
    netLoading=null;throw new Error('net');
  })();return netLoading;
}
function nearestNode(q){let b=-1,bd=1e12;const k=Math.cos(q[0]*Math.PI/180);for(let i=0;i<NET.X.length;i++){if(!NET.adj[i].length)continue;const dx=(NET.Y[i]-q[1])*k,dy=NET.X[i]-q[0];const d=dx*dx+dy*dy;if(d<bd){bd=d;b=i;}}return b;}
function costE(u,e){let f=e[2]==='t'?1:e[2]==='p'?1.08:e[2]==='r'?1.1:1.25;if(!(NET.on[u]&&NET.on[e[0]]))f*=6;return f;}
function dijkstra(s,t){
  const n=NET.X.length,dist=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),pe=new Array(n);const h=[];
  const push=(d,v)=>{h.push([d,v]);let i=h.length-1;while(i>0){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p;}};
  const pop=()=>{const top=h[0],last=h.pop();if(h.length){h[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m;}}return top;};
  dist[s]=0;push(0,s);
  while(h.length){const [d,u]=pop();if(d>dist[u])continue;if(u===t)break;for(const e of NET.adj[u]){const nd=d+e[1]*costE(u,e);if(nd<dist[e[0]]){dist[e[0]]=nd;prev[e[0]]=u;pe[e[0]]=e;push(nd,e[0]);}}}
  if(s!==t&&prev[t]<0)return null;
  const path=[];let v=t;while(v!==s){path.push({lat:NET.X[v],lon:NET.Y[v],sym:pe[v][3]||'-'});v=prev[v];}path.push({lat:NET.X[s],lon:NET.Y[s],sym:null});path.reverse();
  if(path.length>1)path[0].sym=path[1].sym;return path;
}
function nameFor(q){let b=null,bd=120;PTS.forEach(([n,la,lo])=>{const d=dm(q,[la,lo]);if(d<bd){bd=d;b=n;}});return b||'Pont ('+q[0].toFixed(4)+', '+q[1].toFixed(4)+')';}
function planStart(){
  PLAN.on=true;PLAN.wps=[];$('planbar').hidden=false;$('sheet').style.visibility='hidden';map.getContainer().style.cursor='crosshair';
  $('pinfo').textContent='Úthálózat betöltése…';
  loadNet().then(()=>{$('pinfo').textContent='Koppints a térképre vagy egy pontra – a sorrendben kötöm össze őket.';planDraw();})
    .catch(()=>{$('pinfo').textContent='Az OSM-úthálózatot nem sikerült letölteni. Próbáld újra internetkapcsolattal!';});
}
function planAdd(q,name){if(!PLAN.on)return;PLAN.wps.push({q,name:name||nameFor(q)});planDraw();}
map.on('click',e=>{if(PLAN.on)planAdd([e.latlng.lat,e.latlng.lng]);});
function planLegs(){if(!NET)return [];PLAN.wps.forEach(w=>w.node=nearestNode(w.q));const legs=[];for(let i=1;i<PLAN.wps.length;i++)legs.push(dijkstra(PLAN.wps[i-1].node,PLAN.wps[i].node));return legs;}
function planDraw(){
  planLayer.clearLayers();const legs=planLegs();let tot=0;
  legs.forEach(p=>{if(!p)return;for(let i=1;i<p.length;i++)tot+=dm([p[i-1].lat,p[i-1].lon],[p[i].lat,p[i].lon]);
    L.polyline(p.map(x=>[x.lat,x.lon]),{color:'#fff',weight:9,interactive:false}).addTo(planLayer);
    L.polyline(p.map(x=>[x.lat,x.lon]),{color:'#b0258a',weight:5,interactive:false}).addTo(planLayer);});
  PLAN.wps.forEach((w,i)=>{const m=L.marker(w.q,{draggable:true,icon:L.divIcon({className:'',html:`<div class="wpm">${i+1}</div>`,iconSize:[22,22],iconAnchor:[11,11]}),zIndexOffset:1500}).addTo(planLayer);
    m.on('dragend',()=>{const ll=m.getLatLng();w.q=[ll.lat,ll.lng];w.name=nameFor(w.q);planDraw();});});
  if(NET)$('pinfo').textContent=PLAN.wps.length<2?(PLAN.wps.length?'1 pont – koppints a következőre!':'Koppints a térképre vagy egy pontra!'):`${PLAN.wps.length} pont · ${fmtD(tot)}`+(legs.some(l=>!l)?' · egy szakaszhoz nincs út!':'');
}
$('pUndo').onclick=()=>{PLAN.wps.pop();planDraw();};
$('pClr').onclick=()=>{PLAN.wps=[];planDraw();};
function planEnd(){PLAN.on=false;$('planbar').hidden=true;$('sheet').style.visibility='';map.getContainer().style.cursor='';planLayer.clearLayers();}
$('pDone').onclick=()=>{if(PLAN.wps.length<2){toast('Legalább két pont kell.');return;}store.set('planWps_'+AREA_ID,PLAN.wps.map(w=>({q:w.q,name:w.name})));planEnd();planBuildRoute(true);};
async function planBuildRoute(fit){
  try{await loadNet();}catch(e){toast('Az úthálózat nem érhető el (nincs internet?).');return;}
  const legs=planLegs();if(legs.some(l=>!l)){toast('Valamelyik pontot nem lehet úton elérni.');}
  const pts=[];legs.forEach(p=>{if(!p)return;p.forEach((x,i)=>{if(pts.length&&i===0)return;pts.push({...x,lab:'',note:''});});});
  if(pts.length<2)return;
  /* pontritkítás/sűrítés a profilhoz és a navigációhoz */
  const rs=[pts[0]];for(let i=1;i<pts.length;i++){const a=rs[rs.length-1],b=pts[i];const d=dm([a.lat,a.lon],[b.lat,b.lon]);const n=Math.floor(d/40);for(let k=1;k<=n;k++){const t=k/(n+1);rs.push({lat:a.lat+(b.lat-a.lat)*t,lon:a.lon+(b.lon-a.lon)*t,sym:b.sym,lab:'',note:''});}rs.push(b);}
  const name='Saját: '+PLAN.wps.map(w=>w.name.replace(/ \(.*\)$/,'')).join(' → ');
  const route=finishRoute('plan',name,rs);setRoute(route,fit);
  try{await addElevation(route);if(ROUTE===route){Object.assign(route,finishRoute('plan',name,route.pts));drawProfile();updateNav();}}catch(e){}
}
async function addElevation(route){
  const ok=await ELEV.fill(route.pts,txt=>{if(ROUTE===route)toast(txt,1200);},()=>ROUTE!==route);
  if(!ok){if(ROUTE===route){toast('A magassági profil most nem érhető el – az útvonal és a navigáció ettől működik. 2 perc múlva újra megpróbálom.',5000);
    setTimeout(()=>{if(ROUTE===route)addElevation(route).then(()=>{Object.assign(route,finishRoute(route.id,route.name,route.pts));drawProfile();updateNav();}).catch(()=>{});},120000);}
    throw new Error('elev');}
}

/* ====== indulás ====== */
switchArea(store.get('area','borzsony'),true);
{const old=store.get('route',null);if(old&&AREA_ID==='borzsony'&&store.get('route_borzsony',undefined)===undefined)store.set('route_borzsony',old);
 const oldW=store.get('planWps',null);if(oldW&&!store.get('planWps_borzsony',null)){store.set('planWps_borzsony',oldW);if(AREA_ID==='borzsony')PLAN.wps=oldW;}}
const saved=store.get('route_'+AREA_ID,null);
if(saved&&ROUTES[saved])setRoute(buildDescribed(saved),true);
else if(saved==='plan'&&PLAN.wps.length>1)planBuildRoute(true);
fitSheet();addEventListener('resize',fitSheet);
const APP_VER='2026.12.18 – több síterep: Börzsöny, Lackenhof, Chopok';
if('serviceWorker' in navigator&&location.protocol==='https:'){
  const hadCtrl=!!navigator.serviceWorker.controller;let reloaded=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadCtrl&&!reloaded){reloaded=true;location.reload();}});
  navigator.serviceWorker.register('sw.js').then(r=>{r.update();document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update();});}).catch(()=>{});
}
if(navigator.permissions)navigator.permissions.query({name:'geolocation'}).then(p=>{if(p.state==='granted'){startGeo();}}).catch(()=>{});
}
