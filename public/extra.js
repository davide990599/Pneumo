"use strict";
/* Pneumo · moduli clinici v1.3 — Reparto (cosa fare dai valori) · Ambulatorio (BPCO/asma) · Rubrica
   Fonti: GOLD Report 2027, GINA 2026, BTS 2017 (ossigeno), libro/newsletter di emogasanalisi.
   Supporto allo studio: non sostituisce giudizio clinico né protocolli locali. Nessun dato identificativo dei pazienti. */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=id=>{const el=$(id);if(!el)return null;const v=parseFloat(String(el.value).replace(",","."));return isFinite(v)?v:null;};
const chk=id=>!!($(id)&&$(id).checked);
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const blk=(t,h,b)=>`<div class="rx t-${t}"><b>${h}</b>${b?`<div>${b}</div>`:""}</div>`;
const sum=(t,h)=>`<div class="sum t-${t}">${h}</div>`;
const ul=a=>`<ul>${a.filter(Boolean).map(x=>`<li>${x}</li>`).join("")}</ul>`;
const field=(id,l,ph,st)=>`<div><label for="${id}">${l}</label><input id="${id}" type="number" inputmode="decimal" step="${st||"any"}" placeholder="${ph||""}"></div>`;
const cb=(id,l)=>`<label class="cbx"><input type="checkbox" id="${id}"> ${l}</label>`;
const sel=(id,l,o)=>`<div><label for="${id}">${l}</label><select id="${id}">${o.map(([v,t])=>`<option value="${v}">${t}</option>`).join("")}</select></div>`;
const DISC=`<div class="disc">Strumento di studio e consultazione: non sostituisce il giudizio clinico né i protocolli del tuo ospedale. Non inserire dati identificativi dei pazienti.</div>`;

/* ===== REPARTO · ACIDO-BASE AVANZATO (gap anionico, delta/delta, lattato) ===== */
function abAdv(){
  const {ph,hco3,paco2}=state.inputs,na=num("tx-na"),k=num("tx-k"),cl=num("tx-cl"),alb=num("tx-alb"),lac=num("tx-lac"),o=[];
  if(na!=null&&cl!=null&&hco3!=null){
    const base=k!=null?15:12,band=k!=null?3:4,ag=na+(k||0)-cl-hco3,agc=alb!=null?ag+2.5*Math.max(0,4-alb):ag;
    const hi=agc>base+band,lowHco=hco3<22;
    let t=`AG ${ag.toFixed(1)}${alb!=null?` · corretto per albumina ${agc.toFixed(1)}`:""} mEq/L (normale ${base} ± ${band}${k!=null?" con K⁺":", senza K⁺: convenzione; vale il range del laboratorio"}).`;
    let d="";
    if(hi){
      d=lowHco?"Acidosi metabolica ad <b>AG aumentato</b>: accumulo di acidi (chetoacidosi, lattica, tossici, insufficienza renale).":"AG aumentato con HCO3⁻ non basso: sospetta alcalosi metabolica associata.";
      const dAG=agc-base,dH=24-hco3;
      d+=` Delta/delta: ΔAG ${dAG.toFixed(1)} vs ΔHCO3⁻ ${dH.toFixed(1)} (atteso uguale ±2). `+(dH<dAG-2?"HCO3⁻ più alto del previsto → <b>alcalosi metabolica associata</b>.":dH>dAG+2?"HCO3⁻ più basso del previsto → <b>acidosi ipercloremica associata</b>.":"Quadro coerente con acidosi ad AG pura.");
    }else if(lowHco)d="Acidosi metabolica a <b>AG normale</b> (ipercloremica): perdita di HCO3⁻ (diarrea, acidosi tubulare renale).";
    else d="AG nella norma.";
    o.push(blk(hi?"warn":"info","Gap anionico",t+"<br>"+d+(alb==null?" <span class=\"mut\">Con albumina bassa l’AG è sottostimato (+2,5 per ogni g/dL sotto 4,0).</span>":"")));
  }
  if(lac!=null)o.push(blk(lac>2.2?"warn":"ok",`Lattato ${lac} mmol/L`,lac>2.2?ul(["Sopra il normale (0,5–2,2). Tipo A: ipoperfusione/ipossia (shock, sepsi, anemia grave). Tipo B: metabolismo alterato (metformina, <b>β-agonisti</b>, fegato).","Dopo SABA ad alte dosi (asma/BPCO) è atteso un rialzo di tipo B. Contestualizza prima di allarmarti.","Prelievo difficoltoso o processazione lenta: falso rialzo, senza variazione del pH."]):"Nei limiti."));
  return o.join("");
}

