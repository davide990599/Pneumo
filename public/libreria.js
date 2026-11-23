"use strict";
/* Pneumo · Note e Libreria foto/video. Tutto resta su questo dispositivo (IndexedDB del browser):
   niente viene inviato a server né incluso nell'app. Non salvare dati identificativi dei pazienti. */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const fmtSize=b=>b>=1e9?(b/1e9).toFixed(2)+" GB":b>=1e6?(b/1e6).toFixed(1)+" MB":Math.max(1,Math.round(b/1e3))+" kB";
const fmtDate=t=>new Date(t).toLocaleDateString("it-IT",{day:"2-digit",month:"short",year:"numeric"});
const PRIV=`<div class="rx t-warn"><b>Privacy</b><div>I dati restano solo su questo dispositivo e non sono cifrati. Non salvare foto, video o note che identifichino un paziente (volto, nome, data di nascita, codici). Per materiale clinico segui il consenso e le regole del tuo ospedale e il GDPR. Se cancelli i dati del sito dal browser, tutto va perso: fai ogni tanto un backup.</div></div>`;

/* ---------- IndexedDB ---------- */
let dbp=null;
function db(){
  if(dbp)return dbp;
  dbp=new Promise((res,rej)=>{
    if(!window.indexedDB){rej(new Error("IndexedDB non disponibile"));return;}
    const r=indexedDB.open("pneumo-lib",1);
    r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore("notes",{keyPath:"id"});d.createObjectStore("media",{keyPath:"id"});};
    r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
  });
  return dbp;
}
const run=(st,mode,fn)=>db().then(d=>new Promise((res,rej)=>{const t=d.transaction(st,mode),s=t.objectStore(st),r=fn(s);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);}));
const all=st=>run(st,"readonly",s=>s.getAll());
const put=(st,o)=>run(st,"readwrite",s=>s.put(o));
const del=(st,id)=>run(st,"readwrite",s=>s.delete(id));

/* ---------- ZIP (senza compressione) per il backup ---------- */
const CT=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[i]=c>>>0;}return t;})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CT[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;}
async function makeZip(files){
  const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  const d=new Date(),dt=((d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate())&0xFFFF,tm=(d.getHours()<<11|d.getMinutes()<<5|(d.getSeconds()>>1))&0xFFFF;
  for(const f of files){
    const name=enc.encode(f.name),data=new Uint8Array(await f.blob.arrayBuffer()),crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);h.setUint16(28,0,true);
    parts.push(h.buffer,name,data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,tm,true);c.setUint16(14,dt,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,off,true);
    cen.push(c.buffer,name);off+=30+name.length+data.length;
  }
  let cs=0;cen.forEach(x=>cs+=x.byteLength);
  const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,e.buffer],{type:"application/zip"});
}
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
const toast=(el,msg)=>{const t=el.querySelector(".toast");if(t){t.textContent=msg;t.hidden=!msg;}};

