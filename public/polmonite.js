"use strict";
/* Pneumo · Polmonite: antibiotici per CAP, HAP, VAP, empirica e mirata.
   Fonti: ATS/IDSA 2019 CAP + aggiornamento ATS 2025; IDSA/ATS 2016 HAP/VAP (ERS/ESICM/ESCMID/ALAT 2017: 7 giorni);
   IDSA 2024 (Gram-negativi resistenti); SCCM 2024 (corticosteroidi). Dosi adulti con funzione renale normale. */
(function(){
const $=id=>document.getElementById(id);
const chk=id=>!!($(id)&&$(id).checked);
const ul=a=>"<ul>"+a.filter(Boolean).map(x=>`<li>${x}</li>`).join("")+"</ul>";
const blk=(t,h,b)=>`<div class="rx t-${t}"><b>${h}</b>${b?`<div>${b}</div>`:""}</div>`;
const sum=(t,h)=>`<div class="sum t-${t}">${h}</div>`;
const cb=(id,l)=>`<label class="cbx"><input type="checkbox" id="${id}"> ${l}</label>`;
const sel=(id,l,o)=>`<div><label for="${id}">${l}</label><select id="${id}">${o}</select></div>`;
const op=a=>a.map(([v,t])=>`<option value="${v}">${t}</option>`).join("");

/* dosi di riferimento */
const D={
 amox:"amoxicillina 1 g ×3/die",doxy:"doxiciclina 100 mg ×2/die",
 azi:"azitromicina 500 mg il giorno 1, poi 250 mg/die",azi5:"azitromicina 500 mg/die",clari:"claritromicina 500 mg ×2/die",
 amc:"amoxicillina-clavulanato (500/125 ×3, 875/125 ×2 o 2000/125 ×2/die)",cefpo:"cefpodoxima 200 mg ×2/die",cefur:"cefuroxima 500 mg ×2/die",
 fq:"levofloxacina 750 mg/die o moxifloxacina 400 mg/die",
 bl:"ampicillina-sulbactam 1,5–3 g ogni 6 h, o ceftriaxone 1–2 g/die, o cefotaxime 1–2 g ogni 8 h, o ceftarolina 600 mg ogni 12 h",
 vanco:"vancomicina 15 mg/kg ogni 12 h (aggiusta su livelli/AUC)",vancoH:"vancomicina 15 mg/kg ogni 8–12 h (carico 25–30 mg/kg nel grave; livelli/AUC)",lin:"linezolid 600 mg ogni 12 h",
 psa:"piperacillina-tazobactam 4,5 g ogni 6 h, o cefepime 2 g ogni 8 h, o ceftazidima 2 g ogni 8 h, o aztreonam 2 g ogni 8 h, o meropenem 1 g ogni 8 h, o imipenem 500 mg ogni 6 h",
 gn:"piperacillina-tazobactam 4,5 g ogni 6 h, o cefepime 2 g ogni 8 h, o levofloxacina 750 mg/die, o imipenem 500 mg ogni 6 h, o meropenem 1 g ogni 8 h",
 gn2:"ciprofloxacina 400 mg ogni 8 h o levofloxacina 750 mg/die; oppure aminoglicoside (amikacina 15–20 mg/kg/die; gentamicina o tobramicina 5–7 mg/kg/die)"
};
const PATH={
 cap:["<b>S. pneumoniae</b> (il più frequente)","H. influenzae, M. catarrhalis","Atipici: M. pneumoniae, C. pneumoniae, <b>Legionella</b>","Virus: influenza, SARS-CoV-2, RSV (anche co-infezioni)","S. aureus (soprattutto dopo influenza)","Enterobacterales e P. aeruginosa: BPCO grave, bronchiectasie, ricovero recente con antibiotici EV"],
 hap:["Bacilli Gram negativi: <b>P. aeruginosa</b>, Klebsiella, E. coli, Enterobacter, Acinetobacter","<b>S. aureus</b> (MSSA e MRSA)","Streptococchi; anaerobi poco frequenti"],
 vap:["<b>P. aeruginosa</b>, Enterobacterales (anche ESBL/KPC), Acinetobacter baumannii","<b>S. aureus</b> (MSSA e MRSA)","Il profilo MDR varia molto tra le terapie intensive: segui l’antibiogramma locale"]
};
/* terapia mirata */
const AG={
 uat_pn:["Pneumococco · antigene urinario positivo",["Restringi: amoxicillina 1 g ×3/die (os) se non grave; ampicillina o penicillina G EV nel ricoverato (dose da MIC e protocollo).","Sospendi macrolide o doxiciclina se Legionella non è sospetta (antigene Legionella negativo).","L’antigene può restare positivo per settimane dopo un episodio recente: contestualizza."]],
 pneumo:["S. pneumoniae · coltura o emocolture",["Scegli sulla MIC alla penicillina: sensibile → penicillina/ampicillina EV poi amoxicillina; ridotta sensibilità → ceftriaxone ad alte dosi o fluorochinolone secondo antibiogramma.","Emocolture positive con sintomi neurologici: escludi meningite."]],
 uat_leg:["Legionella · antigene urinario positivo",null],
 leg:["Legionella · PCR o coltura",null],
 flu:["Influenza · NAAT positivo",["Antivirale (oseltamivir) il prima possibile nei ricoverati e nei gravi; ATS 2019 lo consiglia anche in ambulatoriale se positivo.","Antibiotici: continua se comorbilità, ricovero o infiltrati; ATS 2025 suggerisce di non darli in paziente sano con test virale positivo senza comorbilità.","Considera S. aureus (anche MRSA) se polmonite grave dopo influenza."]],
 myco:["Mycoplasma / Chlamydophila · PCR positiva",["Macrolide (azitromicina o claritromicina) oppure doxiciclina 100 mg ×2/die; alternativa fluorochinolone respiratorio.","I β-lattamici non agiscono sugli atipici: sospendili se la diagnosi è certa."]],
 hflu:["H. influenzae · coltura",["β-lattamasi negativo: amoxicillina. Positivo: amoxicillina-clavulanato, ceftriaxone o altra cefalosporina di 3ª generazione (o fluorochinolone)."]],
 mssa:["S. aureus meticillino-sensibile (MSSA)",["Oxacillina/nafcillina o cefazolina sono preferite per MSSA documentato (IDSA/ATS 2016); non servono nell’empirica HAP.","Se in terapia con vancomicina/linezolid empirica: restringi appena noto l’MSSA."]],
 mrsa:["S. aureus meticillino-resistente (MRSA)",[`${D.vancoH}, oppure ${D.lin} (IDSA/ATS 2016).`,"Polmonite grave o necrotizzante: discuti con l’infettivologo. Durata 7 giorni se non complicata."]],
 pa:["P. aeruginosa sensibile",["Scegli sull’antibiogramma (IDSA/ATS 2016). Con sensibilità nota, in paziente non in shock settico né ad alto rischio, basta un solo antipseudomonale. Mai aminoglicoside in monoterapia.",`Opzioni: ${D.psa}; ciprofloxacina o levofloxacina.`]],
 esbl:["Enterobacterales ESBL",["Carbapenemico: meropenem o imipenem (ertapenem se non critico). Evita piperacillina-tazobactam (non suggerita per ESBL fuori dalle vie urinarie) e le cefamicine (IDSA 2024).","Ceftolozane-tazobactam è probabilmente attivo ma va riservato a P. aeruginosa DTR o infezioni polimicrobiche."]],
 cre:["Enterobacterales resistenti ai carbapenemi (CRE)",["Dipende dalla carbapenemasi. <b>KPC</b>: ceftazidime-avibactam, meropenem-vaborbactam o imipenem-relebactam. <b>MBL</b>: ceftazidime-avibactam + aztreonam (oppure cefiderocol). <b>OXA-48</b>: ceftazidime-avibactam.","Consulto infettivologico; verifica disponibilità in prontuario (IDSA 2024)."]],
 dtrpa:["P. aeruginosa con resistenza difficile da trattare (DTR)",["Ceftolozane-tazobactam, ceftazidime-avibactam o imipenem-relebactam; cefiderocol come alternativa. Scegli su sensibilità e meccanismo di resistenza.","Consulto infettivologico (IDSA 2024)."]],
 crab:["Acinetobacter baumannii resistente ai carbapenemi (CRAB)",["Preferita: sulbactam-durlobactam + meropenem o imipenem.","Se non disponibile: ampicillina-sulbactam ad alte dosi + almeno un altro agente attivo. Consulto infettivologico (IDSA 2024)."]],
 sten:["Stenotrophomonas maltophilia",["Cefiderocol; oppure ceftazidime-avibactam + aztreonam. Altre opzioni: TMP-SMX, minociclina, levofloxacina (con un secondo agente).","Distingui colonizzazione da infezione prima di trattare (IDSA 2024)."]]
};
const LEGT=["Levofloxacina 750 mg/die (EV/os) <b>oppure</b> azitromicina 500 mg/die.","Durata 7–10 giorni; 14–21 se grave o immunodepresso. Niente β-lattamici (inefficaci); nessun beneficio dimostrato dalla combinazione di routine.","L’antigene urinario rileva solo L. pneumophila sierogruppo 1: se il sospetto resta alto fai PCR o coltura sulle basse vie."];
AG.uat_leg[1]=LEGT;AG.leg[1]=LEGT;

function html(){
  return `<div class="card reveal" style="margin-top:16px"><h2><span class="tag">Reparto</span> Polmonite · antibiotici</h2><div class="sub">CAP, HAP e VAP: terapia empirica e mirata. Seleziona il quadro e i fattori di rischio.</div>
  <div class="row">${sel("pn-tp","Tipo",op([["cap","CAP · acquisita in comunità"],["hap","HAP · intraospedaliera (non ventilata)"],["vap","VAP · associata a ventilatore"]]))}
  <div id="pn-sevw">${sel("pn-sev","Gravità / setting",op([["amb","Ambulatoriale"],["ward","Ricoverato non grave"],["icu","Grave (terapia intensiva)"]]))}</div></div>
  <div id="pn-gCap"><details><summary>CAP grave: criteri (1 maggiore o ≥3 minori)</summary><div class="src" style="margin:0">Maggiori: ventilazione meccanica; shock con vasopressori. Minori: FR ≥30; PaO2/FiO2 ≤250; infiltrati multilobari; confusione; BUN ≥20 mg/dL; leucociti &lt;4000; piastrine &lt;100000; temperatura &lt;36 °C; ipotensione che richiede fluidi (ATS/IDSA 2019).</div></details>
   ${cb("pn-cm","Comorbilità: cardiopatia, pneumopatia, epatopatia o nefropatia croniche, diabete, neoplasia, asplenia, alcolismo")}${cb("pn-mrsa","Isolamento respiratorio precedente di MRSA")}${cb("pn-psa","Isolamento respiratorio precedente di P. aeruginosa")}${cb("pn-iv","Ricovero con antibiotici EV negli ultimi 90 giorni")}${cb("pn-asp","Sospetta aspirazione")}${cb("pn-flu","Influenza positiva o sospetta")}</div>
  <div id="pn-gHap" hidden>${cb("pn-iv2","Antibiotici EV negli ultimi 90 giorni")}${cb("pn-um","Reparto con MRSA ≥20% degli S. aureus, o prevalenza sconosciuta")}${cb("pn-mort","Alto rischio di mortalità (shock settico o ventilazione per HAP)")}${cb("pn-str","Bronchiectasie o fibrosi cistica")}</div>
  <div id="pn-gVap" hidden>${cb("pn-iv3","Antibiotici EV negli ultimi 90 giorni")}${cb("pn-shock","Shock settico al momento della VAP")}${cb("pn-ards","ARDS prima della VAP")}${cb("pn-d5","≥5 giorni di ricovero prima della VAP")}${cb("pn-rrt","Terapia sostitutiva renale prima della VAP")}${cb("pn-um2","Terapia intensiva con MRSA ≥10–20% degli S. aureus, o prevalenza sconosciuta")}${cb("pn-gn","Più del 10% dei Gram negativi del reparto resistenti all’agente scelto, o antibiogramma non disponibile")}</div>
  ${cb("pn-mdr","Precedente isolamento di Gram negativi resistenti (ESBL, CRE, DTR, CRAB)")}${cb("pn-all","Allergia grave ai β-lattamici")}
  ${sel("pn-ag","Agente o test positivo (terapia mirata)",`<option value="">Nessuno · terapia empirica</option><optgroup label="Test rapidi">${op([["uat_pn","Antigene urinario pneumococco +"],["uat_leg","Antigene urinario Legionella +"],["flu","Influenza (NAAT) +"],["myco","PCR Mycoplasma/Chlamydophila +"],["leg","Legionella PCR/coltura +"]])}</optgroup><optgroup label="Colture (sangue, escreato, aspirato, BAL)">${op([["pneumo","S. pneumoniae"],["hflu","H. influenzae"],["mssa","S. aureus MSSA"],["mrsa","S. aureus MRSA"],["pa","P. aeruginosa sensibile"],["esbl","Enterobacterales ESBL"],["cre","Enterobacterales CRE"],["dtrpa","P. aeruginosa DTR"],["crab","Acinetobacter CRAB"],["sten","S. maltophilia"]])}</optgroup>`)}
  <div id="pnOut" style="margin-top:12px"></div>
  <div class="disc">Dosi per adulti con funzione renale normale: adegua a peso, funzione renale ed epatica e interazioni, e segui sempre antibiogramma e protocolli locali. Fonti: ATS/IDSA 2019 e aggiornamento ATS 2025 (CAP); IDSA/ATS 2016 e ERS/ESICM/ESCMID/ALAT 2017 (HAP/VAP); IDSA 2024 (Gram-negativi resistenti); SCCM 2024 (corticosteroidi). Strumento di studio, non sostituisce il giudizio clinico.</div></div>`;
}

function cap(o){
  const sev=$("pn-sev").value,cm=chk("pn-cm"),mrsa=chk("pn-mrsa"),psa=chk("pn-psa"),iv=chk("pn-iv"),asp=chk("pn-asp"),flu=chk("pn-flu"),all=chk("pn-all");
  let H,R=[];
  if(sev==="amb"){
    if(!cm&&!mrsa&&!psa){
      H="CAP ambulatoriale senza comorbilità → amoxicillina 1 g ×3/die";
      R=all?[`<b>${D.doxy}</b> (raccomandazione condizionale)`,`Macrolide (${D.azi}; ${D.clari}) <b>solo se la resistenza locale dello pneumococco ai macrolidi è &lt;25%</b>`]:[`<b>${D.amox}</b> (raccomandazione forte)`,`oppure ${D.doxy} (condizionale)`,`oppure macrolide (${D.azi}; ${D.clari}) <b>solo se la resistenza locale dello pneumococco ai macrolidi è &lt;25%</b>`];
    }else{
      H="CAP ambulatoriale con comorbilità → "+(all?"fluorochinolone respiratorio":"β-lattamico + macrolide/doxiciclina");
      R=all?[`Fluorochinolone respiratorio in monoterapia: ${D.fq}.`]:[`<b>β-lattamico + macrolide o doxiciclina</b>: ${D.amc}, o ${D.cefpo}, o ${D.cefur}; più ${D.azi}, o ${D.clari}, o ${D.doxy}.`,`oppure <b>monoterapia con fluorochinolone respiratorio</b>: ${D.fq}.`];
    }
    if(mrsa||psa)o.push(blk("warn","Isolamento pregresso di MRSA o P. aeruginosa","Raccogli colture e PCR nasale MRSA e valuta il ricovero. Copri MRSA o Pseudomonas solo se il rischio è validato localmente; restringi se le colture sono negative."));
  }else if(sev==="ward"){
    H="CAP ricoverato non grave → "+(all?"fluorochinolone respiratorio":"ceftriaxone + azitromicina (o fluorochinolone)");
    R=all?[`Monoterapia con fluorochinolone respiratorio: ${D.fq}.`]:[`<b>β-lattamico + macrolide</b>: ${D.bl}; più ${D.azi5} o ${D.clari}.`,`oppure <b>monoterapia con fluorochinolone respiratorio</b>: ${D.fq}.`,`alternativa: β-lattamico + ${D.doxy} (condizionale).`];
  }else{
    H="CAP grave → "+(all?"discuti con infettivologo":"β-lattamico + azitromicina");
    R=all?["Allergia grave ai β-lattamici in CAP grave: discuti con l’infettivologo (spesso fluorochinolone respiratorio + aztreonam)."]:[`<b>β-lattamico + macrolide</b> (preferito): ${D.bl}; più ${D.azi5} o ${D.clari}.`,`oppure <b>β-lattamico + fluorochinolone respiratorio</b>: ${D.fq}.`,"Il fluorochinolone da solo non è raccomandato nel grave."];
  }
  o.push(blk("info","Terapia empirica (ATS/IDSA 2019)",ul(R)));
  if(sev!=="amb"){
    const add=[];
    if(mrsa)add.push(`<b>MRSA</b> (isolamento precedente): aggiungi ${D.vanco}, oppure ${D.lin}.`);
    if(psa)add.push(`<b>P. aeruginosa</b> (isolamento precedente): sostituisci il β-lattamico con un antipseudomonale: ${D.psa}.`);
    if(iv&&!mrsa&&!psa)add.push(sev==="icu"?"Ricovero con antibiotici EV negli ultimi 90 giorni e CAP grave: valuta copertura MRSA e Pseudomonas se i fattori di rischio sono validati localmente, poi restringi appena le colture sono negative.":"Ricovero con antibiotici EV negli ultimi 90 giorni: <b>non</b> coprire MRSA/Pseudomonas di routine; raccogli colture ed esegui PCR nasale MRSA, e copri solo se i fattori di rischio locali lo giustificano.");
    if(add.length)o.push(blk("warn","Copertura aggiuntiva",ul(add)));
  }
  if(asp)o.push(blk("info","Sospetta aspirazione","Niente copertura anaerobica di routine. Solo se ascesso, empiema o escreato maleodorante: ampicillina-sulbactam o amoxicillina-clavulanato (o moxifloxacina)."));
  if(flu)o.push(blk("info","Influenza","Test NAAT; se positivo antivirale (oseltamivir) e, con comorbilità, ricovero o infiltrati, mantieni la terapia antibiotica. ATS 2025: in paziente sano senza comorbilità e con test virale positivo si può non darli."));
  /* durata, esami, steroidi */
  o.push(blk("ok","Durata",sev==="icu"?"CAP grave: almeno <b>5 giorni</b> e fino alla stabilità clinica (ATS 2025).":"CAP non grave: stop appena stabile clinicamente, anche meno di 5 giorni (minimo 3) (ATS 2025). Stabilità: apiressia da 48 h e non più di un segno di instabilità."));
  o.push(blk("mut","Esami da richiedere",sev==="amb"?ul(["Nessuna coltura né antigene urinario di routine.","Influenza NAAT se il virus circola."]):sev==="ward"?ul(["Emocolture ed escreato non di routine, ma <b>sì</b> se già trattato o con isolamento pregresso di MRSA/Pseudomonas, o antibiotici EV negli ultimi 90 giorni.","Antigeni urinari (pneumococco, Legionella): non di routine; sì con fattori epidemiologici (focolaio, viaggi).","Influenza NAAT se il virus circola. PCT non per decidere se iniziare."]):ul(["<b>Emocolture</b> ed <b>escreato/aspirato</b> (campione delle basse vie subito dopo l’intubazione).","<b>Antigene urinario Legionella</b> e pneumococco; PCR o coltura Legionella sulle basse vie.","Influenza NAAT; test molecolari per altri virus (ATS 2021: nel grave o immunodepresso).","PCR nasale MRSA se serve restringere la terapia."])));
  if(sev==="icu")o.push(blk("warn","Corticosteroidi nella CAP grave","ATS 2025: possono essere usati nella CAP grave (non nelle forme non gravi); SCCM 2024: raccomandazione forte. Schema CAPE COD: idrocortisone 200 mg/die EV per 4 o 7 giorni, poi riduzione (totale 8 o 14 giorni). Evidenza dibattuta (REMAP-CAP negativo): valuta con il team; la PCR &gt;200 mg/L può identificare chi beneficia di più."));
  o.push(`<details><summary>Agenti più frequenti nella CAP</summary>${ul(PATH.cap)}<div class="src">Frequenze variabili per area e stagione; segui l’epidemiologia locale.</div></details>`);
  return H;
}

function hv(o,vap){
  const all=chk("pn-all"),mdr=chk("pn-mdr");
  const iv=chk(vap?"pn-iv3":"pn-iv2"),um=chk(vap?"pn-um2":"pn-um");
  let mrsa,dbl,H;
  if(vap){const r=iv||chk("pn-shock")||chk("pn-ards")||chk("pn-d5")||chk("pn-rrt");mrsa=r||um;dbl=r||chk("pn-gn");}
  else{mrsa=iv||um||chk("pn-mort");dbl=iv||chk("pn-mort")||chk("pn-str");}
  const bb=all?"aztreonam 2 g ogni 8 h (con copertura Gram-positivi se serve) oppure levofloxacina 750 mg/die":D.gn;
  H=(vap?"VAP":"HAP")+" → "+(dbl?"2 antipseudomonali":"1 antipseudomonale/MSSA")+(mrsa?" + copertura MRSA":"");
  const R=[`<b>Gram negativi e MSSA</b>: ${bb}.`];
  if(dbl)R.push(`<b>Secondo antipseudomonale di classe diversa</b>: ${D.gn2}.${vap?" In VAP evita gli aminoglicosidi se esistono alternative con adeguata attività Gram-negativa.":""}`);
  if(mrsa)R.push(`<b>MRSA</b>: ${D.vancoH}, oppure ${D.lin}.`);
  o.push(blk("info",`Terapia empirica (IDSA/ATS 2016)`,ul(R)));
  o.push(blk("mut","Quando coprire cosa",ul(vap?["MRSA: se fattore di rischio di resistenza (antibiotici EV 90 gg, shock settico, ARDS, ≥5 giorni di ricovero, terapia sostitutiva renale) o reparto con MRSA ≥10–20% (o sconosciuto).","Due antipseudomonali: se fattore di rischio di resistenza o reparto con &gt;10% di Gram negativi resistenti all’agente, o senza antibiogramma.","Evita anche la colistina se esistono alternative."]:["MRSA: antibiotici EV nei 90 giorni, reparto con MRSA ≥20% (o sconosciuto) o alto rischio di mortalità. Altrimenti basta copertura MSSA.","Due antipseudomonali: antibiotici EV nei 90 giorni, alto rischio di mortalità o malattia strutturale (bronchiectasie, FC)."])));
  if(mdr)o.push(blk("warn","Gram negativi resistenti già isolati","Scegli in base agli antibiogrammi precedenti: ESBL → carbapenemico; CRE, DTR o CRAB → vedi terapia mirata (IDSA 2024). Consulto infettivologico."));
  if(vap)o.push(blk("mut","Tracheobronchite associata a ventilatore","Senza polmonite non dare antibiotici (IDSA/ATS 2016)."));
  o.push(blk("ok","Durata e de-escalation","<b>7 giorni</b> nella maggior parte dei pazienti. De-escalation in base alle colture invece di terapia fissa."));
  o.push(blk("mut","Esami da richiedere",ul(["Campioni delle basse vie respiratorie (aspirato endotracheale o BAL, colture semiquantitative) <b>prima</b> degli antibiotici, senza ritardare la terapia.","Emocolture.","Basa la terapia empirica sull’antibiogramma locale."])));
  o.push(`<details><summary>Agenti più frequenti nella ${vap?"VAP":"HAP"}</summary>${ul(PATH[vap?"vap":"hap"])}<div class="src">In molte terapie intensive italiane sono frequenti ESBL, KPC e CRAB: verifica i dati del tuo reparto.</div></details>`);
  return H;
}

function calc(){
  const tp=$("pn-tp").value,ag=$("pn-ag").value,o=[];
  $("pn-sevw").hidden=tp!=="cap";$("pn-gCap").hidden=tp!=="cap";$("pn-gHap").hidden=tp!=="hap";$("pn-gVap").hidden=tp!=="vap";
  let H=tp==="cap"?cap(o):hv(o,tp==="vap");
  let top="";
  if(ag){
    const [n,t]=AG[ag];H=`Terapia mirata · ${n}`;
    top=blk("danger",n,ul(t))+blk("mut","Da empirica a mirata","Restringi lo spettro appena l’agente è noto (de-escalation). Conferma sempre con l’antibiogramma e l’infettivologo per i ceppi resistenti.");
  }
  return sum(ag?"danger":"info",H)+top+o.join("");
}
window.Polmonite={html,render(){const b=$("pnOut");if(b)b.innerHTML=calc();}};
})();