/* ===== REPARTO · COSA FARE ===== */
function therapy(){
  const s=state.inputs,{ph,paco2,pao2,hco3}=s,spo2=num("tx-spo2"),fr=num("tx-fr"),ctx=$("tx-ctx").value,ven=$("tx-camp").value==="v";
  const crit=chk("tx-crit"),risk=chk("tx-risk")||ctx==="copd",o=[];let H;
  if(paco2==null||(pao2==null&&!ven))return blk("mut","Dati insufficienti","Inserisci PaCO2 e PaO2 (e il pH) nel referto in alto. Con campione venoso basta la PaCO2.");
  const hyper=paco2>45,hypox=!ven&&pao2<60,acid=ph!=null&&ph<7.35,atRisk=risk||hyper;
  const asma=ctx==="asma";
  const lo=asma?92:atRisk?88:94,hi=asma?95:atRisk?92:98;
  if(ven)o.push(blk("warn","Campione venoso","PaO2, P/F e gradiente A-a non sono valutabili (servono sangue arterioso). pH venoso ≈ arterioso −0,02/−0,05; PCO2 venosa ≈ +5–10 mmHg: se serve decidere sulla ventilazione, conferma su arterioso."));
  /* quadro */
  let q,qt,qb="";
  if(hyper&&hypox){q="Insufficienza respiratoria ipossiemica-ipercapnica (tipo 2)";qt="danger";}
  else if(hyper){q="Ipercapnia"+(ven?"":" con PaO2 ≥60 mmHg");qt="warn";}
  else if(hypox){q="Insufficienza respiratoria ipossiemica (tipo 1)";qt="danger";}
  else{q=ven?"PCO2 nei limiti":"PaO2 ≥60 e PaCO2 ≤45: scambi nei limiti";qt="ok";}
  if(hyper)qb=ph==null?"Senza pH non distinguo acuta da cronica.":acid?`Acidosi respiratoria (pH ${ph}): acuta o acuta su cronica${hco3!=null&&hco3>=30?" (HCO3⁻ alto: componente cronica)":""}.`:"pH ≥7,35: ipercapnia compensata (cronica) o fase precoce.";
  /* scenario */
  if(hyper&&acid){
    const sev=ph<7.25;
    H=sev?["danger","pH &lt;7,25 · area intensiva · NIV subito, pronto a intubare"]:["danger",`Acidosi respiratoria · NIV se persiste dopo ~1 h · O₂ ${lo}–${hi}%`];
    if(sev)o.push(blk("danger","Area monitorata / terapia intensiva","Chiama il rianimatore/UTIR. NIV se non controindicata e collaborante, ma alto rischio di fallimento."));
    o.push(blk("danger","NIV",ul(["Indicata se PaCO2 ≥45 mmHg e pH ≤7,35, oppure dispnea grave con affaticamento (accessori, respiro paradosso), oppure ipossiemia persistente nonostante O₂ (GOLD 2027, Fig. 4.9). Controindicazioni assolute escluse.","Parametri di partenza tipici: EPAP 4–5, IPAP 10–15 cmH₂O, titola su volume corrente, comfort e pH; FiO2 per SpO2 88–92% (protocollo locale prevale).","Ripeti l’emogas a 1–2 h: se pH, PaCO2 e FR non migliorano → intensiva/intubazione.","Svezzamento: sospendi quando tollera ≥4 h in respiro spontaneo; HFNT utile nello svezzamento (GOLD)."])));
    o.push(blk("warn","Alto flusso nasale (HFNT)","Alternativa se NIV non tollerata o controindicata, o ipossiemia persistente (GOLD 2027, Fig. 4.8). Nell’IRA ipercapnica la NIV resta la modalità indicata."));
    if(asma)o.push(blk("danger","Asma acuta con ipercapnia","Ipercapnia e acidosi in asma acuta indicano esaurimento: terapia intensiva, non attendere."));
  }else if(hyper){
    H=["warn",`Ipercapnia compensata · O₂ controllato ${lo}–${hi}% · emogas a 30–60 min`];
    o.push(blk("warn","Ipercapnia senza acidosi",ul(["Venturi 24% (2–3 L/min) o 28% (4 L/min), oppure occhialini 1–2 L/min.","Ripeti l’emogas dopo 30–60 min e a ogni aumento di FiO2; sorveglia la sonnolenza.","Se compare acidosi (pH &lt;7,35) → NIV."])));
  }else if(hypox){
    if(asma)H=["danger",`Asma acuta ipossiemica · titola O₂ a ${lo}–${hi}% (max 96%)`];
    else H=atRisk?["danger","Ipossiemia a rischio ipercapnia · Venturi 24–28% · target 88–92%"]:["danger","Ipossiemia · target 94–98% · sali di dispositivo se non basta"];
    if(asma)o.push(blk("danger","Ossigeno nell’asma acuto (GINA 2026)",ul(["Solo se SpO2 &lt;92%; titola a <b>92–95%</b>, mai oltre 96% negli adulti (soglie abbassate nel 2026).","SpO2 &lt;92% = presentazione grave; &lt;90% richiede terapia aggressiva e trasferimento."])));
    else if(atRisk)o.push(blk("danger","Ipossiemia in paziente a rischio ipercapnia",ul(["Venturi 24% (2–3 L/min) → 28% (4 L/min) o occhialini 1–2 L/min; sali solo se SpO2 &lt;88%.","BPCO con IRA ipossiemica: <b>HFNT è la prima modalità di supporto</b> se l’ossigeno non basta; NIV se compare ipercapnia o HFNT fallisce (GOLD 2027, Fig. 4.7).","Emogas entro 1 h da ogni aumento di ossigeno."])));
    else o.push(blk("danger","Scala dei dispositivi (BTS 2017)",ul(["SpO2 &lt;85%: reservoir 15 L/min, poi riduci a 94–98%.","SpO2 ≥85%: occhialini 2–6 L/min o maschera semplice 5–10 L/min; poi Venturi 35–40% o reservoir.","Non raggiungi il target o c’è lavoro respiratorio: alto flusso (HFNC), CPAP/NIV in ambiente monitorato; se non migliora, intensiva."])));
    const pf=compute(s,state.dur).oxy.pf;
    if(pf!=null)o.push(blk(pf<200?"danger":"warn",`P/F ${Math.round(pf)}`,pf<100?"Insufficienza respiratoria grave.":pf<200?"Insufficienza respiratoria moderata: ambiente ad alta intensità, cerca la causa.":pf<300?"Insufficienza respiratoria lieve.":"Lieve alterazione."));
  }else{
    if(spo2!=null&&spo2<lo){H=["warn",`SpO2 ${spo2}% sotto target ${lo}–${hi}% · inizia o aumenta O₂ titolando`];o.push(blk("warn","Scambi nei limiti ma SpO2 bassa","Titola l’ossigeno al target e ricontrolla; verifica sensore e perfusione periferica."));}
    else{H=["ok",ven?"PCO2 nei limiti":"Scambi nei limiti · nessuna ossigenoterapia necessaria"];
    o.push(blk("ok","Nessuna indicazione a ossigeno dagli scambi","Non dare ossigeno a pazienti non ipossiemici. Se la SpO2 è fuori target controlla sensore e perfusione; considera metaemoglobina e carbossiemoglobina."));}
  }
  o.unshift(blk(qt,q,qb));
  o.unshift(blk("info",`Target SpO2 ${lo}–${hi}%`,asma?"Asma acuto: ossigeno solo se SpO2 &lt;92% (GINA 2026).":atRisk?"Rischio ipercapnia (BPCO severa, obesità-ipoventilazione, neuromuscolare, parete toracica): ossigeno controllato (BTS 2017; GOLD 2027).":"Pazienti non a rischio ipercapnico (BTS 2017). Se critico: reservoir 15 L/min in attesa dell’emogas."));
  /* ipocapnia: PaO2 standardizzata (Mays) */
  if(!ven){const ox=compute(s,state.dur).oxy;
    if(ox.corr!=null&&ox.corr<pao2-5&&ox.corr<80)o.push(blk(ox.corr<60&&pao2>=60?"warn":"info",`Ipocapnia: PaO2 standardizzata ${Math.round(ox.corr)} mmHg`,ox.corr<60&&pao2>=60?"La PaO2 misurata sembra normale solo perché il paziente iperventila: a PaCO2 40 sarebbe &lt;60 mmHg (ipossiemia mascherata). Valuta lo scambio gassoso con stPaO2/FiO2 e gradiente A-a.":"L’iperventilazione alza la PaO2 misurata: lo scambio gassoso è peggiore di quanto sembri (Mays: PaO2 + 1,66 × (PaCO2 − 40)). Il P/F resta calcolato sulla PaO2 misurata."));}
  /* titolazione */
  if(spo2!=null){
    if(spo2<lo)o.push(blk("warn",`SpO2 ${spo2}% sotto target`,`Sali di un gradino (${atRisk?"Venturi 24→28% o occhialini +1 L/min":"più flusso o dispositivo successivo"}) e ricontrolla.`));
    else if(spo2>hi)o.push(blk("warn",`SpO2 ${spo2}% sopra target`,atRisk||asma?"Riduci l’ossigeno: rischio di ipercapnia.":"Riduci l’ossigeno: l’iperossia non serve."));
    else o.push(blk("ok",`SpO2 ${spo2}% nel target`,"Mantieni e rivaluta."));
  }
  if(fr!=null&&fr>30)o.push(blk("warn","FR >30","Con Venturi alza il flusso per mantenere il flusso totale: 24% → 3 L/min, 28% → 6, 35% → 12, 40% → 15."));
  if(crit)o.push(blk("danger","Paziente critico","Reservoir 15 L/min subito senza attendere l’emogas, chiama il medico di guardia/rianimatore, poi titola."));
  /* contesto clinico */
  if(ctx==="copd"){
    const sev=(hypox||(hyper&&acid));
    o.push(blk(sev?"danger":"info",`BPCO riacutizzata${sev?" · gravità: GRAVE (EGA)":""}`,ul([
      "Gravità GOLD (Fig. 4.2): moderata se ≥3 criteri su 5 tra dispnea VAS ≥5, FR ≥24, FC ≥95, SpO2 &lt;92% in aria, PCR ≥10 mg/L; grave se in più PaO2 ≤60 e/o PaCO2 &gt;45 con pH &lt;7,35.",
      "Broncodilatatori: SABA ± SAMA di prima linea; aumenta dose e frequenza, usa nebulizzatore o distanziatore.",
      "Steroidi sistemici: <b>5 giorni</b> (Evidenza A).",
      "Antibiotici solo se espettorato purulento, coltura positiva o ventilazione (anche NIV): <b>5 giorni</b>.",
      "Eparina a basso peso molecolare, bilancio idrico, cerca e tratta scompenso, aritmie, embolia polmonare.",
      "Intubazione (Fig. 4.10): ipossiemia a rischio di vita nonostante HFNT/NIV, intolleranza, post-arresto, coscienza ridotta o agitazione, aspirazione massiva, secrezioni non gestibili, instabilità emodinamica o aritmie gravi.",
      "Rischio cardiovascolare: dopo ogni riacutizzazione moderata o grave il rischio di eventi cardiovascolari gravi o morte è <b>massimo nella prima settimana</b> (HR ≈10 nei giorni 1–7, ≈4 nei giorni 8–14, ≈3 nei giorni 15–30; GOLD 2027, Fig. 4.5). Considera troponina e BNP durante la riacutizzazione (evidenza debole); nessuna prevenzione cardiovascolare di routine (es. aspirina); β-bloccanti e statine solo se indicati.",
      "Dimissione (Fig. 4.11): eosinofili alti → LABA+LAMA+ICS; rivedi tecnica inalatoria; follow-up &lt;4 e &lt;12 settimane."])));
  }
  if(asma&&!hyper)o.push(blk("info","Asma acuta · punti chiave (GINA 2026)",ul(["SABA ripetuti + ipratropio nelle riacutizzazioni moderate-gravi (Evidenza A).","Steroide sistemico precoce: adulti prednisolone 40–50 mg/die per 5–7 giorni; niente scalare se &lt;2 settimane.","Antibiotici solo con evidenza di infezione (febbre e espettorato purulento, polmonite).","Sonnolenza o fatica: rischio di ipercapnia e insufficienza respiratoria.","Alla dimissione: ICS-contenente di mantenimento (iniziare a Step 4, meglio MART), reliever, ciclo breve di OCS. Mai SABA da solo."])));
  const m=ph!=null&&hco3!=null?compute(s,state.dur).ab:null;
  if(m&&m.primary&&m.primary.includes("metabolica")&&!hyper)o.push(blk("info","Disturbo metabolico","L’ossigeno non lo corregge: tratta la causa e verifica che il compenso respiratorio sia adeguato."));
  return sum(H[0],H[1])+o.join("")+abAdv();
}
function renderTherapy(){const b=$("txOut");if(b)b.innerHTML=therapy();}

