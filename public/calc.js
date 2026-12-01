"use strict";
/* Pneumo · Calcolatori clinici. Formule e soglie verificate su fonti pubblicate (indicate in ogni scheda).
   Strumento di studio e consultazione: non sostituisce il giudizio clinico. Nessun dato viene salvato. */
(function(){
const $=id=>document.getElementById(id);
const n=x=>x!=null&&isFinite(x);
const f1=x=>(Math.round(x*10)/10).toString().replace(".",",");
const f0=x=>Math.round(x).toString();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const R=(tone,big,head,lines)=>({tone,big,head,lines:lines||[]});
const L=(t,h,b)=>({t,h,b});
const toMM=(v,u)=>!n(v)?null:u==="bun"?v*0.357:u==="ur"?v/6.006:v;      /* urea mmol/L */
const toBUN=(v,u)=>!n(v)?null:u==="mm"?v*2.8:u==="ur"?v/2.14:v;           /* BUN mg/dL */
const UU=[["mm","urea mmol/L"],["bun","BUN mg/dL"],["ur","urea mg/dL"]];
const SEX=["sex","Sesso","s","",[["m","Maschio"],["f","Femmina"]]];

const C=[
/* ---------- EMOGAS ---------- */
{id:"hh",cat:"Emogas",name:"Henderson-Hasselbalch",desc:"Calcola pH, [H⁺], HCO3⁻ o PaCO2 con le formule dirette e inverse",
 f:[["tgt","Cosa vuoi calcolare","s","",[["ph","pH e [H⁺] (da HCO3⁻ e PaCO2)"],["hco3","HCO3⁻ (da pH o [H⁺] e PaCO2)"],["pco2","PaCO2 (da pH o [H⁺] e HCO3⁻)"],["conv","Solo conversione pH ↔ [H⁺]"]]],["ph","pH","n","7.40"],["h","[H⁺] (nmol/L)","n","40"],["hco3","HCO3⁻ (mmol/L)","n","24"],["pco2","PaCO2 (mmHg)","n","40"]],
 run(v){
  const T=v.tgt,toH=p=>Math.pow(10,9-p),fromH=x=>9-Math.log10(x);
  let ph=v.ph,h=v.h,b=v.hco3,c=v.pco2;const X=[];
  const need=m=>R("mut","","Inserisci "+m+".");
  const hasA=n(ph)||(n(h)&&h>0);
  if(!n(ph)&&n(h)&&h>0)ph=fromH(h);
  if(T==="conv"){
    if(!hasA)return need("il pH oppure la [H⁺]");
    const hh=n(v.ph)?toH(v.ph):h,pp=n(v.ph)?v.ph:fromH(h);
    return R("info",n(v.ph)?`${hh.toFixed(1).replace(".",",")} nmol/L`:`pH ${pp.toFixed(2)}`,n(v.ph)?`pH ${pp} ↔ [H⁺] ${hh.toFixed(1).replace(".",",")} nmol/L`:`[H⁺] ${f1(hh)} nmol/L ↔ pH ${pp.toFixed(2)}`,[L("info","Formule","[H⁺] (nmol/L) = 10^(9 − pH) · pH = 9 − log10([H⁺])"),L("mut","Riferimento","pH 7,40 ≈ 40 nmol/L; il pH normale 7,35–7,45 corrisponde a circa 35–45 nmol/L.")]);
  }
  let big,head,tone="info",desc="",check=null;
  if(T==="ph"){
    if(!n(b)||!n(c)||b<=0||c<=0)return need("HCO3⁻ e PaCO2 (maggiori di zero)");
    ph=6.1+Math.log10(b/(0.03*c));h=toH(ph);
    big="pH "+ph.toFixed(2);head=`[H⁺] ${f1(h)} nmol/L`;tone=ph<7.35||ph>7.45?"warn":"ok";
    desc=ph<7.35?"Acidemia (pH <7,35).":ph>7.45?"Alcalemia (pH >7,45).":"pH nei limiti (7,35–7,45).";
    X.push(L("info","Formula diretta",`pH = 6,1 + log10( HCO3⁻ / (0,03 × PaCO2) ) = 6,1 + log10( ${f1(b)} / (0,03 × ${f1(c)}) ) = <b>${ph.toFixed(2)}</b>`));
    X.push(L("info","Da pH a [H⁺]",`[H⁺] = 10^(9 − ${ph.toFixed(3)}) = <b>${f1(h)}</b> nmol/L`));
    X.push(L("mut","Henderson (approssimata)",`[H⁺] = 24 × PaCO2 / HCO3⁻ = <b>${f1(24*c/b)}</b> nmol/L`));
    if(n(v.ph))check=[ph,v.ph,"pH"];
  }else if(T==="hco3"){
    if(!hasA)return need("il pH oppure la [H⁺]");if(!n(c)||c<=0)return need("la PaCO2");
    b=0.03*c*Math.pow(10,ph-6.1);h=toH(ph);
    big=f1(b)+" mmol/L";head="HCO3⁻ calcolato";tone=b<22||b>26?"warn":"ok";
    desc=b<22?"Sotto l’intervallo di riferimento (22–26 mmol/L).":b>26?"Sopra l’intervallo di riferimento (22–26 mmol/L).":"Nell’intervallo di riferimento (22–26 mmol/L).";
    X.push(L("info","Formula inversa",`HCO3⁻ = 0,03 × PaCO2 × 10^(pH − 6,1) = 0,03 × ${f1(c)} × 10^(${ph.toFixed(2)} − 6,1) = <b>${f1(b)}</b> mmol/L`));
    X.push(L("mut","Henderson (approssimata)",`HCO3⁻ = 24 × PaCO2 / [H⁺] = 24 × ${f1(c)} / ${f1(h)} = <b>${f1(24*c/h)}</b> mmol/L`));
    if(n(v.hco3))check=[b,v.hco3,"HCO3⁻"];
  }else{
    if(!hasA)return need("il pH oppure la [H⁺]");if(!n(b)||b<=0)return need("l’HCO3⁻");
    c=b/(0.03*Math.pow(10,ph-6.1));h=toH(ph);
    big=f1(c)+" mmHg";head="PaCO2 calcolata";tone=c>45||c<35?"warn":"ok";
    desc=c>45?"Ipercapnia (PaCO2 >45 mmHg).":c<35?"Ipocapnia (PaCO2 <35 mmHg).":"Nell’intervallo di riferimento (35–45 mmHg).";
    X.push(L("info","Formula inversa",`PaCO2 = HCO3⁻ / (0,03 × 10^(pH − 6,1)) = ${f1(b)} / (0,03 × 10^(${ph.toFixed(2)} − 6,1)) = <b>${f1(c)}</b> mmHg`));
    X.push(L("mut","Henderson (approssimata)",`PaCO2 = [H⁺] × HCO3⁻ / 24 = ${f1(h)} × ${f1(b)} / 24 = <b>${f1(h*b/24)}</b> mmHg`));
    if(n(v.pco2))check=[c,v.pco2,"PaCO2"];
  }
  if(check&&Math.abs(check[0]-check[1])>(check[2]==="pH"?0.03:Math.max(2,0.05*check[1])))X.unshift(L("warn","Valori non coerenti",`Il valore inserito per ${check[2]} (${f1(check[1])}) differisce dal calcolato (${f1(check[0])}): controlla i dati o il campione.`));
  const bad=[(n(ph)&&(ph<6.8||ph>7.8))?"pH":null,(n(b)&&(b<3||b>60))?"HCO3⁻":null,(n(c)&&(c<10||c>150))?"PaCO2":null].filter(Boolean);
  if(bad.length)X.unshift(L("warn","Fuori dal range fisiologico",bad.join(", ")+": controlla i valori inseriti."));
  X.push(L("mut","Costanti","pK 6,1 e coefficiente di solubilità della CO2 0,03 mmol/L per mmHg (plasma a 37 °C)."));
  return R(tone,big,head+". "+desc,X);
 },
 how:"pH = 6,1 + log10( HCO3⁻ / (0,03 × PaCO2) ). Inverse: HCO3⁻ = 0,03 × PaCO2 × 10^(pH − 6,1); PaCO2 = HCO3⁻ / (0,03 × 10^(pH − 6,1)). Conversione: [H⁺] (nmol/L) = 10^(9 − pH). Forma di Henderson approssimata: [H⁺] = 24 × PaCO2 / HCO3⁻.",src:"Henderson 1908; Hasselbalch 1916; testi di fisiologia e libro di emogasanalisi (Sgambato)."},

{id:"eta",cat:"Emogas",name:"PaO2 e SpO2 attese per età",desc:"PaO2 = 109 − 0,43 × età (± 4) e saturazione attesa",
 f:[["age","Età (anni)","n","60"],["pao2","PaO2 misurata (mmHg) · opzionale","n"],["spo2","SpO2 misurata (%) · opzionale","n"]],
 run(v){
  if(!n(v.age)||v.age<=0)return R("mut","","Inserisci l’età.");
  const sat=p=>100/(1+23400/(p*p*p+150*p)),p=109-0.43*v.age,sd=4,s=sat(p),aa=v.age/4+4,X=[];
  X.push(L("info","PaO2 attesa",`109 − 0,43 × ${f1(v.age)} = <b>${f1(p)}</b> ± 4 mmHg (intervallo ${f1(p-sd)}–${f1(p+sd)}).`));
  X.push(L("info","SaO2 / SpO2 attesa",`<b>${f1(s)}%</b> (tra ${f1(sat(p-sd))}% e ${f1(sat(p+sd))}%). Derivata dalla PaO2 attesa con la curva di dissociazione di Severinghaus (pH 7,40, 37 °C): non esiste una formula ufficiale che dia la SpO2 direttamente dall’età.`));
  X.push(L("info","Gradiente A-a atteso (aria ambiente)",`età/4 + 4 = <b>${f1(aa)}</b> mmHg`));
  X.push(L("mut","Soglia di insufficienza respiratoria",`PaO2 <60 mmHg in aria ambiente, che corrisponde a una SaO2 di circa ${f1(sat(60))}%.`));
  let tone="info";
  if(n(v.pao2)){const d=v.pao2-p;const lo=d<-sd;X.push(L(lo?"warn":"ok","PaO2 misurata "+f1(v.pao2)+" mmHg",`${d>=0?"+":"−"}${f1(Math.abs(d))} mmHg rispetto all’attesa. SaO2 calcolata: ${f1(sat(v.pao2))}%.`));if(lo)tone="warn";}
  if(n(v.spo2)){const d=v.spo2-s;const lo=d<-3;X.push(L(lo?"warn":"ok","SpO2 misurata "+f1(v.spo2)+"%",`${d>=0?"+":"−"}${f1(Math.abs(d))} punti rispetto all’attesa. Il saturimetro ha una tolleranza di alcuni punti percentuali.`));if(lo)tone="warn";}
  if(v.age<14||v.age>84)X.push(L("warn","Età fuori dal campione","L’equazione deriva da adulti sani di circa 14–84 anni: usa il risultato con cautela."));
  X.push(L("mut","Ricorda","Valori per adulti sani, a riposo, in aria ambiente. Con ossigeno, pneumopatia, anemia o emoglobine patologiche (COHb, MetHb) la SpO2 non corrisponde alla PaO2."));
  return R(tone,f1(p)+" mmHg",`PaO2 attesa ${f1(p)} ± 4 mmHg · SpO2 attesa ≈ ${f1(s)}%`,X);
 },
 how:"PaO2 attesa = 109 − 0,43 × età (± 4). SaO2 attesa = 100 / (1 + 23400 / (PaO2³ + 150 × PaO2)) (Severinghaus 1979). Gradiente A-a atteso = età/4 + 4.",src:"Sorbini et al., Respiration 1968; Severinghaus, J Appl Physiol 1979."},

/* ---------- POLMONITE ---------- */
{id:"curb",cat:"Polmonite",name:"CURB-65",desc:"Gravità della CAP e sede di cura",
 f:[["conf","Confusione di nuova insorgenza","c"],["urea","Urea / azotemia","n","",UU],["rr","Frequenza respiratoria (atti/min)","n"],["sbp","PAS (mmHg)","n"],["dbp","PAD (mmHg)","n"],["age","Età (anni)","n"]],
 run(v){
  const u=toMM(v.urea,v.ureaU),crb=u==null;
  const s=[v.conf,u!=null&&u>7,n(v.rr)&&v.rr>=30,(n(v.sbp)&&v.sbp<90)||(n(v.dbp)&&v.dbp<=60),n(v.age)&&v.age>=65].filter(Boolean).length;
  const name=crb?"CRB-65":"CURB-65",max=crb?4:5;
  const low=crb?s===0:s<=1,mid=!crb&&s===2;
  const tone=s>=3?"danger":low?"ok":"warn";
  const head=low?"Rischio basso: trattamento ambulatoriale":mid?"Rischio intermedio: ricovero breve o osservazione":crb&&s>=1?"Rischio non basso: valuta ricovero":"Rischio alto: ricovero"+(s>=4?", valuta terapia intensiva":"");
  const mort=crb?"":low?" Mortalità a 30 giorni ≈1,5%.":mid?" Mortalità a 30 giorni ≈9,2%.":" Mortalità a 30 giorni ≈22%.";
  return R(tone,`${s}/${max}`,head+mort,[
   crb?L("info","Urea non inserita","Calcolato come CRB-65 (senza urea). Con urea il punteggio diventa CURB-65."):null,
   L("mut","Non sostituisce il giudizio clinico","Ricovera comunque se ipossiemia, distress respiratorio, interessamento multilobare o scarso supporto a casa. Con punteggio ≥2 valuta sepsi (SIRS, lattato).")].filter(Boolean));
 },
 how:"1 punto per: confusione; urea >7 mmol/L (BUN >19 mg/dL); FR ≥30/min; PAS <90 o PAD ≤60 mmHg; età ≥65. Senza urea è il CRB-65.",
 src:"Lim et al., Thorax 2003; BTS; ATS/IDSA 2019."},

{id:"psi",cat:"Polmonite",name:"PSI / PORT",desc:"Pneumonia Severity Index: classe di rischio nella CAP",
 f:[SEX,["age","Età (anni)","n"],["nh","Residente in casa di riposo","c"],["neo","Neoplasia attiva","c"],["liv","Epatopatia cronica","c"],["chf","Scompenso cardiaco","c"],["cvd","Malattia cerebrovascolare","c"],["ren","Nefropatia cronica","c"],["ams","Stato mentale alterato","c"],["rr","FR (atti/min)","n"],["sbp","PAS (mmHg)","n"],["temp","Temperatura (°C)","n"],["hr","Frequenza cardiaca (bpm)","n"],["ph","pH arterioso","n"],["bun","Urea / azotemia","n","",UU],["na","Sodio (mmol/L)","n"],["glu","Glicemia (mg/dL)","n"],["hct","Ematocrito (%)","n"],["hyp","PaO2 &lt;60 mmHg o SpO2 &lt;90%","c"],["eff","Versamento pleurico","c"]],
 run(v){
  if(!n(v.age))return R("mut","","Inserisci almeno età e sesso.");
  const male=v.sex!=="f",com=[v.neo,v.liv,v.chf,v.cvd,v.ren].some(Boolean);
  const tb=n(v.temp)&&(v.temp<35||v.temp>=40),bad=v.ams||(n(v.hr)&&v.hr>=125)||(n(v.rr)&&v.rr>=30)||(n(v.sbp)&&v.sbp<90)||tb;
  const bun=toBUN(v.bun,v.bunU);
  let s=null,cl;
  if(v.age<=50&&!com&&!bad)cl=1;
  else{
   s=(male?v.age:v.age-10)+(v.nh?10:0)+(v.neo?30:0)+(v.liv?20:0)+(v.chf?10:0)+(v.cvd?10:0)+(v.ren?10:0)+(v.ams?20:0)+(n(v.rr)&&v.rr>=30?20:0)+(n(v.sbp)&&v.sbp<90?20:0)+(tb?15:0)+(n(v.hr)&&v.hr>=125?10:0)+(n(v.ph)&&v.ph<7.35?30:0)+(bun!=null&&bun>=30?20:0)+(n(v.na)&&v.na<130?20:0)+(n(v.glu)&&v.glu>=250?10:0)+(n(v.hct)&&v.hct<30?10:0)+(v.hyp?10:0)+(v.eff?10:0);
   cl=s<=70?2:s<=90?3:s<=130?4:5;
  }
  const mort=[0,"0,1%","0,6%","0,9%","9,3%","27%"][cl],dis=cl<=2?"Valuta trattamento ambulatoriale":cl===3?"Osservazione breve o ricovero secondo giudizio clinico":"Ricovero";
  const miss=["ph","bun","na","glu","hct"].filter(k=>!n(v[k])).length;
  return R(cl<=2?"ok":cl===3?"warn":"danger",["","I","II","III","IV","V"][cl]+(s!=null?` · ${s} pt`:""),`Classe ${["","I","II","III","IV","V"][cl]}: ${dis}. Mortalità a 30 giorni ≈${mort}.`,[
   cl===1?L("info","Classe I","Età ≤50, nessuna comorbilità e parametri vitali normali: non servono i punti."):null,
   miss&&cl>1?L("warn",`${miss} esami non inseriti`,"I valori vuoti sono considerati normali: il punteggio potrebbe essere sottostimato."):null,
   L("mut","Uso","Il PSI nasce per la mortalità, non per decidere da solo il ricovero: integra con giudizio clinico, ossigenazione e contesto sociale.")].filter(Boolean));
 },
 how:"Punti: età (uomini) o età −10 (donne); casa di riposo +10; neoplasia +30; epatopatia +20; scompenso, cerebrovascolare, nefropatia +10 ciascuno; stato mentale alterato +20; FR ≥30 +20; PAS <90 +20; T <35 o ≥40 +15; FC ≥125 +10; pH <7,35 +30; BUN ≥30 mg/dL +20; Na <130 +20; glicemia ≥250 +10; Ht <30% +10; PaO2 <60 o SpO2 <90% +10; versamento +10. Classi: II ≤70, III 71–90, IV 91–130, V >130.",
 src:"Fine et al., N Engl J Med 1997."},

/* ---------- EMBOLIA ---------- */
{id:"wells",cat:"Embolia",name:"Wells per embolia polmonare",desc:"Probabilità pre-test di EP",
 f:[["dvt","Segni clinici di TVP (gonfiore e dolore alla palpazione venosa) · 3","c"],["lik","EP più probabile di una diagnosi alternativa · 3","c"],["hr","Frequenza cardiaca &gt;100 · 1,5","c"],["imm","Immobilizzazione ≥3 giorni o chirurgia nelle ultime 4 settimane · 1,5","c"],["prev","TVP o EP precedente · 1,5","c"],["hem","Emottisi · 1","c"],["mal","Neoplasia (in trattamento, negli ultimi 6 mesi o palliativa) · 1","c"]],
 run(v){
  const s=(v.dvt?3:0)+(v.lik?3:0)+(v.hr?1.5:0)+(v.imm?1.5:0)+(v.prev?1.5:0)+(v.hem?1:0)+(v.mal?1:0);
  const t3=s<2?"bassa":s<=6?"moderata":"alta",lik=s>4;
  return R(lik?"danger":"ok",String(s).replace(".",","),`EP ${lik?"probabile":"improbabile"} (2 livelli) · probabilità ${t3} (3 livelli)`,[
   L(lik?"danger":"info",lik?"Punteggio >4: EP probabile":"Punteggio ≤4: EP improbabile",lik?"Vai direttamente a angio-TC polmonare (o scintigrafia V/Q): il D-dimero non serve.":"Esegui il D-dimero: se negativo l’EP è praticamente esclusa; se positivo angio-TC. Soglia aggiustata per età: età ×10 µg/L oltre i 50 anni."),
   L("mut","Attenzione","Se instabilità emodinamica non usare lo score: imaging immediato. Associa al PERC se probabilità bassa.")]);
 },
 how:"Segni di TVP 3; EP più probabile 3; FC >100 1,5; immobilizzazione/chirurgia 1,5; precedente TVP/EP 1,5; emottisi 1; neoplasia 1. A 2 livelli: ≤4 improbabile, >4 probabile. A 3 livelli: <2 bassa, 2–6 moderata, >6 alta.",
 src:"Wells et al., Thromb Haemost 2000; NEJM 2019 (D-dimero)."},

{id:"perc",cat:"Embolia",name:"PERC",desc:"Esclusione di EP nei pazienti a bassa probabilità",
 f:[["age","Età ≥50 anni","c"],["hr","Frequenza cardiaca ≥100","c"],["sat","SpO2 in aria ambiente &lt;95%","c"],["leg","Gonfiore unilaterale dell’arto","c"],["hem","Emottisi","c"],["srg","Chirurgia o trauma con anestesia generale nelle ultime 4 settimane","c"],["prev","TVP o EP precedente","c"],["hor","Uso di estrogeni","c"]],
 run(v){
  const s=["age","hr","sat","leg","hem","srg","prev","hor"].filter(k=>v[k]).length;
  return s===0?R("ok","0","PERC negativo: EP esclusa senza altri test (se probabilità pre-test bassa)",[L("info","Solo se la probabilità clinica è bassa (&lt;15%)","Il PERC non si applica se il sospetto clinico è moderato o alto.")]):R("warn",String(s),"PERC positivo: non puoi escludere l’EP con la sola regola",[L("info","Prossimo passo","Esegui il D-dimero (se Wells ≤4) o l’imaging. Il PERC non serve a fare diagnosi.")]);
 },
 how:"Se tutti gli 8 criteri sono assenti e la probabilità pre-test è bassa, l’EP è esclusa. Basta un criterio presente per rendere la regola non utilizzabile.",
 src:"Kline et al., J Thromb Haemost 2004; MDCalc."},

{id:"spesi",cat:"Embolia",name:"sPESI",desc:"Rischio a 30 giorni dopo EP confermata",
 f:[["age","Età &gt;80 anni","c"],["can","Storia di neoplasia","c"],["cp","Malattia cardiopolmonare cronica (scompenso o pneumopatia)","c"],["hr","Frequenza cardiaca ≥110","c"],["sbp","PAS &lt;100 mmHg","c"],["sat","SaO2 &lt;90%","c"]],
 run(v){
  const s=["age","can","cp","hr","sbp","sat"].filter(k=>v[k]).length;
  return s===0?R("ok","0","Rischio basso: mortalità a 30 giorni ≈1,0%",[L("info","Possibile gestione ambulatoriale","Valuta anche ventricolo destro e troponina, controllo del dolore, supporto a casa e rischio emorragico.")]):R("danger",String(s),"Rischio non basso: mortalità a 30 giorni ≈10,9%",[L("warn","Ricovero","Con PAS &lt;90 mmHg persistente è EP ad alto rischio (shock): non è l’ambito dello sPESI.")]);
 },
 how:"1 punto per ciascuno: età >80; neoplasia; malattia cardiopolmonare cronica; FC ≥110; PAS <100; SaO2 <90%. 0 = basso rischio.",
 src:"Jiménez et al., Arch Intern Med 2010; ESC 2019."},

/* ---------- TERAPIA INTENSIVA ---------- */
{id:"qsofa",cat:"Terapia intensiva",name:"qSOFA",desc:"Screening rapido di rischio nella sospetta infezione",
 f:[["rr","Frequenza respiratoria ≥22","c"],["ams","Stato mentale alterato (GCS &lt;15)","c"],["sbp","PAS ≤100 mmHg","c"]],
 run(v){const s=["rr","ams","sbp"].filter(k=>v[k]).length;return R(s>=2?"danger":"ok",`${s}/3`,s>=2?"≥2: rischio più alto di esiti sfavorevoli":"&lt;2: rischio più basso, ma non esclude la sepsi",[L("mut","Non è un criterio diagnostico","Se sospetti sepsi valuta SOFA, lattato e fonte d’infezione; non ritardare il trattamento.")]);},
 how:"1 punto per FR ≥22, alterazione dello stato mentale, PAS ≤100 mmHg.",src:"Sepsis-3, JAMA 2016."},

{id:"rox",cat:"Terapia intensiva",name:"ROX index",desc:"Successo o fallimento dell’alto flusso nasale",
 f:[["spo2","SpO2 (%)","n"],["fio2","FiO2 (% o frazione, es. 60 o 0,6)","n"],["rr","Frequenza respiratoria (atti/min)","n"],["t","Ore dall’inizio dell’alto flusso","s","",[["2","2 ore"],["6","6 ore"],["12","12 ore"],["x","Altro"]]]],
 run(v){
  if(!n(v.spo2)||!n(v.fio2)||!n(v.rr)||v.rr<=0||v.fio2<=0)return R("mut","","Inserisci SpO2, FiO2 e frequenza respiratoria.");
  const fi=v.fio2>1?v.fio2/100:v.fio2,r=(v.spo2/fi)/v.rr,cut={2:2.85,6:3.47,12:3.85}[v.t];
  const ok=r>=4.88,fail=cut!=null&&r<cut;
  return R(ok?"ok":fail?"danger":"warn",f1(r)+"",ok?"≥4,88: probabile successo dell’alto flusso":fail?`&lt;${String(cut).replace(".",",")}: alto rischio di fallimento (considera NIV o intubazione)`:"Zona intermedia: rivaluta a breve",[
   L("info","Interpretazione","≥4,88 a 2, 6 o 12 ore: meno intubazioni. Fallimento: &lt;2,85 a 2 h, &lt;3,47 a 6 h, &lt;3,85 a 12 h. Conta più l’andamento di un singolo valore."),
   L("mut","Aiuto decisionale","Validato in ipossiemia da polmonite. Non sostituisce il giudizio clinico.")]);
 },
 how:"ROX = (SpO2 / FiO2) / frequenza respiratoria.",src:"Roca et al., Am J Respir Crit Care Med 2019."},

{id:"pbw",cat:"Terapia intensiva",name:"Peso ideale e volume corrente",desc:"Ventilazione protettiva (ARDSNet)",
 f:[SEX,["h","Altezza (cm)","n"]],
 run(v){
  if(!n(v.h))return R("mut","","Inserisci l’altezza.");
  const p=(v.sex==="f"?45.5:50)+0.91*(v.h-152.4);
  return R("info",f1(p)+" kg",`Peso ideale (PBW). Volume corrente 6 mL/kg = ${f0(p*6)} mL`,[
   L("info","Volumi di riferimento",`4 mL/kg: ${f0(p*4)} mL · 6 mL/kg: ${f0(p*6)} mL · 8 mL/kg: ${f0(p*8)} mL`),
   L("mut","ARDS","Volume corrente iniziale 6 mL/kg PBW (4–8), pressione di plateau ≤30 cmH2O. Usa sempre il PBW, mai il peso reale.")]);
 },
 how:"PBW uomo = 50 + 0,91 × (altezza cm − 152,4); donna = 45,5 + 0,91 × (altezza cm − 152,4).",src:"ARDS Network, N Engl J Med 2000."},

/* ---------- BPCO E FUNZIONE ---------- */
{id:"bode",cat:"BPCO e funzione",name:"BODE index",desc:"Prognosi nella BPCO",
 f:[["fev","FEV1 post-BD (% teorico)","n"],["d6","Distanza al 6MWT (m)","n"],["mm","Dispnea mMRC","s","",[["","—"],["0","0"],["1","1"],["2","2"],["3","3"],["4","4"]]],["bmi","BMI (kg/m²)","n"]],
 run(v){
  if(!n(v.fev)||!n(v.d6)||v.mm===""||v.mm==null||!n(v.bmi))return R("mut","","Compila tutti e quattro i campi.");
  const mm=Number(v.mm),s=(v.fev>=65?0:v.fev>=50?1:v.fev>=36?2:3)+(v.d6>=350?0:v.d6>=250?1:v.d6>=150?2:3)+(mm<=1?0:mm-1)+(v.bmi>21?0:1);
  const q=s<=2?["0–2","≈80%"]:s<=4?["3–4","≈67%"]:s<=6?["5–6","≈57%"]:["7–10","≈18%"];
  return R(s<=2?"ok":s<=4?"warn":"danger",`${s}/10`,`Sopravvivenza a 4 anni ${q[1]} (punteggio ${q[0]})`,[L("mut","Uso","Stratifica il rischio di morte per ogni causa e respiratoria meglio del solo FEV1. Il 6MWT va eseguito con protocollo standard.")]);
 },
 how:"FEV1 ≥65:0, 50–64:1, 36–49:2, ≤35:3. 6MWD ≥350:0, 250–349:1, 150–249:2, ≤149:3. mMRC 0–1:0, 2:1, 3:2, 4:3. BMI >21:0, ≤21:1.",src:"Celli et al., N Engl J Med 2004."},

{id:"mwt",cat:"BPCO e funzione",name:"Test del cammino 6 minuti: valori attesi",desc:"Distanza prevista e limite inferiore della norma",
 f:[SEX,["age","Età (anni, 40–80)","n"],["h","Altezza (cm)","n"],["w","Peso (kg)","n"],["d","Distanza percorsa (m) · opzionale","n"]],
 run(v){
  if(!n(v.age)||!n(v.h)||!n(v.w))return R("mut","","Inserisci età, altezza e peso.");
  const m=v.sex!=="f",p=m?7.57*v.h-5.02*v.age-1.76*v.w-309:2.11*v.h-2.29*v.w-5.78*v.age+667,lln=p-(m?153:139);
  const lines=[L("info","Limite inferiore della norma",f0(lln)+" m"),v.age<40||v.age>80?L("warn","Età fuori dal campione","Le equazioni derivano da adulti sani di 40–80 anni."):null];
  let tone="info",head=`Distanza prevista ${f0(p)} m`;
  if(n(v.d)){const pc=v.d/p*100;tone=v.d<lln?"danger":"ok";head+=` · misurata ${f0(v.d)} m = ${f0(pc)}% del previsto`;lines.unshift(L(tone,v.d<lln?"Sotto il limite inferiore":"Entro la norma",v.d<350?"Una distanza &lt;350 m è associata a maggiore mortalità nella BPCO.":""));}
  return R(tone,f0(p)+" m",head,lines.filter(Boolean));
 },
 how:"Uomo: 7,57×altezza − 5,02×età − 1,76×peso − 309. Donna: 2,11×altezza − 2,29×peso − 5,78×età + 667. Limite inferiore: −153 m (uomo), −139 m (donna).",src:"Enright & Sherrill, Am J Respir Crit Care Med 1998."},

/* ---------- PLEURA ---------- */
{id:"light",cat:"Pleura",name:"Criteri di Light",desc:"Essudato o trasudato pleurico",
 f:[["pp","Proteine nel liquido pleurico (g/dL)","n"],["sp","Proteine sieriche (g/dL)","n"],["pl","LDH nel liquido pleurico (U/L)","n"],["sl","LDH sieriche (U/L)","n"],["ul","Limite superiore LDH sieriche del laboratorio (U/L)","n"]],
 run(v){
  const c=[];if(n(v.pp)&&n(v.sp))c.push(["Proteine liquido/siero "+f1(v.pp/v.sp)+" (&gt;0,5)",v.pp/v.sp>0.5]);
  if(n(v.pl)&&n(v.sl))c.push(["LDH liquido/siero "+f1(v.pl/v.sl)+" (&gt;0,6)",v.pl/v.sl>0.6]);
  if(n(v.pl)&&n(v.ul))c.push(["LDH liquido "+f0(v.pl)+" U/L (&gt;2/3 del limite sierico = "+f0(v.ul*2/3)+")",v.pl>v.ul*2/3]);
  if(!c.length)return R("mut","","Inserisci i valori disponibili.");
  const e=c.some(x=>x[1]);
  return R(e?"warn":"ok",e?"Essudato":"Trasudato",e?"Almeno un criterio soddisfatto: essudato":"Nessun criterio soddisfatto: trasudato (con i dati inseriti)",[
   L("info","Criteri valutati",ul(c.map(x=>`${x[0]}: <b>${x[1]?"positivo":"negativo"}</b>`))),
   L("mut","Falsi essudati","Con diuretici o scompenso e clinica compatibile con trasudato, un gradiente di albumina siero-liquido &gt;1,2 g/dL suggerisce trasudato.")]);
 },
 how:"Essudato se almeno uno: proteine liquido/siero >0,5; LDH liquido/siero >0,6; LDH del liquido >2/3 del limite superiore sierico.",src:"Light et al., Ann Intern Med 1972."},

/* ---------- GENERALI ---------- */
{id:"gfr",cat:"Generali",name:"Funzione renale",desc:"eGFR CKD-EPI 2021 e clearance di Cockcroft-Gault",
 f:[SEX,["age","Età (anni)","n"],["cr","Creatinina","n","",[["mg","mg/dL"],["um","µmol/L"]]],["w","Peso (kg) · per Cockcroft-Gault","n"]],
 run(v){
  if(!n(v.age)||!n(v.cr)||v.cr<=0||v.age<18)return R("mut","","Inserisci età (≥18), sesso e creatinina.");
  const scr=v.crU==="um"?v.cr/88.4:v.cr,f=v.sex==="f",k=f?0.7:0.9,a=f?-0.241:-0.302;
  const e=142*Math.pow(Math.min(scr/k,1),a)*Math.pow(Math.max(scr/k,1),-1.2)*Math.pow(0.9938,v.age)*(f?1.012:1);
  const g=e>=90?"G1":e>=60?"G2":e>=45?"G3a":e>=30?"G3b":e>=15?"G4":"G5";
  const lines=[L("info","Categoria KDIGO",g+" (G1 ≥90, G2 60–89, G3a 45–59, G3b 30–44, G4 15–29, G5 &lt;15)")];
  if(n(v.w)){const cg=((140-v.age)*v.w)/(72*scr)*(f?0.85:1);lines.push(L("info","Clearance di Cockcroft-Gault",f0(cg)+" mL/min"));}
  lines.push(L("mut","Dosaggio dei farmaci","Per l’aggiustamento degli antibiotici usa la funzione renale indicata dalla scheda tecnica (spesso Cockcroft-Gault) e un valore stabile di creatinina."));
  return R(e>=60?"ok":e>=30?"warn":"danger",f0(e),`eGFR ${f0(e)} mL/min/1,73 m² (CKD-EPI 2021, senza razza)`,lines);
 },
 how:"eGFR = 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1,200 × 0,9938^età × 1,012 (donne). κ 0,7 donne / 0,9 uomini; α −0,241 donne / −0,302 uomini. Cockcroft-Gault = (140 − età) × peso / (72 × Scr) × 0,85 se donna.",src:"Inker et al., N Engl J Med 2021; KDIGO."},

{id:"bmi",cat:"Generali",name:"BMI",desc:"Indice di massa corporea",
 f:[["w","Peso (kg)","n"],["h","Altezza (cm)","n"]],
 run(v){if(!n(v.w)||!n(v.h)||v.h<=0)return R("mut","","Inserisci peso e altezza.");const b=v.w/Math.pow(v.h/100,2),c=b<18.5?"Sottopeso":b<25?"Normopeso":b<30?"Sovrappeso":"Obesità";return R(b<18.5||b>=30?"warn":"ok",f1(b),c+" (OMS: &lt;18,5 · 18,5–24,9 · 25–29,9 · ≥30)",[]);},
 how:"BMI = peso (kg) / altezza (m)².",src:"OMS."},

{id:"pack",cat:"Generali",name:"Pack-years",desc:"Esposizione cumulativa al fumo",
 f:[["c","Sigarette al giorno","n"],["y","Anni di fumo","n"]],
 run(v){if(!n(v.c)||!n(v.y))return R("mut","","Inserisci sigarette al giorno e anni di fumo.");const p=v.c/20*v.y;return R(p>=20?"warn":"info",f1(p),`${f1(p)} pack-years`,[L("mut","Soglie utili","Per lo screening del tumore del polmone molte linee guida usano ≥20–30 pack-years: controlla i criteri del programma locale.")]);},
 how:"Pack-years = (sigarette al giorno / 20) × anni di fumo.",src:"Definizione standard."}
];
const ul=a=>"<ul>"+a.map(x=>`<li>${x}</li>`).join("")+"</ul>";
const CATS=["Tutti",...[...new Set(C.map(c=>c.cat))]];
const fid=(c,k)=>`c-${c}-${k}`;
function fieldHTML(c,f){
  const [k,l,t,ph,o]=f,id=fid(c.id,k);
  if(t==="c")return `<label class="cbx cfull"><input type="checkbox" id="${id}" data-k="${k}"> ${l}</label>`;
  if(t==="s")return `<div><label for="${id}">${l}</label><select id="${id}" data-k="${k}">${o.map(([v,x])=>`<option value="${v}">${x}</option>`).join("")}</select></div>`;
  const u=o?`<select aria-label="Unità di ${esc(l.replace(/<[^>]*>/g,""))}" data-k="${k}U">${o.map(([v,x])=>`<option value="${v}">${x}</option>`).join("")}</select>`:"";
  return `<div><label for="${id}">${l}</label><div class="inl"><input id="${id}" type="number" inputmode="decimal" step="any" data-k="${k}" placeholder="${ph||""}">${u}</div></div>`;
}
function read(el){
  const v={};el.querySelectorAll("[data-k]").forEach(x=>{const k=x.dataset.k;v[k]=x.type==="checkbox"?x.checked:x.tagName==="SELECT"?x.value:(x.value===""?null:parseFloat(String(x.value).replace(",",".")));});return v;
}
function show(el,c){
  const out=el.querySelector(".cres");let r;
  try{r=c.run(read(el));}catch(e){r=R("mut","","Controlla i valori inseriti.");}
  out.innerHTML=(r.big!==""&&r.big!=null?`<div class="sum t-${r.tone}"><span class="big">${r.big}</span> ${r.head}</div>`:`<div class="sum t-${r.tone}">${r.head}</div>`)+r.lines.map(x=>`<div class="rx t-${x.t}"><b>${x.h}</b>${x.b?`<div>${x.b}</div>`:""}</div>`).join("");
}
function mount(root){
  root.innerHTML=`<div class="card" style="margin-top:16px"><h2><span class="tag">Strumenti</span> Calcolatori clinici</h2><div class="sub">Formule e soglie da fonti pubblicate. Nessun dato viene salvato.</div>
  <input id="cq" type="search" placeholder="Cerca un calcolatore (es. CURB, Wells, BODE)" aria-label="Cerca un calcolatore">
  <div class="seg cats" id="ccat" style="margin:10px 0;flex-wrap:wrap;width:auto">${CATS.map((x,i)=>`<button type="button" class="segbtn${i?"":" on"}" data-cat="${x}">${x}</button>`).join("")}</div>
  <div id="clist">${C.map(c=>`<details class="calc" data-id="${c.id}" data-cat="${c.cat}"><summary><b>${c.name}</b><span class="mut"> · ${c.desc}</span></summary><div class="cgrid">${c.f.map(f=>fieldHTML(c,f)).join("")}</div><div class="cres" style="margin-top:10px"></div><details class="how"><summary>Come si calcola e fonti</summary><div class="src" style="margin-top:0">${c.how}<br><i>${c.src}</i></div></details></details>`).join("")}</div>
  <div class="disc">Strumenti di studio e consultazione: verifica sempre il risultato e non sostituisce il giudizio clinico. Non inserire dati identificativi.</div></div>`;
  let cat="Tutti";
  const filt=()=>{const q=(root.querySelector("#cq").value||"").toLowerCase();root.querySelectorAll("details.calc").forEach(d=>{const c=C.find(x=>x.id===d.dataset.id);d.hidden=!((cat==="Tutti"||c.cat===cat)&&(!q||(c.name+" "+c.desc+" "+c.cat).toLowerCase().includes(q)));});};
  root.querySelector("#cq").addEventListener("input",filt);
  root.querySelector("#ccat").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(!b)return;cat=b.dataset.cat;root.querySelectorAll("#ccat .segbtn").forEach(x=>x.classList.toggle("on",x===b));filt();});
  const upd=e=>{const d=e.target.closest("details.calc");if(d)show(d,C.find(x=>x.id===d.dataset.id));};
  root.addEventListener("input",upd);root.addEventListener("change",upd);
  root.querySelectorAll("details.calc").forEach(d=>{show(d,C.find(x=>x.id===d.dataset.id));d.addEventListener("toggle",()=>{if(d.open)root.querySelectorAll("details.calc[open]").forEach(o=>{if(o!==d)o.open=false;});});});
}
window.Calc={mount,list:C};
})();
