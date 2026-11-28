"use strict";
/* Pneumo · Do Not Crush: elenco di compresse e capsule e possibilità di frantumarle o aprirle (pazienti disfagici o con sondino).
   Fonte dei dati: Do Not Crush List FVG, Rete Cure Sicure FVG, versione n. 1 del 22/02/2019. Voci personali salvate solo su questo dispositivo. */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const nz=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9+]+/g," ").trim();
const CK="pneumo-dnc-custom",PAGE=60;
const TR={0:["no","Non triturare","Non frantumare né aprire: la forma è a rilascio modificato, gastroresistente o contiene principi che richiedono la compressa intera."],1:["si","Triturabile","Può essere frantumata o aperta (leggi sempre la nota)."],2:["nd","Non determinato","Nessuna indicazione chiara in scheda tecnica o letteratura: preferisci una forma alternativa e chiedi al farmacista."]};
const YN={0:"No",1:"Sì",2:"n.d."};
let items=[],custom=[],q="",flt="all",limit=PAGE,root=null;

function build(){
  const D=window.DNC;items=[];
  D.rows.forEach((r,i)=>items.push({k:"b"+i,b:r[0],p:r[1],pa:D.pa[r[2]]||"",atc:r[3],aic:r[4],dv:r[5],tr:r[6],note:r[7]>=0?D.notes[r[7]]:"",alt:r[8]>=0?D.alts[r[8]]:"",mine:false}));
  custom=store.get(CK,[]);
  custom.forEach(c=>items.push({k:c.id,b:c.b,p:"",pa:c.pa||"",atc:"",aic:"",dv:2,tr:c.tr,note:c.note||"",alt:"",mine:true}));
  items.forEach(it=>{it.nb=nz(it.b);it.np=nz(it.p);it.npa=nz(it.pa);it.natc=nz(it.atc).replace(/ /g,"");it.naic=it.aic;it.nalt=nz(it.alt);it.nnote=nz(it.note);});
}
function score(it,toks,qq){
  let tot=0;
  for(const t of toks){
    let s=0;
    if(it.nb.startsWith(t))s=120;else if((" "+it.nb).includes(" "+t))s=100;
    else if(it.npa.startsWith(t))s=90;else if((" "+it.npa).includes(" "+t))s=80;
    else if(it.natc.startsWith(t))s=70;
    else if(it.nb.includes(t))s=60;else if(it.npa.includes(t))s=50;
    else if(it.naic.includes(t))s=40;else if(it.np.includes(t))s=30;
    else if(it.nalt.includes(t))s=20;else if(it.nnote.includes(t))s=10;
    if(!s)return 0;tot+=s;
  }
  if(it.nb===qq)tot+=100;else if(it.nb.startsWith(qq))tot+=40;
  return tot;
}
function results(){
  const qq=nz(q),toks=qq?qq.split(" "):[];
  let a=items.filter(it=>flt==="all"||TR[it.tr][0]===flt);
  if(!toks.length)return a.sort((x,y)=>(y.mine?1:0)-(x.mine?1:0)||x.nb.localeCompare(y.nb)||x.np.localeCompare(y.np));
  const sc=new Map();a=a.filter(it=>{const s=score(it,toks,qq);if(s)sc.set(it,s);return s>0;});
  return a.sort((x,y)=>sc.get(y)-sc.get(x)||x.nb.localeCompare(y.nb)||x.np.localeCompare(y.np));
}
const MAP={a:"aàáâä",e:"eèéêë",i:"iìíîï",o:"oòóôö",u:"uùúûü",c:"cç"};
function hl(text){
  const toks=nz(q).split(" ").filter(Boolean);if(!toks.length)return esc(text);
  const pat=toks.map(t=>[...t].map(ch=>MAP[ch]?"["+MAP[ch]+"]":ch.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("")).join("|");
  let m;try{m=new RegExp("("+pat+")","gi");}catch(e){return esc(text);}
  return esc(String(text).replace(m,"\u0001$1\u0002")).replace(/\u0001/g,"<mark>").replace(/\u0002/g,"</mark>");
}
function row(it){
  const t=TR[it.tr];
  return `<details class="dci" data-k="${it.k}"><summary><span class="dcn"><b>${hl(it.b)}</b>${it.p?` <span class="mut">${hl(it.p)}</span>`:""}${it.mine?` <span class="tag">Mio</span>`:""}<span class="dcp">${hl(it.pa)}</span></span><span class="dcb dcb-${t[0]}">${t[1]}</span></summary><div class="dcd">
   <div class="rx t-${t[0]==="no"?"danger":t[0]==="si"?"ok":"mut"}"><b>${t[1]}</b><div>${t[2]}</div></div>
   <dl><dt>Divisibile o apribile</dt><dd>${YN[it.dv]}</dd><dt>Nota della scheda tecnica</dt><dd>${it.note?esc(it.note):"—"}</dd><dt>Forma alternativa</dt><dd>${it.alt?esc(it.alt):"—"}</dd>${it.atc?`<dt>ATC</dt><dd>${esc(it.atc)}</dd>`:""}${it.aic?`<dt>AIC</dt><dd>${esc(it.aic)}</dd>`:""}</dl>
   ${it.mine?`<button type="button" class="btn danger" data-del="${it.k}">Elimina voce personale</button>`:""}</div></details>`;
}
function render(){
  const a=results(),shown=a.slice(0,limit);
  $("dcCount").textContent=a.length?`${a.length} ${a.length===1?"risultato":"risultati"}${q?" · i più pertinenti in alto":""}`:"";
  $("dcList").innerHTML=shown.length?shown.map(row).join(""):`<div class="mut" style="padding:12px 0">Nessun risultato${q?` per “${esc(q)}”`:""}. Prova il principio attivo o una parte del nome. Se il farmaco non è in elenco, puoi aggiungerlo tra le voci personali.</div>`;
  $("dcMore").hidden=a.length<=limit;$("dcMore").textContent=`Mostra altri (${Math.min(PAGE,a.length-limit)} di ${a.length-limit})`;
}
function counts(){
  const c={all:items.length,no:0,si:0,nd:0};items.forEach(it=>c[TR[it.tr][0]]++);
  root.querySelectorAll("[data-f]").forEach(b=>{const f=b.dataset.f;b.querySelector("i").textContent=c[f];});
}
function mount(el){
  root=el;if(!window.DNC){el.innerHTML=`<div class="card" style="margin-top:16px"><div class="rx t-danger"><b>Elenco non disponibile</b><div>Il file dei dati non è stato caricato.</div></div></div>`;return;}
  build();
  el.innerHTML=`<div class="card" style="margin-top:16px"><h2><span class="tag">Strumenti</span> Do Not Crush</h2><div class="sub">Compresse e capsule: si possono frantumare o aprire? Per pazienti con disfagia o sondino. Elenco FVG con ${String(window.DNC.rows.length).replace(/\B(?=(\d{3})+(?!\d))/g,".")} confezioni.</div>
   <label for="dcq">Cerca</label><input id="dcq" type="search" placeholder="Nome, principio attivo, ATC o AIC (es. omeprazolo, Eliquis, A02BC)" autocomplete="off" aria-controls="dcList">
   <div class="seg dcf" id="dcf" role="group" aria-label="Filtra per triturabilità"><button type="button" class="segbtn on" data-f="all">Tutti <i></i></button><button type="button" class="segbtn" data-f="no">Non triturare <i></i></button><button type="button" class="segbtn" data-f="si">Triturabile <i></i></button><button type="button" class="segbtn" data-f="nd">Non determinato <i></i></button></div>
   <div id="dcCount" class="mut" aria-live="polite" style="margin:8px 0"></div><div id="dcList"></div><button type="button" class="btn" id="dcMore" hidden></button>
   <details class="fold" style="margin-top:14px"><summary>Come usare l’elenco e avvertenze</summary><div class="dcd"><ol><li>Se esiste, scegli un’altra forma farmaceutica equivalente che non richieda manipolazione (colonna “Forma alternativa”).</li><li>Se non c’è, segui la scheda tecnica (“Nota della scheda tecnica”) sulle modalità di manipolazione.</li><li>Se la scheda tecnica non dice nulla, il dato “triturabile” viene da studi di letteratura su preparati galenici.</li><li>Quando il dato viene solo dalla letteratura serve uno stretto monitoraggio clinico di efficacia e sicurezza dopo la manipolazione.</li></ol>
    <div class="rx t-warn"><b>Elenco del 2019</b><div>Versione n. 1 del 22/02/2019 (Rete Cure Sicure FVG). Nomi commerciali, formulazioni e schede tecniche possono essere cambiati e alcuni prodotti ritirati: verifica sempre la scheda tecnica aggiornata e chiedi al farmacista. L’elenco comprende i principi attivi più usati in Friuli Venezia Giulia, non tutti i farmaci in commercio. “n.d.” indica nessuna indicazione chiara in scheda tecnica o letteratura. Strumento di consultazione: non sostituisce il giudizio clinico né le procedure del tuo ospedale.</div></div></div></details>
   <details class="fold"><summary>Regole generali (Raccomandazione ministeriale n. 19)</summary><div class="dcd"><div class="sub">Ministero della Salute, ottobre 2019: manipolazione delle forme farmaceutiche orali solide (compresse e capsule).</div>
    <b>Ordine di preferenza</b><ol><li>Un farmaco industriale con AIC, non manipolato (cerca prima una forma alternativa: gocce, sciroppo, compressa effervescente o orodispersibile, granulato per sospensione).</li><li>Un farmaco la cui divisibilità è prevista dal titolare dell’AIC.</li><li>Un preparato magistrale allestito dalla Farmacia.</li><li>Solo se nessuna delle precedenti è possibile: manipolazione, con la supervisione del farmacista di riferimento.</li></ol>
    <div class="rx t-danger"><b>Non manipolare</b><ul><li>Capsule molli (la dose non si preleva in modo accurato e completo).</li><li>Compresse o capsule gastroresistenti.</li><li>Compresse o capsule a rilascio prolungato o modificato (rischio di sovradosaggio).</li><li>Qualsiasi caso in cui la scheda tecnica (RCP) lo vieti.</li><li>Farmaci cancerogeni, teratogeni, mutageni, allergizzanti o irritanti, in assenza delle dovute cautele.</li></ul></div>
    <b>Come procedere</b><ul><li>Se le informazioni sono incerte, <b>non procedere</b> (criterio cautelativo).</li><li>Manipola subito prima di ogni singola dose; non triturare insieme più principi attivi.</li><li>Igiene delle mani; evita inalazione e contatto con la polvere; un dispositivo dedicato per paziente, da pulire dopo ogni uso.</li><li>Non dividere le compresse in meno di un quarto, salvo indicazione del produttore.</li><li>Valuta le terapie concomitanti, la condizione clinica (disfagia) e l’eventuale nutrizione artificiale; con un problema di deglutizione transitorio il medico può valutare di sospendere il farmaco.</li><li>Riporta in cartella la manipolazione con data e ora e la richiesta del medico.</li></ul></div></details>
   <details class="fold"><summary>Fonti e riferimenti più recenti</summary><div class="dcd"><div class="rx t-info"><b>Puglia</b><div>Non risulta un elenco regionale pugliese di farmaci non frantumabili. Esistono procedure aziendali che recepiscono la Raccomandazione n. 19, non elenchi per farmaco: ASL BT (delibera n. 1830 del 16/12/2022) e ASL Taranto (proposta di delibera n. 1454/2023). La Raccomandazione prevede che ogni Azienda predisponga la propria lista e individui un farmacista di riferimento: chiedi alla Farmacia della tua Azienda.</div></div>
    <ul class="dcs"><li><b>Ministero della Salute, Raccomandazione n. 19</b> (ottobre 2019): il riferimento nazionale. Dà le regole, non un elenco di farmaci. <a href="https://www.salute.gov.it/imgs/C_17_pubblicazioni_2892_allegato.pdf" target="_blank" rel="noopener">Documento</a></li>
    <li><b>Do Not Crush List FVG</b> (v. n. 1, 22/02/2019): l’elenco usato in questa sezione, ancora online sul sito ARCS del Friuli Venezia Giulia. <a href="https://arcs.sanita.fvg.it/sites/default/files/migrated/documents/2026-02/Do_not_Crush_List_FVG_ver.1_22_febbraio_2019__2.pdf" target="_blank" rel="noopener">Documento</a></li>
    <li><b>SIFO</b>, manuale “Valutazione della divisibilità e frantumabilità di forme farmaceutiche orali solide” (novembre 2016). <a href="https://www.sifoweb.it/images/pdf/pubblicazioni/altre-edizioni/Farmacista_Dipartimento/SIFO_Valutazione_della_divisibilit%C3%A1.pdf" target="_blank" rel="noopener">Documento</a></li>
    <li><b>Regione Emilia-Romagna</b>, Raccomandazione regionale n. 4 “Corretta gestione delle forme farmaceutiche orali” (ottobre 2015). <a href="https://salute.regione.emilia-romagna.it/normativa-e-documentazione/rapporti/sicurezza-terapia-farmacologica/raccomandazione-4-corretta-gestione-forme-farmaceutiche-orali-2015" target="_blank" rel="noopener">Documento</a></li>
    <li><b>DysPharma</b> (dyspharma.it): supporto online italiano per la terapia orale nel paziente disfagico, costruito sul mercato farmaceutico italiano e sulle schede tecniche. Richiede la registrazione ed è citato nella procedura dell’ASL BT. Stato di aggiornamento da verificare.</li>
    <li><b>NHS Specialist Pharmacy Service (SPS)</b>, sezione “Swallowing difficulties”: guida britannica gratuita, aggiornata di frequente. Prodotti e marche sono britannici. <a href="https://www.sps.nhs.uk/home/guidance/swallowing-difficulties/" target="_blank" rel="noopener">Sito</a></li>
    <li><b>NEWT Guidelines</b> e “Drug Administration via Enteral Feeding Tubes” (Pharmaceutical Press): riferimenti britannici su sondino e disfagia, a pagamento.</li>
    <li><b>ISMP Do Not Crush list</b>: non è più aggiornata né pubblicata dall’ISMP (Pharmacy Times, gennaio 2024) e riguarda farmaci in commercio negli Stati Uniti.</li></ul>
    <div class="src">Ricerca delle fonti: novembre 2026. L’elenco di questa sezione resta quello FVG del 2019: per i farmaci critici verifica sempre la scheda tecnica attuale e chiedi al farmacista.</div></div></details>
   <details class="fold" id="dcAddW"><summary>＋ Aggiungi un farmaco personale</summary><div class="dcd"><div class="sub">Per i farmaci che non trovi. Resta solo su questo dispositivo.</div>
    <div class="row"><div><label for="dcn">Nome</label><input id="dcn" type="text" placeholder="es. Nome commerciale"></div><div><label for="dcpa">Principio attivo</label><input id="dcpa" type="text"></div></div>
    <label for="dct">Si può frantumare o aprire?</label><select id="dct"><option value="0">No: non triturare</option><option value="1">Sì: triturabile</option><option value="2" selected>Non determinato</option></select>
    <label for="dcnote">Nota</label><textarea id="dcnote" rows="3" placeholder="es. come somministrarlo, fonte"></textarea><div class="btnrow"><button type="button" class="btn primary" id="dcSave">Salva</button></div></div></details>
   <div class="disc">Fonte: Do Not Crush List FVG, Rete Cure Sicure FVG, Direzione centrale salute, politiche sociali e disabilità, Regione Autonoma Friuli Venezia Giulia (v. n. 1 del 22/02/2019).</div></div>`;
  counts();render();
  let tm=null;
  $("dcq").addEventListener("input",e=>{clearTimeout(tm);tm=setTimeout(()=>{q=e.target.value;limit=PAGE;render();},120);});
  $("dcf").addEventListener("click",e=>{const b=e.target.closest("[data-f]");if(!b)return;flt=b.dataset.f;el.querySelectorAll("#dcf .segbtn").forEach(x=>x.classList.toggle("on",x===b));limit=PAGE;render();});
  $("dcMore").addEventListener("click",()=>{limit+=PAGE;render();});
  $("dcList").addEventListener("click",e=>{const d=e.target.closest("[data-del]");if(d&&confirm("Eliminare questa voce personale?")){custom=custom.filter(c=>c.id!==d.dataset.del);store.set(CK,custom);build();counts();render();}});
  $("dcSave").addEventListener("click",()=>{
    const b=$("dcn").value.trim();if(!b){$("dcn").focus();return;}
    custom.push({id:"c"+Date.now().toString(36),b,pa:$("dcpa").value.trim(),tr:parseInt($("dct").value,10),note:$("dcnote").value.trim()});store.set(CK,custom);
    ["dcn","dcpa","dcnote"].forEach(i=>$(i).value="");$("dcAddW").open=false;build();counts();render();
  });
}
window.Dnc={mount};
})();