const DEV=`<details><summary>Dispositivi O₂: flussi e FiO2 indicative</summary><div class="tw"><table><tr><th>Dispositivo</th><th>Flusso</th><th>FiO2</th><th>Uso</th></tr>
<tr><td>Occhialini</td><td>1 · 2 · 3 L/min</td><td>≈25 · 29 · 33%</td><td>Variabile con FR; &gt;4 L/min scomodo</td></tr>
<tr><td>Venturi blu</td><td>2 L/min (3 se FR&gt;30)</td><td>24%</td><td>Ipercapnia / a rischio</td></tr>
<tr><td>Venturi bianca</td><td>4 L/min (6)</td><td>28%</td><td>Ipercapnia / a rischio</td></tr>
<tr><td>Venturi gialla</td><td>8 L/min (12)</td><td>35%</td><td>Titolazione</td></tr>
<tr><td>Venturi rossa</td><td>10 L/min (15)</td><td>40%</td><td>Titolazione</td></tr>
<tr><td>Venturi verde</td><td>15 L/min</td><td>60%</td><td>Poi reservoir</td></tr>
<tr><td>Maschera semplice</td><td>5–10 L/min</td><td>≈40–60%</td><td>Mai &lt;5 L/min</td></tr>
<tr><td>Reservoir</td><td>10–15 L/min</td><td>≈60–90%</td><td>Critici, SpO2 &lt;85%</td></tr>
<tr><td>Alto flusso (HFNT)</td><td>30–60 L/min</td><td>21–100%</td><td>Ipossiemia persistente; NIV non tollerata</td></tr></table></div>
<div class="src">Fonti: BTS 2017; GOLD 2027 (Fig. 4.6–4.10). I flussi Venturi sono uno schema di riferimento: vale l’etichetta del dispositivo del tuo ospedale.</div></details>`;