/* ---------- NOTE ---------- */
function mountNotes(root){
  let notes=[],cur=null,timer=null;
  root.innerHTML=`<div class="card" style="margin-top:16px"><h2><span class="tag">Strumenti</span> Note</h2><div class="sub">Appunti personali, salvati solo su questo dispositivo.</div>${PRIV}
   <div id="nList"><div class="btnrow"><button class="btn primary" id="nNew">＋ Nuova nota</button><button class="btn" id="nExpMd">⤓ Esporta (.md)</button><button class="btn" id="nExpJ">⤓ JSON</button><label class="btn" style="margin:0;cursor:pointer">⤒ Importa<input type="file" id="nImp" accept="application/json" hidden></label></div>
   <input id="nq" type="search" placeholder="Cerca nelle note o per tag" aria-label="Cerca nelle note"><div id="nItems"></div><div class="toast mut" hidden></div></div>
   <div id="nEd" hidden><div class="btnrow"><button class="btn" id="nBack">← Elenco</button><button class="btn danger" id="nDel">Elimina</button></div>
    <label for="nt">Titolo</label><input id="nt" type="text" placeholder="Titolo della nota"><label for="ng">Tag (separati da virgola)</label><input id="ng" type="text" placeholder="es. emogas, BPCO, caso">
    <label for="nb">Testo</label><textarea id="nb" rows="14" placeholder="Scrivi qui. Si salva da solo."></textarea><div class="mut" id="nSaved"></div></div></div>`;
  const q=s=>root.querySelector(s);
  const list=()=>{
    const t=(q("#nq").value||"").toLowerCase();
    const a=notes.filter(n=>n&&(!t||(n.title+" "+n.body+" "+(n.tags||[]).join(" ")).toLowerCase().includes(t))).sort((x,y)=>(y.pin?1:0)-(x.pin?1:0)||y.upd-x.upd);
    q("#nItems").innerHTML=a.length?a.map(n=>`<div class="ct note" data-id="${n.id}" tabindex="0" role="button"><div><b>${esc(n.title||"Senza titolo")}</b> <span class="mut">${fmtDate(n.upd)}</span><div class="mut">${esc((n.body||"").replace(/\s+/g," ").slice(0,110))}</div>${(n.tags||[]).length?`<div>${n.tags.map(x=>`<span class="tag">${esc(x)}</span>`).join(" ")}</div>`:""}</div><div class="cta"><button class="btn" data-pin="${n.id}" aria-label="${n.pin?"Rimuovi dai fissati":"Fissa in alto"}">${n.pin?"★":"☆"}</button></div></div>`).join(""):`<div class="mut" style="padding:10px 0">Nessuna nota. Crea la prima.</div>`;
  };
  const load=()=>all("notes").then(a=>{notes=a;list();}).catch(e=>{q("#nItems").innerHTML=`<div class="rx t-danger"><b>Archiviazione non disponibile</b><div>${esc(e.message||e)}. Le note richiedono lo spazio del browser (non funziona in navigazione privata su alcuni dispositivi).</div></div>`;});
  const open=n=>{cur=n;q("#nList").hidden=true;q("#nEd").hidden=false;q("#nt").value=n.title;q("#ng").value=(n.tags||[]).join(", ");q("#nb").value=n.body;q("#nSaved").textContent="";q("#nb").focus();};
  const save=()=>{const c=cur;if(!c)return;c.title=q("#nt").value.trim();c.tags=q("#ng").value.split(",").map(x=>x.trim()).filter(Boolean);c.body=q("#nb").value;c.upd=Date.now();put("notes",c).then(()=>{q("#nSaved").textContent="Salvato sul dispositivo · "+new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"});if(!notes.includes(c))notes.push(c);}).catch(()=>{q("#nSaved").textContent="Errore di salvataggio.";});};
  const sched=()=>{q("#nSaved").textContent="…";clearTimeout(timer);timer=setTimeout(save,450);};
  ["#nt","#ng","#nb"].forEach(s=>q(s).addEventListener("input",sched));
  q("#nNew").addEventListener("click",()=>{const n={id:uid(),title:"",body:"",tags:[],pin:false,cre:Date.now(),upd:Date.now()};notes.push(n);open(n);put("notes",n).catch(()=>{});});
  q("#nBack").addEventListener("click",()=>{clearTimeout(timer);save();q("#nEd").hidden=true;q("#nList").hidden=false;cur=null;setTimeout(list,60);});
  q("#nDel").addEventListener("click",()=>{if(cur&&confirm("Eliminare questa nota?")){const id=cur.id;cur=null;notes=notes.filter(n=>n.id!==id);del("notes",id).then(()=>{q("#nEd").hidden=true;q("#nList").hidden=false;list();});}});
  q("#nq").addEventListener("input",list);
  q("#nItems").addEventListener("click",e=>{const p=e.target.closest("[data-pin]");if(p){e.stopPropagation();const n=notes.find(x=>x.id===p.dataset.pin);n.pin=!n.pin;put("notes",n).then(list);return;}const c=e.target.closest("[data-id]");if(c)open(notes.find(x=>x.id===c.dataset.id));});
  q("#nItems").addEventListener("keydown",e=>{if(e.key==="Enter"){const c=e.target.closest("[data-id]");if(c)open(notes.find(x=>x.id===c.dataset.id));}});
  q("#nExpJ").addEventListener("click",()=>download(new Blob([JSON.stringify(notes,null,2)],{type:"application/json"}),"note-pneumo.json"));
  q("#nExpMd").addEventListener("click",()=>download(new Blob([notes.sort((a,b)=>b.upd-a.upd).map(n=>`# ${n.title||"Senza titolo"}\n\n${(n.tags||[]).length?"Tag: "+n.tags.join(", ")+"\n\n":""}${n.body||""}\n`).join("\n---\n\n")],{type:"text/markdown"}),"note-pneumo.md"));
  q("#nImp").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d))throw 0;let k=0;Promise.all(d.filter(x=>x&&typeof x==="object").map(x=>{const n={id:notes.some(y=>y.id===x.id)?uid():(x.id||uid()),title:String(x.title||""),body:String(x.body||""),tags:Array.isArray(x.tags)?x.tags.map(String):[],pin:!!x.pin,cre:x.cre||Date.now(),upd:x.upd||Date.now()};notes.push(n);k++;return put("notes",n);})).then(()=>{list();toast(root,k+" note importate.");});}catch(er){toast(root,"File non valido.");}};r.readAsText(f);e.target.value="";});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&cur){clearTimeout(timer);save();}});
  load();
}

