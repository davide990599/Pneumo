"use strict";
/* Pneumo · OSAS: stadiazione da punteggi dei questionari (STOP-Bang, Epworth) e dati del test del sonno.
   L'app non riproduce le domande dei questionari (protette da copyright): si inserisce solo il punteggio.
   Fonti: AASM 2017 (diagnosi), AASM 2019 (PAP), VA/DoD 2025 (gestione dell'OSA), classificazione per AHI AASM. */
(function(){
const $=id=>document.getElementById(id);
const n=x=>x!=null&&isFinite(x);
const num=id=>{const el=$(id);if(!el)return null;const v=parseFloat(String(el.value).replace(",","."));return isFinite(v)?v:null;};
const chk=id=>!!$(id)&&$(id).checked;
const f1=x=>(Math.round(x*10)/10).toString().replace(".",",");
const blk=(t,h,b)=>`<div class="rx t-${t}"><b>${h}</b>${b?`<div>${b}</div>`:""}</div>`;
const sum=(t,h)=>`<div class="sum t-${t}">${h}</div>`;
const ul=a=>"<ul>"+a.filter(Boolean).map(x=>`<li>${x}</li>`).join("")+"</ul>";
const field=(id,l,ph,st)=>`<div><label for="${id}">${l}</label><input id="${id}" type="number" inputmode="decimal" step="${st||"any"}" placeholder="${ph||""}"></div>`;
const cb=(id,l)=>`<label class="cbx"><input type="checkbox" id="${id}"> ${l}</label>`;

function mount(el){
  el.innerHTML=`<h2><span class="tag">Ambulatorio</span> OSAS · apnee ostruttive nel sonno</h2><div class="sub">Inserisci i punteggi dei questionari e, se ce l’hai, i dati del test del sonno: l’app stadia e suggerisce la gestione.</div>
  <div class="qgrp"><div class="qh">Questionari · inserisci solo il punteggio</div><div class="row">${field("os-sb","STOP-Bang totale (0–8)","","1")}${field("os-ess","Epworth (ESS) totale (0–24)","","1")}</div><div class="src">Usa le versioni ufficiali: <a href="https://www.stopbang.ca" target="_blank" rel="noopener">STOP-Bang</a> (University Health Network) ed <a href="https://eprovide.mapi-trust.org/instruments/epworth-sleepiness-scale" target="_blank" rel="noopener">Epworth Sleepiness Scale</a> (Mapi Research Trust). L’app non riproduce le domande, protette da copyright. I questionari <b>non diagnosticano</b> l’OSA: servono a stimare il rischio e la sonnolenza.</div></div>
  <div class="qgrp"><div class="qh">Test del sonno</div><div class="row">${field("os-ahi","AHI / REI (eventi/ora)","","0.1")}<div><label for="os-m">Metodo</label><select id="os-m"><option value="">Non eseguito</option><option value="psg">Polisonnografia (PSG)</option><option value="hsat">Poligrafia domiciliare (HSAT)</option></select></div></div></div>
  <div class="row">${field("os-bmi","BMI (kg/m²)","","0.1")}${field("os-pco2","PaCO2 diurna (mmHg)","")}</div><div class="row">${field("os-hco3","HCO3⁻ (mmol/L)","","0.1")}<div></div></div>
  ${cb("os-snore","Russamento abituale forte")}${cb("os-apn","Apnee testimoniate o risvegli con soffocamento")}${cb("os-htn","Ipertensione arteriosa diagnosticata")}${cb("os-cv","Malattia cardiovascolare o cerebrovascolare")}${cb("os-sym","Sintomi significativi o qualità di vita ridotta (sonnolenza, risvegli, nicturia, cefalea mattutina)")}${cb("os-drv","Guidatore professionale o attività a rischio")}${cb("os-comp","Comorbilità complicanti: malattia cardiorespiratoria significativa, debolezza dei muscoli respiratori, sospetta ipoventilazione, oppioidi cronici, ictus pregresso, insonnia grave")}
  <div id="osOut" style="margin-top:12px"></div>
  <div class="src">Fonti: AASM 2017 (test diagnostici), AASM 2019 (terapia PAP), VA/DoD 2025 (gestione dell’OSA). Strumento di studio e consultazione: non sostituisce il giudizio clinico.</div>`;
  render();
}
function essBand(e){return e<=10?["ok","normale (0–10)"]:e<=12?["warn","sonnolenza lieve (11–12)"]:e<=15?["warn","sonnolenza moderata (13–15)"]:["danger","sonnolenza severa (16–24)"];}
function calc(){
  const sb=num("os-sb"),ess=num("os-ess"),ahi=num("os-ahi"),m=$("os-m").value,bmi=num("os-bmi"),pc=num("os-pco2"),hc=num("os-hco3");
  const snore=chk("os-snore"),apn=chk("os-apn"),htn=chk("os-htn"),cv=chk("os-cv"),sym=chk("os-sym"),drv=chk("os-drv"),comp=chk("os-comp");
  const bad=[];
  if(sb!=null&&(sb<0||sb>8||!Number.isInteger(sb)))bad.push("STOP-Bang (intero 0–8)");
  if(ess!=null&&(ess<0||ess>24||!Number.isInteger(ess)))bad.push("Epworth (intero 0–24)");
  if(ahi!=null&&(ahi<0||ahi>150))bad.push("AHI (0–150)");
  if(bad.length)return blk("warn","Valori fuori range",bad.join(", ")+": controlla i dati.");
  if(sb==null&&ess==null&&ahi==null)return blk("mut","Dati insufficienti","Inserisci almeno un punteggio (STOP-Bang o Epworth) oppure l’AHI del test del sonno.");
  const o=[];let H,HT;
  const sleepy=ess!=null&&ess>10,crit2=[snore,apn,htn].filter(Boolean).length>=2,aasmHigh=sleepy&&crit2;
  const symptomatic=sleepy||sym;
  /* priorità */
  const urgent=(ess!=null&&ess>=16)||(drv&&sleepy);
  /* rischio pre-test */
  let pre=null;
  if(sb!=null){pre=sb<=2?["ok","basso (0–2)"]:sb<=4?["warn","intermedio (3–4)"]:["danger","alto (5–8)"];}
  const lines=[];
  if(sb!=null)lines.push(`<b>STOP-Bang ${sb}</b>: rischio di OSA ${pre[1]}.`);
  if(ess!=null){const b=essBand(ess);lines.push(`<b>Epworth ${ess}</b>: ${b[1]}.`);}
  if(sleepy&&crit2)lines.push("Sonnolenza diurna eccessiva più almeno due tra russamento forte, apnee testimoniate e ipertensione: <b>alto rischio di OSA moderata-grave</b> (criterio AASM).");
  if(lines.length)o.push(blk(pre&&pre[0]==="danger"||aasmHigh||(ess!=null&&ess>10)?"warn":"ok","Questionari e rischio",ul(lines)));
  /* senza test del sonno: quale esame */
  if(ahi==null){
    const high=aasmHigh||(sb!=null&&sb>=5),inter=sb!=null&&sb>=3&&sb<=4,low=!high&&!inter&&!sleepy;
    if(low&&(sb!=null||ess!=null)){H="Rischio basso: nessun test del sonno di routine";HT="ok";o.push(blk("ok","Cosa fare","Probabilità di OSA bassa con i dati inseriti. Non serve un test del sonno di routine: rivaluta se compaiono sonnolenza, russamento forte, apnee testimoniate o ipertensione di difficile controllo."));}
    else{
      H=urgent?"Priorità alta · test del sonno in tempi brevi":"Rischio "+(high?"alto":"intermedio")+" · esegui il test del sonno";HT=urgent?"danger":high?"danger":"warn";
      o.push(blk(HT,"Quale test",ul([comp?"<b>Polisonnografia (PSG) in laboratorio</b>: sono presenti comorbilità complicanti (malattia cardiorespiratoria significativa, debolezza muscolare respiratoria, sospetta ipoventilazione, oppioidi cronici, ictus, insonnia grave).":(high?"<b>Poligrafia domiciliare (HSAT) o PSG</b>: l’HSAT è appropriata solo nell’adulto senza complicanze con rischio aumentato di OSA moderata-grave.":"Test del sonno (PSG o HSAT) se ci sono sintomi o comorbilità; con rischio intermedio e senza sintomi si può attendere."),"Se l’HSAT è negativa, non conclusiva o tecnicamente inadeguata con forte sospetto clinico: esegui la PSG.","I questionari da soli non bastano per diagnosticare l’OSA (AASM 2017)."])));
    }
    if(urgent)o.push(blk("danger","Sonnolenza a rischio","Epworth ≥16 oppure sonnolenza in chi guida per lavoro o svolge attività a rischio: consiglia di non guidare se sonnolento e rispetta la normativa sulla patente; accelera il percorso diagnostico."));
  }else{
    /* gravità secondo AHI */
    const sev=ahi<5?0:ahi<15?1:ahi<30?2:3,names=["non confermata (AHI &lt;5)","lieve (AHI 5–&lt;15)","moderata (AHI 15–&lt;30)","severa (AHI ≥30)"];
    const tone=["ok","warn","danger","danger"][sev];
    H=sev===0?"OSA non confermata (AHI "+f1(ahi)+")":`OSA ${["","lieve","moderata","severa"][sev]} · AHI ${f1(ahi)}${symptomatic?" · sintomatica":""}`;HT=tone;
    o.push(blk(tone,"Gravità dell’OSA",`${names[sev]}${m==="hsat"?". Con la poligrafia l’indice è un REI e può sottostimare l’AHI.":"."}`));
    const plan=[];
    if(sev===0){plan.push("Cerca altre cause di sonnolenza o sintomi: sonno insufficiente, altri disturbi del sonno, farmaci, depressione.","Se con HSAT e forte sospetto clinico: ripeti con PSG.");}
    else{
      const treat=sev>=2||symptomatic||htn||cv||drv;
      if(sev===1&&!treat)plan.push("OSA lieve asintomatica e senza comorbilità: il trattamento con PAP non è obbligatorio. Proponi misure comportamentali (calo ponderale, evitare alcol e sedativi la sera, terapia posizionale se posizione-dipendente) e un follow-up.");
      else if(sev===1)plan.push("<b>PAP</b> (CPAP o APAP) è raccomandata in presenza di sonnolenza diurna e suggerita per qualità di vita ridotta o ipertensione (AASM 2019). In alternativa un <b>dispositivo di avanzamento mandibolare (MAD)</b> (VA/DoD 2025: PAP o MAD nelle forme con AHI &lt;30).");
      else if(sev===2)plan.push("<b>PAP</b> come prima scelta (AASM 2019); in alternativa o se la PAP non è tollerata o preferita: <b>MAD</b> (VA/DoD 2025: PAP o MAD con AHI &lt;30).");
      else plan.push("<b>PAP</b> come prima linea (VA/DoD 2025, AASM 2019). MAD solo se la PAP è rifiutata o non tollerata.");
      if(sev>=1&&treat){plan.push("Avvia con APAP a domicilio o titolazione CPAP in laboratorio (AASM 2019); controlla aderenza (uso ≥4 ore per notte in ≥70% delle notti) e sonnolenza dopo 1–3 mesi.");}
      if(sev>=1)plan.push("Per tutti: calo ponderale se in sovrappeso o obesità con programma strutturato, evitare alcol e sedativi la sera, terapia posizionale se l’AHI è maggiore supino.");
      if(sev>=2&&bmi!=null&&bmi>=30)plan.push("Obesità e OSA moderata-grave: <b>tirzepatide</b> ha l’indicazione FDA per questa condizione (studio SURMOUNT-OSA); verifica l’indicazione e la rimborsabilità in Italia (AIFA).");
      if(sev>=2)plan.push("Se la PAP fallisce o non è tollerata: valuta l’invio per <b>stimolazione del nervo ipoglosso</b> (criteri di etichetta: AHI 15–65 e BMI non elevato, con valutazione delle vie aeree) o la chirurgia delle vie aeree (VA/DoD 2025).");
      if(sev>=1&&sleepy)plan.push("Sonnolenza residua nonostante PAP ben usata: cerca prima altre cause (sonno insufficiente, altri disturbi del sonno, depressione, farmaci) e solo dopo valuta farmaci per la sonnolenza.");
    }
    o.push(blk("info","Gestione consigliata",ul(plan)));
    if(urgent)o.push(blk("danger","Sonnolenza a rischio","Epworth ≥16 oppure sonnolenza in chi guida per lavoro o svolge attività a rischio: consiglia di non guidare se sonnolento, accelera l’inizio della terapia e rispetta la normativa sulla patente."));
  }
  /* ipoventilazione */
  const hyp=(pc!=null&&pc>45)||(hc!=null&&hc>=27&&bmi!=null&&bmi>=30);
  if(hyp)o.push(blk("danger","Sospetta ipoventilazione correlata all’obesità","PaCO2 diurna &gt;45 mmHg, oppure bicarbonati ≥27 mmol/L con obesità: esegui PSG con monitoraggio della CO2 e valuta la ventilazione non invasiva. Non avviare la sola CPAP senza questa valutazione."));
  return sum(HT,H)+o.join("");
}
function render(){const b=$("osOut");if(b)b.innerHTML=calc();}
window.Osas={mount,render,calc};
})();