/* ===== AMBULATORIO · BPCO (GOLD 2027) ===== */
function qcopd(mm,cat,sg){
  const L=[];let sym=false,any=false;
  if(mm!=null){if(mm<0||mm>4||!Number.isInteger(mm))L.push("mMRC fuori range (0–4): ignorato.");else{any=true;if(mm>=2)sym=true;L.push(`<b>mMRC ${mm}</b>: ${mm>=2?"dispnea importante (≥2: più sintomi, soglia GOLD)":"poca dispnea (0–1)"}.`);}}
  if(cat!=null){if(cat<0||cat>40)L.push("CAAT/CAT fuori range (0–40): ignorato.");else{any=true;if(cat>=10)sym=true;L.push(`<b>CAAT/CAT ${cat}</b>: impatto ${cat<10?"basso (&lt;10)":cat<=20?"medio (10–20)":cat<=30?"alto (21–30)":"molto alto (31–40)"}${cat>=10?"; ≥10 = più sintomi (soglia GOLD)":""}.`);}}
  if(sg!=null){if(sg<0||sg>100)L.push("SGRQ fuori range (0–100): ignorato.");else{any=true;if(sg>=25)sym=true;L.push(`<b>SGRQ ${sg}</b>: ${sg>=25?"≥25 = più sintomi (equivale a CAAT/CAT ≥10 per GOLD)":"&lt;25 = meno sintomi"}.`);}}
  return{any:any,sym:sym,block:any?blk(sym?"warn":"ok","Questionari (GOLD 2027)",ul(L)+`<div>Carico di sintomi: <b>${sym?"più sintomi (gruppi B/E)":"meno sintomi (gruppo A)"}</b>.</div>`):""};
}
function copd(){
  const r=num("cp-r"),f=num("cp-f"),mm=num("cp-mm"),cat=num("cp-cat"),sg=num("cp-sgrq"),exm=num("cp-exm")||0,exs=num("cp-exs")||0,eos=num("cp-eos"),pao2=num("cp-pao2"),th=$("cp-th").value;
  const asma=chk("cp-asma"),bc=chk("cp-bc"),pna=chk("cp-pna"),exf=chk("cp-exf"),ipo=chk("cp-cor"),o=[];let H;
  const Q=qcopd(mm,cat,sg);
  if(r==null)return blk("mut","Dati insufficienti","Inserisci almeno FEV1/FVC post-broncodilatatore.")+Q.block;
  if(r>=0.70)return sum("ok","FEV1/FVC post-BD ≥0,70: BPCO non confermata")+blk("info","Possibile pre-BPCO (GOLD 2027)",ul(["Con fattori di rischio (fumo, biomasse, esposizioni professionali, eventi respiratori precoci) e sintomi, alterazioni strutturali alla TC o alterazioni funzionali: <b>pre-BPCO</b>. Non è ancora BPCO: monitora con valutazione clinica e spirometria di controllo.","Gruppi: PRISm (FEV1 post-BD &lt;80%); limitazione borderline (rapporto sotto il limite inferiore della norma, o &lt;0,70 pre-BD ma ≥0,70 post-BD); enfisema o ispessimento bronchiale alla TC; fumatori o esposti a biomasse con tosse e catarro cronici; fumatori o esposti a biomasse con DLCO isolatamente bassa.","Escludi asma, bronchiectasie, cardiopatia, obesità, deconditioning. Spirometria sempre post-broncodilatatore. Per la diagnosi di BPCO resta il criterio FEV1/FVC post-BD &lt;0,70."]))+Q.block;
  const g=f==null?"—":f>=80?"GOLD 1 (lieve)":f>=50?"GOLD 2 (moderato)":f>=30?"GOLD 3 (grave)":"GOLD 4 (molto grave)";
  const ex=exm+exs,sym=Q.sym,grp=ex>=1?"E":sym?"B":"A";
  o.push(blk("danger","Ostruzione persistente confermata",`FEV1/FVC post-BD &lt;0,70. ${f!=null?`Grado: <b>${g}</b> (FEV1 ${f}%).`:"Inserisci il FEV1 post-BD per il grado."}`));
  o.push(blk(grp==="E"?"danger":grp==="B"?"warn":"ok",`Gruppo ${grp}`,grp==="E"?"≥1 riacutizzazione moderata o grave nell’ultimo anno (GOLD 2027).":grp==="B"?"Nessuna riacutizzazione, ma mMRC ≥2, CAAT/CAT ≥10 o SGRQ ≥25.":"Nessuna riacutizzazione, mMRC 0–1, CAAT/CAT &lt;10 e SGRQ &lt;25."));
  if(Q.any)o.push(Q.block);
  /* fattori ICS - Fig 3.10 */
  const strong=exs>=1||exm>=2||(eos!=null&&eos>=300)||asma,against=pna||(eos!=null&&eos<100),mid=(exm===1&&exs===0)||(eos!=null&&eos>=100&&eos<300);
  const icsTxt=against?"<b>sfavorevole</b> all’ICS ("+[pna?"polmoniti ricorrenti":"",eos!=null&&eos<100?"eosinofili &lt;100":""].filter(Boolean).join(", ")+")":strong?"<b>fortemente a favore</b> dell’ICS ("+[exs>=1?"ricovero":"",exm>=2?"≥2 moderate/anno":"",eos>=300?`eosinofili ${eos}`:"",asma?"asma":""].filter(Boolean).join(", ")+")":mid?"<b>a favore</b> dell’ICS (1 moderata/anno o eosinofili 100–299)":"serve la conta degli eosinofili";
  const t=[];
  if(th==="none"){
    if(grp==="A"){H="Gruppo A → LAMA";t.push("<b>LAMA</b> come prima scelta (novità GOLD 2027). Un broncodilatatore a breve durata solo se il LAMA non è disponibile o accessibile. Continua se il beneficio è documentato.");}
    else if(grp==="B"){H=`Gruppo B${f!=null?" · "+g.split(" ").slice(0,2).join(" "):""} → LABA+LAMA`;t.push("<b>LABA+LAMA</b> (inalatore singolo se possibile: migliora l’aderenza).");}
    else{H=`Gruppo E → LABA+LAMA${eos!=null&&eos>=300?" (considera +ICS)":""}`;t.push("<b>LABA+LAMA</b>. Se eosinofili ≥300/µL considera <b>LABA+LAMA+ICS</b>.");}
  }else{
    const exac=ex>=1,dysp=!exac&&sym;
    if(!exac&&!dysp){H="Bassa attività di malattia → continua la terapia";t.push("Continua il trattamento in corso e rivaluta a 3–6 mesi.");}
    if(dysp){
      if(th==="lama"||th==="laba"){H="Dispnea persistente → LABA+LAMA";t.push("Passa a <b>LABA+LAMA</b>.");}
      else if(th==="labaics"){H=asma||strong?"Dispnea su LABA+ICS → LABA+LAMA+ICS":"Dispnea su LABA+ICS → valuta LABA+LAMA";t.push(strong?"Escalation a <b>LABA+LAMA+ICS</b>.":"Valuta il passaggio a <b>LABA+LAMA</b> se l’ICS non è indicato.");}
      else{H="Dispnea persistente → ottimizza, non escalare";t.push("Cambia device o molecole, rafforza i trattamenti non farmacologici (riabilitazione), considera <b>ensifentrine</b> (GOLD 2027: verifica disponibilità in Italia), cerca altre cause di dispnea.");}
    }
    if(exac){
      if(th==="lama"||th==="laba"){const hi=eos!=null&&eos>=300;H=hi?"Riacutizzazioni, eos ≥300 → LABA+LAMA+ICS":"Riacutizzazioni → LABA+LAMA";t.push(eos==null?"Serve la conta eosinofili: &lt;300 → LABA+LAMA, ≥300 → LABA+LAMA+ICS.":hi?"Eosinofili ≥300: <b>LABA+LAMA+ICS</b>.":"Eosinofili &lt;300: <b>LABA+LAMA</b>.");}
      else if(th==="labalama"){
        if(eos==null){H="Riacutizzazioni su LABA+LAMA → serve eosinofili";t.push("Serve la conta eosinofili: ≥100 → triplice; &lt;100 → roflumilast o azitromicina.");}
        else if(eos>=100){H="Riacutizzazioni su LABA+LAMA, eos ≥100 → LABA+LAMA+ICS";t.push("Eosinofili ≥100: <b>LABA+LAMA+ICS</b> (inalatore singolo se possibile).");}
        else{H="Riacutizzazioni, eos &lt;100 → roflumilast o azitromicina";t.push("Eosinofili &lt;100: <b>azitromicina</b> (nei non fumatori attuali; valuta il rischio di resistenze) oppure <b>roflumilast</b> (FEV1 &lt;50%, bronchite cronica e precedente riacutizzazione grave).");}
      }else if(th==="labaics"){H="Riacutizzazioni su LABA+ICS → LABA+LAMA+ICS";t.push("Recenti riacutizzazioni: valuta l’escalation a <b>LABA+LAMA+ICS</b> (eosinofili ≥100/µL; &lt;100 valuta alternative, Fig. 3.12).");}
      else{
        const bio=eos!=null&&eos>=300;
        H=bio?"Riacutizzazioni in triplice, eos ≥300 → biologico":"Riacutizzazioni in triplice → roflumilast/azitromicina";
        if(bio)t.push("Eosinofili ≥300/µL: aggiungi <b>dupilumab</b> (se bronchite cronica) o <b>mepolizumab</b> (con o senza bronchite cronica) (GOLD 2027, Fig. 3.9 e 3.11). Verifica indicazione e rimborso AIFA. Astegolimab (risultati discordanti) e tozorakimab (meno riacutizzazioni in fase 3, indipendente dagli eosinofili) sono nuovi dati ma <b>non cambiano l’algoritmo</b>.");
        t.push("In alternativa o in aggiunta: azitromicina (non fumatori attuali) o roflumilast (FEV1 &lt;50%, bronchite cronica e precedente riacutizzazione grave).");
        t.push("Valuta de-escalation dell’ICS solo se polmonite o effetti collaterali; con eosinofili ≥300 la de-escalation aumenta le riacutizzazioni.");
      }
    }
  }
  o.push(blk("info",th==="none"?"Terapia iniziale (Fig. 3.8)":"Terapia di follow-up (Fig. 3.9)",ul(t)+`<div>Indicazione all’ICS (Fig. 3.10): ${icsTxt}.</div>`));
  if(grp==="B"||grp==="E"||(th!=="none"&&sym))o.push(blk("warn","Riabilitazione respiratoria: invia ora","GOLD 2027: già alla diagnosi nei gruppi B ed E e nei pazienti ancora dispnoici al follow-up. Programma strutturato con esercizio, educazione e supporto all’autogestione."));
  if(ex>=1)o.push(blk("warn","Rischio cardiovascolare dopo la riacutizzazione","Dopo ogni riacutizzazione moderata o grave il rischio di eventi cardiovascolari gravi o morte è <b>massimo nella prima settimana</b> (HR ≈10 nei giorni 1–7), poi cala (≈4 nei giorni 8–14, ≈3 nei giorni 15–30, ≈1,7 fino a 6 mesi; GOLD 2027, Fig. 4.5). Valuta i sintomi cardiovascolari e rivedi comorbilità e terapia. β-bloccanti e statine solo se hanno un’indicazione cardiovascolare; nessuna prevenzione di routine (es. aspirina)."));
  o.push(blk("mut","TC torace (GOLD 2027, Fig. 2.16)","Raccomandata alla valutazione iniziale, dove disponibile: <b>senza mezzo di contrasto, in inspirazione ed espirazione</b>, per enfisema, bronchiectasie, tappi di muco e altri reperti. Non è necessaria per la diagnosi e non sostituisce la spirometria. Ripetila se riacutizzazioni persistenti, sintomi sproporzionati al quadro funzionale o mancata risposta alla terapia. TC a basso dosaggio annuale se rientra nei criteri di screening del tumore polmonare."));
  o.push(blk("mut","Per tutti",ul(["Cessazione del fumo; riduci le esposizioni.","Vaccini: influenza, COVID-19, pneumococco (PCV20 o PCV21), RSV (tutti ≥75 anni; 50–74 anni con malattia cardiaca o polmonare cronica o altri fattori di rischio), Tdap, zoster (≥50 anni).","Attività fisica regolare; controlla la tecnica inalatoria; piano d’azione scritto."])));
  if(pao2!=null){
    const l=pao2<=55||(pao2<60&&ipo);
    o.push(blk(l?"warn":"ok",l?"Ossigenoterapia a lungo termine: indicata":"Ossigenoterapia a lungo termine: non indicata",l?"PaO2 ≤55 mmHg (o SaO2 &lt;88%), oppure 55–59 con ipertensione polmonare, scompenso cardiaco o eritrocitosi (Ht &gt;55%). Titola a SaO2 ≥90% e ricontrolla a 60–90 giorni (Fig. 3.22).":"Non prescrivere di routine con desaturazione moderata a riposo o da sforzo. Se PaO2 55–59 valuta ipertensione polmonare, scompenso, eritrocitosi."));
  }
  o.push(blk("mut","NIV domiciliare","Utile in pazienti selezionati con ipercapnia diurna marcata e ricovero recente. Invio a centro di ventilazione."));
  if(asma)o.push(blk("warn","Asma e BPCO insieme","Il trattamento deve contenere un ICS: non LABA e LAMA da soli (GINA 2026, cap. 7)."));
  return sum(grp==="E"?"danger":grp==="B"?"warn":"ok",H)+o.join("");
}