/* ---------- MEDIA ---------- */
function loadImg(blob){return new Promise((res,rej)=>{const u=URL.createObjectURL(blob),i=new Image();const to=setTimeout(()=>{URL.revokeObjectURL(u);rej(new Error("timeout"));},10000);i.onload=()=>{clearTimeout(to);res({img:i,u});};i.onerror=()=>{clearTimeout(to);URL.revokeObjectURL(u);rej(new Error("img"));};i.src=u;});}
function toBlob(cv,q){return new Promise(r=>cv.toBlob(r,"image/jpeg",q));}
async function scaleImage(blob,max,q){
  const {img,u}=await loadImg(blob);try{const s=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(img.naturalWidth*s));cv.height=Math.max(1,Math.round(img.naturalHeight*s));cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);return await toBlob(cv,q);}finally{URL.revokeObjectURL(u);}
}
function videoThumb(blob){
  return new Promise(res=>{const u=URL.createObjectURL(blob),v=document.createElement("video");v.muted=true;v.playsInline=true;v.preload="metadata";const fin=b=>{URL.revokeObjectURL(u);res(b);};
    v.onloadeddata=()=>{try{v.currentTime=Math.min(1,(v.duration||1)/4);}catch(e){fin(null);}};
    v.onseeked=async()=>{try{const s=Math.min(1,320/Math.max(v.videoWidth,v.videoHeight)),cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(v.videoWidth*s));cv.height=Math.max(1,Math.round(v.videoHeight*s));cv.getContext("2d").drawImage(v,0,0,cv.width,cv.height);fin(await toBlob(cv,0.7));}catch(e){fin(null);}};
    v.onerror=()=>fin(null);setTimeout(()=>fin(null),8000);v.src=u;});
}
function mountMedia(root){
  let items=[],urls=[],filt="all",cur=null;
  root.innerHTML=`<div class="card" style="margin-top:16px"><h2><span class="tag">Strumenti</span> Foto e video</h2><div class="sub">Immagini e filmati utili per la specializzazione (ecografie, radiografie, procedure, slide). Salvati solo su questo dispositivo.</div>${PRIV}
   <div class="btnrow"><label class="btn primary" style="margin:0;cursor:pointer">＋ Aggiungi foto o video<input type="file" id="mFile" accept="image/*,video/*" multiple hidden></label><button class="btn" id="mBak">⤓ Backup (.zip)</button></div>
   <label class="cbx"><input type="checkbox" id="mShr" checked> Riduci le foto (max 1600 px): occupano molto meno spazio</label>
   <div class="row"><div><label for="mq">Cerca</label><input id="mq" type="search" placeholder="Titolo o tag"></div><div><label for="mf">Mostra</label><select id="mf"><option value="all">Tutto</option><option value="img">Foto</option><option value="vid">Video</option></select></div></div>
   <div id="mSt" class="mut"></div><div class="toast mut" hidden></div><div id="mGrid" class="mgrid"></div>
   <div id="mView" class="mview" hidden role="dialog" aria-modal="true" aria-label="Visualizzatore"><div class="mbox"><div class="btnrow"><button class="btn" id="mClose">← Chiudi</button><button class="btn" id="mDl">⤓ Scarica</button><button class="btn danger" id="mDel">Elimina</button></div><div id="mBody"></div>
   <label for="mt">Titolo</label><input id="mt" type="text"><label for="mg">Tag (separati da virgola)</label><input id="mg" type="text"><label for="mn">Note</label><textarea id="mn" rows="3"></textarea><div class="mut" id="mInfo"></div></div></div></div>`;
  const q=s=>root.querySelector(s);
  const revoke=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[];};
  const storage=async()=>{let s="";try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();s=`Spazio usato dal sito: ${fmtSize(e.usage||0)} di ${fmtSize(e.quota||0)}. `;}if(navigator.storage&&navigator.storage.persist){const p=await navigator.storage.persisted();s+=p?"Archiviazione protetta dalla pulizia automatica.":`<button class="btn" id="mPer" style="padding:4px 10px">Proteggi dalla pulizia automatica</button>`;}}catch(e){}q("#mSt").innerHTML=s;const b=q("#mPer");if(b)b.addEventListener("click",async()=>{const ok=await navigator.storage.persist();toast(root,ok?"Archiviazione protetta.":"Il browser non ha concesso la protezione (installare l’app sulla Home aiuta).");storage();});};
  const grid=()=>{
    revoke();const t=(q("#mq").value||"").toLowerCase();
    const a=items.filter(m=>(filt==="all"||(filt==="img"?m.kind==="img":m.kind==="vid"))&&(!t||(m.title+" "+(m.tags||[]).join(" ")+" "+(m.note||"")).toLowerCase().includes(t))).sort((x,y)=>y.cre-x.cre);
    q("#mGrid").innerHTML=a.length?"":`<div class="mut" style="padding:10px 0;grid-column:1/-1">Nessun elemento. Aggiungi foto o video con il pulsante in alto.</div>`;
    a.forEach(m=>{const d=document.createElement("button");d.type="button";d.className="mcell";d.setAttribute("aria-label",(m.title||"Senza titolo")+(m.kind==="vid"?" (video)":""));
      let inner="";if(m.thumb){const u=URL.createObjectURL(m.thumb);urls.push(u);inner=`<img src="${u}" alt="">`;}else inner=`<span class="mph">${m.kind==="vid"?"▶":"🖼"}</span>`;
      d.innerHTML=inner+(m.kind==="vid"?`<span class="mbad">▶</span>`:"")+`<span class="mcap">${esc(m.title||"Senza titolo")}</span>`;d.addEventListener("click",()=>view(m));q("#mGrid").appendChild(d);});
  };
  const refresh=()=>all("media").then(a=>{items=a;grid();storage();}).catch(e=>{q("#mGrid").innerHTML=`<div class="rx t-danger" style="grid-column:1/-1"><b>Archiviazione non disponibile</b><div>${esc(e.message||e)}.</div></div>`;});
  let vu=null;
  const view=m=>{cur=m;q("#mView").hidden=false;document.body.style.overflow="hidden";if(vu)URL.revokeObjectURL(vu);vu=URL.createObjectURL(m.blob);
    q("#mBody").innerHTML=m.kind==="vid"?`<video src="${vu}" controls playsinline style="width:100%;max-height:60vh;background:#000;border-radius:10px"></video>`:`<img src="${vu}" alt="${esc(m.title)}" style="width:100%;max-height:60vh;object-fit:contain;border-radius:10px;background:#000">`;
    q("#mt").value=m.title||"";q("#mg").value=(m.tags||[]).join(", ");q("#mn").value=m.note||"";q("#mInfo").textContent=`${m.kind==="vid"?"Video":"Foto"} · ${fmtSize(m.blob.size)} · aggiunto il ${fmtDate(m.cre)}`;};
  const close=()=>{q("#mView").hidden=true;document.body.style.overflow="";const v=q("#mBody video");if(v)v.pause();q("#mBody").innerHTML="";if(vu){URL.revokeObjectURL(vu);vu=null;}cur=null;grid();};
  let timer=null;const sv=()=>{if(!cur)return;cur.title=q("#mt").value.trim();cur.tags=q("#mg").value.split(",").map(x=>x.trim()).filter(Boolean);cur.note=q("#mn").value;put("media",cur).catch(()=>{});};
  ["#mt","#mg","#mn"].forEach(s=>q(s).addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(sv,400);}));
  q("#mClose").addEventListener("click",()=>{clearTimeout(timer);sv();close();});
  q("#mDel").addEventListener("click",()=>{if(cur&&confirm("Eliminare definitivamente questo elemento?")){const id=cur.id;items=items.filter(m=>m.id!==id);cur=null;del("media",id).then(()=>{close();storage();});}});
  q("#mDl").addEventListener("click",()=>{if(!cur)return;const ext=(cur.blob.type.split("/")[1]||"bin").replace("jpeg","jpg").replace("quicktime","mov");download(cur.blob,(cur.title||"pneumo-"+cur.id).replace(/[^\w\-]+/g,"_")+"."+ext);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!q("#mView").hidden)q("#mClose").click();});
  q("#mq").addEventListener("input",grid);q("#mf").addEventListener("change",e=>{filt=e.target.value;grid();});
  q("#mFile").addEventListener("change",async e=>{
    const files=[...e.target.files];e.target.value="";if(!files.length)return;const shr=q("#mShr").checked;let ok=0,fail=0;
    for(let i=0;i<files.length;i++){const f=files[i];toast(root,`Salvataggio ${i+1} di ${files.length}…`);
      try{const vid=f.type.startsWith("video/"),img=f.type.startsWith("image/");if(!vid&&!img){fail++;continue;}
        let blob=f,thumb=null;
        if(img){try{thumb=await scaleImage(f,320,0.7);if(shr&&f.type!=="image/gif"&&f.type!=="image/svg+xml"){const b=await scaleImage(f,1600,0.85);if(b&&b.size<f.size)blob=b;}}catch(er){thumb=null;}}else thumb=await videoThumb(f);
        await put("media",{id:uid(),kind:vid?"vid":"img",title:f.name.replace(/\.[^.]+$/,""),tags:[],note:"",blob,thumb,cre:Date.now()});ok++;
      }catch(er){fail++;}}
    toast(root,`${ok} salvati${fail?`, ${fail} non riusciti (spazio esaurito o formato non supportato)`:""}.`);refresh();
  });
  q("#mBak").addEventListener("click",async()=>{
    try{toast(root,"Preparazione del backup…");const [m,n]=await Promise.all([all("media"),all("notes")]);const tot=m.reduce((s,x)=>s+x.blob.size,0);
      if(tot>600e6&&!confirm("Il backup supera 600 MB e può richiedere molta memoria. Continuare?")){toast(root,"");return;}
      const meta=m.map(x=>({id:x.id,kind:x.kind,title:x.title,tags:x.tags,note:x.note,cre:x.cre,file:"media/"+x.id+"."+(x.blob.type.split("/")[1]||"bin").replace("jpeg","jpg").replace("quicktime","mov")}));
      const files=[{name:"note.json",blob:new Blob([JSON.stringify(n,null,2)])},{name:"media.json",blob:new Blob([JSON.stringify(meta,null,2)])},...m.map((x,i)=>({name:meta[i].file,blob:x.blob}))];
      download(await makeZip(files),"backup-pneumo-"+new Date().toISOString().slice(0,10)+".zip");toast(root,"Backup creato.");
    }catch(er){toast(root,"Backup non riuscito: "+(er.message||er));}
  });
  refresh();
}
window.Libreria={mountNotes,mountMedia};
})();