/* ===== AMBULATORIO · ASMA (GINA 2026) ===== */
function asthma(){
  const st=parseInt($("as-st").value,10),tk=$("as-tk").value,fev=num("as-fev"),eos=num("as-eos"),feno=num("as-feno"),ocs=num("as-ocs")||0,dx=$("as-dx").value,fq=$("as-fq").value;
  const gSc=["as-c1","as-c2","as-c3","as-c4"].filter(chk).length,atop=chk("as-atop"),fum=chk("as-fum"),o=[];
  const act=num("as-act"),acq=num("as-acq"),Ql=[],cats=[];
  if(act!=null){if(act<5||act>25||!Number.isInteger(act))Ql.push("ACT fuori range (5–25, numero intero): ignorato.");else{const c=act>=20?0:act>=16?1:2;cats.push(c);Ql.push(`<b>ACT ${act}</b>: ${c===0?"ben controllata (20–25)":c===1?"non ben controllata (16–19)":"molto scarsamente controllata (5–15)"}.`);}}
  if(acq!=null){if(acq<0||acq>6)Ql.push("ACQ fuori range (0–6): ignorato.");else{const c=acq<=0.75?0:acq>=1.5?2:1;cats.push(c);Ql.push(`<b>ACQ ${String(acq).replace(".",",")}</b>: ${c===0?"ben controllata (≤0,75)":c===2?"non controllata (≥1,5)":"zona grigia (0,75–1,5): parzialmente controllata"}.`);}}
  if(!cats.length||gSc>0){const c=gSc===0?0:gSc<=2?1:2;cats.push(c);Ql.push(`<b>GINA ${gSc}/4</b>: ${c===0?"ben controllata":c===1?"parzialmente controllata":"non controllata"}.`);}
  const lvl=Math.max.apply(null,cats),sc=lvl===0?0:lvl===1?1:3;
  if(cats.length>1&&Math.max.apply(null,cats)-Math.min.apply(null,cats)>=2)Ql.push("Gli strumenti non concordano: ricontrolla le risposte e valuta clinicamente.");
  const RF=[["as-r1","≥1 riacutizzazione grave nell’ultimo anno: rivedi trigger, aderenza e tecnica; se sei in Track 2 passa a Track 1 (riduce le riacutizzazioni)."],["as-r2","Intubazione o terapia intensiva per asma: rischio molto alto, seguimento specialistico."],["as-r3","Uso eccessivo di SABA: passa a un reliever con ICS (Track 1, ICS-formoterolo al bisogno)."],["as-r4","ICS non prescritto o aderenza/tecnica inadeguate: verifica prescrizione, aderenza e tecnica inalatoria."],["as-r5","Comorbilità (obesità, rinosinusite, reflusso, allergia alimentare, gravidanza): trattale."],["as-r6","Eosinofili o FeNO elevati: asma di tipo 2; nell’asma grave valuta i biologici."],["as-r7","Problemi psicosociali importanti: offri supporto e semplifica il regime."]].filter(function(x){return chk(x[0]);});
  const hasRisk=RF.length>0||(num("as-ocs")||0)>=1||(num("as-fev")!=null&&num("as-fev")<60);
  const T1=["—","ICS-formoterolo a basso dosaggio <b>al bisogno</b> (AIR-only)","ICS-formoterolo a basso dosaggio <b>al bisogno</b> (AIR-only)","<b>MART</b> con ICS-formoterolo a basso dosaggio (mantenimento 1 puff mattina e sera + al bisogno)","<b>MART</b> con ICS-formoterolo a dose media (2 puff mattina e sera + al bisogno)","Step 4 + <b>LAMA</b>; invio per fenotipizzazione; valuta ICS-formoterolo ad alto dosaggio di mantenimento e <b>biologico</b>"];
  const T2=["—","ICS-SABA al bisogno (o SABA con ICS a ogni assunzione)","ICS a basso dosaggio di mantenimento + ICS-SABA o SABA al bisogno","ICS-LABA a basso dosaggio + ICS-SABA o SABA al bisogno","ICS-LABA a dose media + ICS-SABA o SABA al bisogno","Step 4 + <b>LAMA</b>; invio per fenotipizzazione; valuta ICS-LABA ad alto dosaggio e <b>biologico</b>"];
  const T=tk==="1"?T1:T2;let H;
  if(dx==="no")o.push(blk("warn","Conferma obiettiva prima di trattare (GINA 2026)",ul(["Cerca limitazione variabile al flusso aereo, ideale prima di iniziare l’ICS.","Reversibilità: FEV1 <b>o FVC</b> ≥12% e ≥200 mL dopo broncodilatatore (più certa se ≥15% e ≥400 mL); PEF ≥20% se non c’è spirometria.","Variabilità del PEF &gt;10% (media su 2 settimane, 2 misure al giorno); FEV1 ≥12% e ≥200 mL dopo 4 settimane di ICS.","Broncoprovocazione: calo FEV1 ≥20% con metacolina, ≥15% con iperventilazione/salina ipertonica/mannitolo, &gt;10% e &gt;200 mL con esercizio."])));
  else o.push(blk("ok","Diagnosi confermata","Limitazione variabile al flusso aereo documentata."));
  if(fum)o.push(blk("warn","Fumatore o ex fumatore","Se FEV1/FVC post-BD &lt;0,70 persistente valuta asma + BPCO: tratta con ICS e usa GOLD per la parte BPCO."));
  const ctl=sc===0?"ben controllata":sc<=2?"parzialmente controllata":"non controllata",ct=sc===0?"ok":sc<=2?"warn":"danger";
  if(st===0){
    const m={a:[1,"Step 1–2"],b:[1,"Step 1–2"],c:[3,"Step 3"],d:[4,"Step 4"]}[fq],s0=m[0]===1?1:m[0];
    const alt={a:"Alternativa Track 2: ICS+SABA al bisogno (combinati o separati).",b:"Alternativa Track 2: ICS a basso dosaggio quotidiano + ICS-SABA o SABA al bisogno (valuta l’aderenza).",c:"Alternativa Track 2: ICS-LABA a basso dosaggio + ICS-SABA, oppure ICS a dose media + SABA.",d:"Alternativa Track 2: ICS-LABA a dose media + ICS-SABA o SABA."}[fq];
    H=`Inizio terapia · ${m[1]} → ${T1[s0].replace(/<\/?b>/g,"")}`;
    o.push(blk("info",`Terapia iniziale (GINA Box 4-4, ${m[1]})`,ul([T1[s0],alt,"Dopo una riacutizzazione in chi non assume terapia: inizia di solito allo Step 4, meglio con MART.","Mai SABA da solo."])));
  }else{
    o.push(blk(ct,`Asma ${ctl}`,ul(Ql)+(ocs>=1?"<div>≥1 ciclo di OCS nell’ultimo anno: rischio di riacutizzazione.</div>":"")+"<div class=\"mut\">ACT non è validato con ICS-formoterolo al bisogno: se c’è uso frequente del reliever o riacutizzazioni, valuta il rischio a parte (GINA 2026).</div>"));
    if(RF.length)o.push(blk("warn","Rischio futuro di riacutizzazioni: aumentato",ul(RF.map(function(x){return x[1];}))));
    if(sc===0&&ocs===0&&hasRisk){
      H=`Ben controllata ma rischio aumentato · mantieni Step ${st} · step-down con cautela`;
      o.push(blk("warn",`Mantieni Step ${st}`,ul([T[st],"Con fattori di rischio di riacutizzazione lo step-down va fatto solo con stretta supervisione, dopo aver trattato i fattori modificabili.","<b>Non sospendere mai l’ICS</b>."])));
    }else if(sc===0&&ocs===0){
      H=`Ben controllata · mantieni Step ${st} · step-down dopo 2–3 mesi`;
      o.push(blk("ok",`Mantieni Step ${st}`,ul([T[st],"Dopo 2–3 mesi di buon controllo: step-down graduale alla dose minima efficace, con piano d’azione scritto e rivalutazione.","<b>Non sospendere mai l’ICS</b> (salvo breve pausa per confermare la diagnosi)."])));
    }else{
      const nx=Math.min(5,st+1);
      H=st>=5?"Non controllata in Step 5 → centro asma grave":`${ctl} → step-up a Step ${nx}`;
      o.push(blk("info","Prima di aumentare",ul(["Conferma che i sintomi siano asma; tecnica inalatoria e aderenza; trigger e comorbidità (rinite, reflusso, obesità, fumo, farmaci)."])));
      o.push(blk("info",st>=5?"Step 5 · già al massimo":`Step-up a Step ${nx}`,st>=5?"Invio a centro per asma grave.":ul([T[nx],tk==="2"&&ocs>=1?"Dopo riacutizzazione: passa a Track 1 se possibile (riduce il rischio di nuove riacutizzazioni).":""])));
    }
  }
  if(st>=4||ocs>=2){
    const t2=(eos!=null&&eos>=150&&eos<=1500)||(feno!=null&&feno>=25);
    o.push(blk("warn","Asma grave o difficile da trattare",ul(["Prima verifica diagnosi, tecnica, aderenza e comorbidità. Se non controllata con ICS-LABA a dose media-alta: centro per asma grave.","Step 5: aggiungi LAMA (novità 2026: triplice budesonide-formoterolo-glicopirronio se non controllata con ICS-LABA a dose media).",t2?"Biomarcatori di tipo 2 presenti (eosinofili 150–1500/µL o FeNO ≥25 ppb): anti-IL5/5R (mepolizumab, benralizumab, depemokimab; reslizumab EV), anti-IL4Rα (dupilumab) o anti-TSLP (tezepelumab).":"Tipo 2 non documentato: ripeti eosinofili e FeNO (idealmente fuori da steroide orale).",atop?"Sensibilizzazione allergica: valuta anti-IgE (omalizumab o biosimilare).":"","Verifica indicazioni e rimborso AIFA."])));
  }
  if(fev!=null&&fev<60)o.push(blk("warn",`FEV1 ${fev}%`,"Funzione ridotta: rischio più alto di riacutizzazioni. Rivaluta dopo trattamento ottimale."));
  o.push(`<div class="src">GINA 2026, adulti e adolescenti ≥12 anni (Box 4-4, 4-6, 4-7, 9-2). Dosi e prodotti disponibili in Italia: verifica la scheda tecnica.</div>`);
  return (H?sum(st===0?"info":sc===0&&ocs===0?"ok":ct,H):"")+o.join("");
}

/* ===== RUBRICA ===== */
const RK="emogas-rubrica-v1";let rub=store.get(RK,[]);
function renderRub(){
  const q=($("rq").value||"").toLowerCase();
  const list=rub.filter(r=>!q||(r.n+" "+r.w+" "+r.t+" "+r.o).toLowerCase().includes(q)).sort((a,b)=>(a.w+a.n).localeCompare(b.w+b.n,"it"));
  $("rList").innerHTML=list.length?list.map(r=>`<div class="ct"><div><b>${esc(r.n)}</b> <span class="mut">${esc(r.w)}</span>${r.o?`<div class="mut">${esc(r.o)}</div>`:""}</div><div class="cta"><a class="btn primary" href="tel:${esc(r.t.replace(/[^\d+]/g,""))}">☎ ${esc(r.t)}</a><button class="btn danger" data-del="${r.id}" aria-label="Elimina">✕</button></div></div>`).join(""):`<div class="mut" style="padding:10px 0">Nessun numero salvato. Aggiungi il primo qui sopra.</div>`;
}
function addRub(){
  const n=$("rn").value.trim(),w=$("rw").value.trim(),t=$("rt").value.trim(),o=$("ro").value.trim();
  if(!n||!t){$("rn").focus();return;}
  rub.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),n,w,t,o});store.set(RK,rub);
  ["rn","rw","rt","ro"].forEach(i=>$(i).value="");renderRub();
}
function exportRub(){const b=new Blob([JSON.stringify(rub,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="rubrica-pneumo.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function importRub(file){const fr=new FileReader();fr.onload=()=>{try{const d=JSON.parse(fr.result);if(!Array.isArray(d))throw 0;d.forEach(x=>{if(x&&x.n&&x.t&&!rub.some(r=>r.n===x.n&&r.t===x.t))rub.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),n:String(x.n),w:String(x.w||""),t:String(x.t),o:String(x.o||"")});});store.set(RK,rub);renderRub();}catch(e){alert("File non valido.");}};fr.readAsText(file);}

/* ===== MARKUP ===== */
function build(){
  $("terapia").innerHTML=`<div class="card reveal" style="margin-top:16px"><h2><span class="tag">Reparto</span> Cosa fare ora</h2><div class="sub">Si aggiorna con il referto inserito sopra. Scegli il contesto e, se vuoi, aggiungi SpO2 e FR.</div>
  <div class="row">${sel("tx-ctx","Contesto",[["gen","Generico"],["copd","BPCO riacutizzata"],["asma","Asma acuta"]])}${sel("tx-camp","Campione",[["a","Arterioso"],["v","Venoso"]])}</div>
  <div class="row">${field("tx-spo2","SpO2 (%)","92")}${field("tx-fr","FR (atti/min)","18")}</div>
  ${cb("tx-risk","Rischio di ipercapnia (obesità-ipoventilazione, neuromuscolare, parete toracica)")}${cb("tx-crit","Paziente critico / instabile")}
  <details><summary>Elettroliti, albumina, lattato (gap anionico e delta/delta)</summary><div class="row">${field("tx-na","Na⁺ (mEq/L)","140")}${field("tx-k","K⁺ (mEq/L)","4")}</div><div class="row">${field("tx-cl","Cl⁻ (mEq/L)","105")}${field("tx-alb","Albumina (g/dL)","4")}</div><div class="row">${field("tx-lac","Lattato (mmol/L)","1.5")}</div></details>
  <div id="txOut" style="margin-top:12px"></div>${DEV}${DISC}</div>`;
  const opt=a=>a.map(([v,l])=>`<option value="${v}">${l}</option>`).join("");
  $("polmonite").innerHTML=Polmonite.html();
  $("ambulatorio").innerHTML=`<div id="cardCopd" class="card reveal" style="margin-top:16px"><h2><span class="tag">Ambulatorio</span> BPCO · GOLD 2027</h2><div class="sub">Diagnosi, gruppo ABE e terapia iniziale o di follow-up.</div>
   <div class="row">${field("cp-r","FEV1/FVC post-BD","0.62","0.01")}${field("cp-f","FEV1 post-BD (% teorico)","55")}</div>
   <div class="qgrp"><div class="qh">Questionari · inserisci solo il punteggio</div><div class="row"><div><label for="cp-mm">mMRC (grado 0–4)</label><select id="cp-mm">${opt([["","—"],[0,"0"],[1,"1"],[2,"2"],[3,"3"],[4,"4"]])}</select></div>${field("cp-cat","CAAT/CAT (0–40)","12")}</div><div class="row">${field("cp-sgrq","SGRQ totale (0–100) · opzionale","")}<div></div></div><div class="src">Usa le versioni ufficiali italiane (CAAT/CAT: <a href="https://www.catestonline.org" target="_blank" rel="noopener">catestonline.org</a>; SGRQ: St George’s, Università di Londra). L’app non riproduce le domande, protette da copyright: calcola solo il significato del punteggio.</div></div>
   <div class="row">${field("cp-exm","Riacutiz. moderate (12 mesi)","0")}${field("cp-exs","Riacutiz. con ricovero","0")}</div>
   <div class="row">${field("cp-eos","Eosinofili (/µL)","200")}${field("cp-pao2","PaO2 a riposo stabile (mmHg)","60")}</div>
   ${sel("cp-th","Terapia di mantenimento attuale",[["none","Nessuna (naïve)"],["laba","LABA"],["lama","LAMA"],["labalama","LABA+LAMA"],["labaics","LABA+ICS"],["triple","LABA+LAMA+ICS"]])}
   ${cb("cp-asma","Storia di asma")}${cb("cp-bc","Bronchite cronica")}${cb("cp-pna","Polmoniti ricorrenti")}${cb("cp-exf","Ex fumatore")}${cb("cp-cor","Ipertensione polmonare, scompenso o eritrocitosi")}
   <div id="cpOut" style="margin-top:12px"></div><div class="src">GOLD Report 2027 (Fig. 2.16, 3.7–3.12, 3.22, 4.2–4.11). Il Gruppo A parte ora da un LAMA (novità 2027).</div></div>
  <div id="cardAsma" class="card reveal" style="margin-top:16px"><h2><span class="tag">Ambulatorio</span> Asma · GINA 2026</h2><div class="sub">Adulti e adolescenti ≥12 anni: diagnosi, controllo e step.</div>
   <div class="row">${sel("as-dx","Diagnosi",[["no","Non ancora confermata"],["si","Confermata"]])}${sel("as-st","Step attuale",[[0,"Nessun trattamento"],[1,"Step 1"],[2,"Step 2"],[3,"Step 3"],[4,"Step 4"],[5,"Step 5"]])}</div>
   <div class="row">${sel("as-tk","Track",[["1","Track 1 · ICS-formoterolo"],["2","Track 2 · SABA/ICS-SABA"]])}${sel("as-fq","Se non in terapia: sintomi",[["a","≤2 giorni/sett"],["b","&lt;3–5 giorni/sett, FEV1 normale o poco ridotto"],["c","≥4 giorni/sett, o risvegli ≥1/sett, o FEV1 bassa"],["d","Quotidiani o risvegli ≥1/sett con FEV1 bassa"]])}</div>
   <div class="qgrp"><div class="qh">Questionari · inserisci solo il punteggio</div><div class="row">${field("as-act","ACT (5–25)","")}${field("as-acq","ACQ (media 0–6)","","0.01")}</div><div class="src">ACT: <a href="https://www.asthmacontroltest.com" target="_blank" rel="noopener">asthmacontroltest.com</a>. ACQ: richiede il permesso dell’autrice (E. Juniper). L’app non riproduce le domande, protette da copyright. Il livello di controllo è il <b>più sfavorevole</b> tra gli strumenti compilati.</div></div>
   <label>GINA: 4 domande sul controllo (ultime 4 settimane)</label>${cb("as-c1","Sintomi diurni &gt;2 volte/settimana")}${cb("as-c2","Risvegli notturni")}${cb("as-c3","Sollievo &gt;2 volte/settimana")}${cb("as-c4","Limitazione delle attività")}
   <div class="row">${field("as-ocs","Cicli OCS (12 mesi)","0")}${field("as-fev","FEV1 (% teorico)","80")}</div>
   <div class="row">${field("as-eos","Eosinofili (/µL)","250")}${field("as-feno","FeNO (ppb)","30")}</div>
   ${cb("as-atop","Allergia sensibilizzante")}${cb("as-fum","Fumatore o ex fumatore")}
   <details class="fold" style="margin-top:10px"><summary>Fattori di rischio di riacutizzazione (GINA)</summary><div class="dcd">${cb("as-r1","≥1 riacutizzazione grave nell’ultimo anno")}${cb("as-r2","Mai intubato o in terapia intensiva per asma")}${cb("as-r3","Uso eccessivo di SABA (≥3 confezioni all’anno)")}${cb("as-r4","ICS non prescritto, scarsa aderenza o tecnica inalatoria scorretta")}${cb("as-r5","Obesità, rinosinusite cronica, reflusso, allergia alimentare confermata o gravidanza")}${cb("as-r6","Eosinofili elevati o FeNO alto")}${cb("as-r7","Problemi psicologici o socioeconomici importanti")}</div></details>
   <div id="asOut" style="margin-top:12px"></div></div>
  <div id="cardOsas" class="card reveal" style="margin-top:16px"></div>${DISC}`;
  $("rubrica").innerHTML=`<div class="card reveal" style="margin-top:16px"><h2><span class="tag">Rubrica</span> Numeri utili del reparto</h2><div class="sub">Salvata solo su questo dispositivo. Tocca il numero per chiamare. Non inserire dati dei pazienti.</div>
   <div class="row"><div><label for="rn">Nome / servizio</label><input id="rn" type="text" placeholder="es. Guardia rianimazione"></div><div><label for="rw">Reparto</label><input id="rw" type="text" placeholder="es. Terapia intensiva"></div></div>
   <div class="row"><div><label for="rt">Telefono / interno</label><input id="rt" type="text" inputmode="tel" placeholder="es. 3456"></div><div><label for="ro">Note</label><input id="ro" type="text" placeholder="es. h24, solo urgenze"></div></div>
   <div class="btnrow"><button class="btn primary" id="rAdd">＋ Salva numero</button><button class="btn" id="rExp">⤓ Esporta</button><label class="btn" style="margin:0;cursor:pointer">⤒ Importa<input type="file" id="rImp" accept="application/json" hidden></label></div>
   <label for="rq">Cerca</label><input id="rq" type="search" placeholder="Nome, reparto o numero"><div id="rList"></div></div>`;
}

/* ===== VISTE: aree in alto, una scheda alla volta ===== */
const VIEWS={emogas:{a:"rep",l:"Emogas",s:["ossigeno","terapia","acido-base"]},polmonite:{a:"rep",l:"Polmonite",s:["polmonite"]},casi:{a:"rep",l:"Casi",s:["archivio"]},calcoli:{a:"str",l:"Calcolatori",s:["calcoli"]},note:{a:"str",l:"Note",s:["note"]},media:{a:"str",l:"Foto e video",s:["media"]},dnc:{a:"str",l:"Do Not Crush",s:["dnc"]},copd:{a:"amb",l:"BPCO",s:["ambulatorio"],c:"cardCopd"},asma:{a:"amb",l:"Asma",s:["ambulatorio"],c:"cardAsma"},osas:{a:"amb",l:"OSAS",s:["ambulatorio"],c:"cardOsas"},rubrica:{a:"rub",l:"Rubrica",s:["rubrica"]}};
const AREAS={rep:{l:"Reparto",v:["emogas","polmonite","casi"]},amb:{l:"Ambulatorio",v:["copd","asma","osas"]},str:{l:"Strumenti",v:["calcoli","dnc","note","media"]},rub:{l:"Rubrica",v:["rubrica"]}};
const ALL=["ossigeno","terapia","acido-base","polmonite","calcoli","note","media","dnc","archivio","ambulatorio","rubrica"];
const HASH={"#ossigeno":"emogas","#terapia":"emogas","#acido-base":"emogas","#polmonite":"polmonite","#archivio":"casi","#ambulatorio":"copd","#rubrica":"rubrica","#calcoli":"calcoli","#note":"note","#media":"media","#dnc":"dnc"};
function setView(v){
  const V=VIEWS[v]||VIEWS.emogas,A=AREAS[V.a];
  ALL.forEach(id=>{const e=$(id);if(e)e.hidden=!V.s.includes(id);});
  if(V.c){["cardCopd","cardAsma","cardOsas"].forEach(function(id){const e=$(id);if(e)e.hidden=V.c!==id;});}
  document.querySelectorAll("#chipsRow .chip").forEach(c=>{c.hidden=V.a!=="rep";});
  document.querySelectorAll("#areaSeg .segbtn").forEach(b=>b.classList.toggle("on",b.dataset.go===V.a));
  const nav=$("nav");nav.hidden=A.v.length<2;
  nav.innerHTML=A.v.length<2?"":A.v.map(x=>`<a href="#" data-view="${x}" class="${x===v?"on":""}">${VIEWS[x].l}</a>`).join("");
  const last=store.get("pneumo-last",{});last[V.a]=v;store.set("pneumo-last",last);store.set("pneumo-view",v);
}
function init(){
  build();
  Osas.mount($("cardOsas"));Calc.mount($("calcoli"));Libreria.mountNotes($("note"));Libreria.mountMedia($("media"));Dnc.mount($("dnc"));
  const seg=document.createElement("div");seg.className="seg";seg.id="areaSeg";seg.setAttribute("role","group");seg.setAttribute("aria-label","Area");seg.style.cssText="margin:0;width:100%;max-width:560px";
  seg.innerHTML=Object.keys(AREAS).map(k=>`<button type="button" class="segbtn" data-go="${k}">${AREAS[k].l}</button>`).join("");
  const row=$("chipsRow");row.insertBefore(seg,row.firstChild);
  seg.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b){const l=store.get("pneumo-last",{});setView(l[b.dataset.go]||AREAS[b.dataset.go].v[0]);window.scrollTo(0,0);}});
  $("nav").addEventListener("click",e=>{const a=e.target.closest("[data-view]");if(a){e.preventDefault();setView(a.dataset.view);window.scrollTo(0,0);}});
  const upd=()=>{$("cpOut").innerHTML=copd();$("asOut").innerHTML=asthma();Osas.render();};
  const on=e=>{if(e.target.closest("#terapia"))renderTherapy();if(e.target.closest("#ambulatorio"))upd();if(e.target.closest("#polmonite"))Polmonite.render();if(e.target.id==="rq")renderRub();};
  document.addEventListener("input",on);document.addEventListener("change",on);
  $("rAdd").addEventListener("click",addRub);$("rExp").addEventListener("click",exportRub);
  $("rImp").addEventListener("change",e=>{if(e.target.files[0])importRub(e.target.files[0]);e.target.value="";});
  $("rList").addEventListener("click",e=>{const d=e.target.closest("[data-del]");if(d&&confirm("Eliminare questo numero?")){rub=rub.filter(r=>r.id!==d.dataset.del);store.set(RK,rub);renderRub();}});
  /* età: PaO2 attesa = 109 − 0,43 × età (± 4) e SpO2 attesa */
  const sat=p=>100/(1+23400/(p*p*p+150*p)),fm=x=>(Math.round(x*10)/10).toString().replace(".",",");
  $("in-fio2").insertAdjacentHTML("afterend",'<label for="in-age">Età (anni) · opzionale</label><input id="in-age" type="number" inputmode="decimal" step="1" min="1" max="110" placeholder="es. 60">');
  $("oxBox").closest(".card").insertAdjacentHTML("afterend",'<div class="card reveal in" id="ageCard"><h2><span class="tag">Età</span> PaO2 attesa per età</h2><div class="formula">PaO2 attesa = 109 − 0,43 × età (± 4)</div><div class="result" id="ageBox"><div class="big" id="ageVal">—</div><div class="unit" id="ageUnit">mmHg</div><div class="status" id="ageStatus" aria-live="polite">Inserisci l’età</div><div class="pf" id="agePf"></div><div class="pf" id="ageAa"></div></div></div>');
  const ageSaved=store.get("pneumo-age",null);if(ageSaved)$("in-age").value=ageSaved;
  function renderAge(){const a=num("in-age"),pa=state.inputs.pao2,pf=$("agePf"),aa=$("ageAa");
    if(a==null||a<=0){$("ageVal").textContent="—";$("ageUnit").textContent="mmHg";$("ageStatus").textContent="Inserisci l’età";pf.style.display="none";aa.style.display="none";return;}
    const p=109-0.43*a;$("ageVal").textContent=fm(p);$("ageUnit").textContent="mmHg (± 4)";
    $("ageStatus").textContent="Intervallo atteso "+fm(p-4)+"–"+fm(p+4)+" mmHg · SpO2 attesa ≈ "+fm(sat(p))+"%";
    if(pa!=null){const d=pa-p,ok=Math.abs(d)<=4;pf.style.display="flex";pf.innerHTML="PaO2 misurata <b>"+fm(pa)+"</b> mmHg <span class='badge t-"+(ok?"ok":d<0?"warn":"info")+"'>"+(ok?"nell’atteso":d<0?"sotto l’atteso di "+fm(-d):"sopra l’atteso di "+fm(d))+"</span>";}else pf.style.display="none";
    aa.style.display="flex";aa.innerHTML="Gradiente A-a atteso (aria ambiente) = <b>"+fm(a/4+4)+"</b> mmHg";}
  $("in-age").addEventListener("input",()=>{const v=num("in-age");store.set("pneumo-age",v==null?null:v);renderAge();});
  const base=renderClinical;renderClinical=function(){base.apply(this,arguments);try{renderTherapy();}catch(e){}try{renderAge();}catch(e){}};
  let v=store.get("pneumo-view","emogas");if(HASH[location.hash])v=HASH[location.hash];if(!VIEWS[v])v="emogas";
  setView(v);renderTherapy();renderAge();Polmonite.render();upd();renderRub();
  document.querySelectorAll("#terapia .reveal,#ambulatorio .reveal,#rubrica .reveal,#polmonite .reveal,details .reveal").forEach(el=>el.classList.add("in"));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
// --- SISTEMA DI AGGIORNAMENTO AUTOMATICO (definitivo) ---
const GITHUB_USERNAME = 'davide990599';
const GITHUB_REPO = 'Pneumo-apk';      // repo PUBBLICO con le release
const APP_VERSION = 'v1.8';            // versione di QUESTA app

async function checkForUpdates() {
  try {
    const r = await fetch('https://api.github.com/repos/' + GITHUB_USERNAME + '/' + GITHUB_REPO + '/releases/latest');
    if (!r.ok) return;                          // nessuna release: silenzio
    const data = await r.json();
    if (!data.tag_name) return;
    if (data.tag_name === APP_VERSION) return;  // già aggiornata: silenzio
    const apk = (data.assets || []).find(a => a.name.toLowerCase().endsWith('.apk'));
    if (!apk) return;                           // release senza APK: silenzio
    const modal = document.getElementById('update-modal');
    const link = document.getElementById('download-link');
    if (!modal || !link) return;
    const p = modal.querySelector('p');
    if (p) p.textContent = 'È disponibile la versione ' + data.tag_name + ' di Pneumo. Vuoi scaricarla e installarla?';
    link.href = apk.browser_download_url;
    link.target = '_blank';                     // download nel browser esterno
    modal.style.display = 'flex';               // unico avviso: popup aggiornamento
  } catch (e) { /* silenzio */ }
}
window.addEventListener('load', checkForUpdates);
// -------------------------------------------------------