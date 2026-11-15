"use strict";
/* EmoGas Lab · moduli clinici (Reparto: terapia respiratoria · Ambulatorio: BPCO/asma · Rubrica)
   Supporto allo studio: non sostituisce giudizio clinico né protocolli locali. Nessun dato paziente identificativo. */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=id=>{const el=$(id);if(!el)return null;const v=parseFloat(String(el.value).replace(",","."));return isFinite(v)?v:null;};
const chk=id=>!!($(id)&&$(id).checked);
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const blk=(tone,title,body)=>`<div class="rx t-${tone}"><b>${title}</b>${body?`<div>${body}</div>`:""}</div>`;
const ul=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;
const field=(id,label,ph,step)=>`<div><label for="${id}">${label}</label><input id="${id}" type="number" inputmode="decimal" step="${step||"any"}" placeholder="${ph||""}"></div>`;
const cb=(id,label)=>`<label class="cbx"><input type="checkbox" id="${id}"> ${label}</label>`;
const DISC=`<div class="disc">Supporto allo studio e alla consultazione: non sostituisce il giudizio clinico né i protocolli del tuo ospedale. Non inserire dati identificativi dei pazienti.</div>`;

/* ================= REPARTO · TERAPIA RESPIRATORIA DA EMOGAS ================= */
function therapy(){
  const s=state.inputs,{ph,paco2,pao2,hco3}=s,spo2=num("tx-spo2"),fr=num("tx-fr");
  const risk=chk("tx-risk"),crit=chk("tx-crit"),out=[];
  if(paco2==null||pao2==null)return blk("mut","Dati insufficienti","Inserisci almeno PaCO2 e PaO2 nel referto (e il pH per valutare l’acidosi).");
  const hyper=paco2>45,hypox=pao2<60,acid=ph!=null&&ph<7.35,atRisk=risk||hyper;
  const lo=atRisk?88:94,hi=atRisk?92:98;
  /* 1. quadro */
  let q,qt;
  if(hyper&&hypox){q="Insufficienza respiratoria ipossiemica-ipercapnica (tipo 2)";qt="danger";}
  else if(hyper){q="Ipercapnia con PaO2 ≥60 mmHg";qt="warn";}
  else if(hypox){q="Insufficienza respiratoria ipossiemica (tipo 1)";qt="danger";}
  else{q="PaO2 ≥60 e PaCO2 ≤45: nessuna insufficienza respiratoria agli scambi";qt="ok";}
  let qb="";
  if(hyper){
    if(ph==null)qb="Senza pH non distinguo acuta da cronica compensata.";
    else if(acid)qb=`Acidosi respiratoria (pH ${ph}): acuta o acuta su cronica${hco3!=null&&hco3>=30?" (HCO3⁻ elevato: componente cronica probabile)":""}.`;
    else qb="pH ≥7,35: ipercapnia compensata (cronica) o fase precoce.";
  }
  out.push(blk(qt,q,qb));
  /* 2. target */
  out.push(blk("info",`Target SpO2 ${lo}–${hi}%`,atRisk?"Paziente con o a rischio di ipercapnia (BPCO severa, obesità-ipoventilazione, neuromuscolare, parete toracica): ossigeno controllato, mai alte concentrazioni (BTS 2017; GOLD 2026).":"Paziente non a rischio di insufficienza ventilatoria (BTS 2017). Se critico: reservoir 15 L/min in attesa dell’emogas, poi titola."));
  /* 3. scenario */
  const fr30=fr!=null&&fr>30;
  if(hyper&&acid){
    if(ph<7.25)out.push(blk("danger","pH <7,25: area monitorata / terapia intensiva",ul([
      "Chiama subito il rianimatore/UTIR. NIV al primo livello se non controindicata e paziente collaborante, ma ad alto rischio di fallimento: pronto a intubare.",
      "Intubazione se: arresto respiratorio o cardiaco, coscienza ridotta, ipossiemia grave persistente nonostante HFNC o NIV, intolleranza a HFNC/NIV (GOLD 2026, Fig. 4.9)."]))); 
    out.push(blk("danger","NIV (ventilazione non invasiva)",ul([
      "Indicazione: acidosi respiratoria pH <7,35 con PaCO2 >45 mmHg che persiste dopo ossigeno controllato e terapia medica ottimale (~1 h). Non ritardare se peggiora. GOLD 2026 la indica come primo livello nell’insufficienza respiratoria acuta.",
      "Impostazioni di partenza tipiche: EPAP 4–5 cmH2O, IPAP 10–15 cmH2O poi titola su volume corrente, comfort e pH (protocollo locale prevale). FiO2 per SpO2 88–92%.",
      "Ripeti l’emogas a 1–2 h: miglioramento di pH, PaCO2 e FR predice il successo. Nessun miglioramento o pH in calo → terapia intensiva/intubazione.",
      "Svezzamento: sospendi quando tollera ≥4 h di respiro spontaneo (GOLD 2026)."])));
    out.push(blk("warn","Alto flusso nasale (HFNC) come alternativa",ul([
      "Indicato se ipossiemia persistente, NIV non tollerata o controindicata, svezzamento dopo NIV (GOLD 2026, Fig. 4.7). Flusso 30–60 L/min, FiO2 per SpO2 88–92%.",
      "Nell’ipercapnia con acidosi le linee guida ERS preferiscono la NIV all’HFNC, salvo controindicazioni."])));
    out.push(blk("info","Mentre prepari la NIV",ul(["Ossigeno controllato: Venturi 24–28% o occhialini 1–2 L/min, target 88–92%.","Se BPCO riacutizzata: broncodilatatori SABA+SAMA (nebulizzatore guidato ad aria se ipercapnico, ossigeno separato con occhialini).","Steroide sistemico e antibiotico se indicati dal quadro (Rx torace per escludere polmonite/pneumotorace)."])));
  }else if(hyper){
    out.push(blk("warn","Ipercapnia senza acidosi",ul([
      "Ossigeno controllato: Venturi 24% (2–3 L/min) o 28% (4 L/min), oppure occhialini 1–2 L/min. Target 88–92%.",
      "Ripeti l’emogas dopo 30–60 min e a ogni aumento di FiO2; sorveglia sonnolenza (narcosi da CO2).",
      "Se evolve in acidosi (pH <7,35) → NIV."])));
  }else if(hypox){
    const lv=atRisk;
    out.push(blk("danger",lv?"Ipossiemia in paziente a rischio ipercapnia":"Ipossiemia: scala dei dispositivi",lv?ul([
      "Venturi 24% (2–3 L/min) → 28% (4 L/min) o occhialini 1–2 L/min; sali di un gradino solo se SpO2 <88%.",
      "Emogas entro 1 h da ogni aumento di ossigeno. Mai alte concentrazioni."]):ul([
      "SpO2 <85%: reservoir 15 L/min, poi riduci a target 94–98% (BTS 2017).",
      "SpO2 ≥85%: occhialini 2–6 L/min oppure maschera semplice 5–10 L/min; se non basta Venturi 35–40% o reservoir.",
      "Target non raggiunto o lavoro respiratorio elevato: alto flusso nasale (ERS la suggerisce rispetto all’ossigeno convenzionale nell’insufficienza respiratoria ipossiemica acuta); valuta CPAP/NIV in ambiente monitorato; se persiste → terapia intensiva."]))); 
    const pf=compute(s,state.dur).oxy.pf;
    if(pf!=null&&pf<200)out.push(blk("danger",`P/F ${Math.round(pf)}: ipossiemia importante`,"Ambiente ad alta intensità di cura; cerca la causa (polmonite, edema, embolia, ARDS) e valuta precocemente il supporto avanzato."));
  }else{
    out.push(blk("ok","Nessuna indicazione a ossigeno dagli scambi","Non dare ossigeno a pazienti non ipossiemici. Se la SpO2 è fuori target controlla sensore e perfusione periferica; considera metaemoglobina e carbossiemoglobina."));
  }
  /* 4. titolazione su SpO2 */
  if(spo2!=null){
    if(spo2<lo)out.push(blk("warn",`SpO2 ${spo2}% sotto target`,`Sali di un gradino (${atRisk?"24→28% Venturi o occhialini +1 L/min":"più flusso o dispositivo successivo"}) e ricontrolla.`));
    else if(spo2>hi)out.push(blk("warn",`SpO2 ${spo2}% sopra target`,atRisk?"Riduci l’ossigeno: rischio di aumento della PaCO2.":"Riduci l’ossigeno: l’iperossia non serve e può nuocere."));
    else out.push(blk("ok",`SpO2 ${spo2}% nel target`,"Mantieni e rivaluta."));
  }
  if(fr30)out.push(blk("warn","FR >30","Se usi Venturi alza il flusso (24% → 3 L/min, 28% → 6 L/min, 35% → 12 L/min, 40% → 15 L/min) per mantenere il flusso totale."));
  if(crit)out.push(blk("danger","Paziente critico","Reservoir 15 L/min subito senza attendere l’emogas, chiama il medico di guardia/rianimatore; poi titola sul target."));
  const m=state.inputs.ph!=null&&state.inputs.hco3!=null?compute(state.inputs,state.dur).ab:null;
  if(m&&m.primary&&m.primary.includes("metabolica")&&!hyper)out.push(blk("info","Disturbo metabolico","L’ossigeno non lo corregge: tratta la causa e verifica che il compenso respiratorio sia adeguato."));
  return out.join("");
}
function renderTherapy(){const b=$("txOut");if(b)b.innerHTML=therapy();}

const DEV=`<details><summary>Dispositivi di ossigeno: flussi e FiO2 indicative</summary><div class="tw"><table><tr><th>Dispositivo</th><th>Flusso</th><th>FiO2 indicativa</th><th>Uso</th></tr>
<tr><td>Occhialini nasali</td><td>1 · 2 · 3 L/min</td><td>≈25 · 29 · 33%</td><td>Variabile con FR. >4 L/min scomodo (secca le mucose)</td></tr>
<tr><td>Venturi blu</td><td>2 L/min (3 se FR>30)</td><td>24%</td><td>Ipercapnia / a rischio</td></tr>
<tr><td>Venturi bianca</td><td>4 L/min (6)</td><td>28%</td><td>Ipercapnia / a rischio</td></tr>
<tr><td>Venturi gialla</td><td>8 L/min (12)</td><td>35%</td><td>Titolazione</td></tr>
<tr><td>Venturi rossa</td><td>10 L/min (15)</td><td>40%</td><td>Titolazione</td></tr>
<tr><td>Venturi verde</td><td>15 L/min</td><td>60%</td><td>Se non basta, reservoir</td></tr>
<tr><td>Maschera semplice</td><td>5–10 L/min</td><td>≈40–60%</td><td>Mai &lt;5 L/min (rebreathing)</td></tr>
<tr><td>Reservoir (non-rebreather)</td><td>10–15 L/min</td><td>≈60–90%</td><td>Critici, SpO2 &lt;85%</td></tr>
<tr><td>Alto flusso nasale</td><td>30–60 L/min</td><td>21–100% titrata</td><td>Ipossiemia persistente; NIV non tollerata</td></tr></table></div>
<div class="src">Fonti: BTS 2017 (ossigeno in ambito ospedaliero ed emergenza); GOLD 2026 Fig. 4.6–4.9; ERS. Flussi Venturi da schema di riferimento: vale l’etichetta del dispositivo dell’ospedale.</div></details>`;

/* ================= AMBULATORIO · BPCO (GOLD 2026) ================= */
function copd(){
  const r=num("cp-r"),f=num("cp-f"),mm=num("cp-mm"),cat=num("cp-cat"),exm=num("cp-exm")||0,exs=num("cp-exs")||0,eos=num("cp-eos"),pao2=num("cp-pao2"),th=$("cp-th").value;
  const asma=chk("cp-asma"),bc=chk("cp-bc"),pna=chk("cp-pna"),exf=chk("cp-exf"),cor=chk("cp-cor"),o=[];
  if(r==null)return blk("mut","Dati insufficienti","Inserisci almeno FEV1/FVC post-broncodilatatore.");
  /* diagnosi e grado */
  if(r>=0.70){
    o.push(blk("ok","Rapporto ≥0,70: BPCO non confermata",ul(["Con sintomi e FEV1 <80% teorico con rapporto ≥0,70: pattern PRISm; segui nel tempo.","Escludi altre cause (asma, bronchiectasie, cardiopatia, obesità, deconditioning). Spirometria sempre post-broncodilatatore."])));
    return o.join("");
  }
  let g="—";
  if(f!=null)g=f>=80?"GOLD 1 (lieve)":f>=50?"GOLD 2 (moderato)":f>=30?"GOLD 3 (grave)":"GOLD 4 (molto grave)";
  o.push(blk("danger","Ostruzione persistente confermata (FEV1/FVC post-BD <0,70)",`Grado di ostruzione: <b>${g}</b>${f!=null?` (FEV1 ${f}% teorico)`:""}. Valuta anche enfisema/bronchiectasie alla TC se indicato.`));
  /* gruppo ABE 2026 */
  const ex=exm+exs,sym=(mm!=null&&mm>=2)||(cat!=null&&cat>=10);
  const grp=ex>=1?"E":sym?"B":"A";
  o.push(blk(grp==="E"?"danger":grp==="B"?"warn":"ok",`Gruppo GOLD ${grp}`,grp==="E"?"≥1 riacutizzazione moderata o grave nell’ultimo anno (soglia abbassata in GOLD 2026: anche una sola moderata).":grp==="B"?"Nessuna riacutizzazione, ma mMRC ≥2 o CAT ≥10.":"Nessuna riacutizzazione, mMRC 0–1 e CAT <10."));
  /* ICS */
  let ics="Indicazione all’ICS: ";
  if(asma||(eos!=null&&eos>=300))ics+="<b>favorevole</b> ("+(asma?"storia di asma":"")+(asma&&eos>=300?", ":"")+(eos>=300?`eosinofili ${eos}/µL ≥300`:"")+")";
  else if(eos!=null&&eos<100)ics+="<b>sfavorevole</b> (eosinofili &lt;100/µL)";
  else if(eos!=null)ics+=`intermedia (eosinofili ${eos}/µL)`;
  else ics+="serve la conta degli eosinofili";
  if(pna)ics+=". Polmoniti ricorrenti: sfavorevoli all’ICS";
  /* terapia */
  const t=[];
  if(th==="none"){
    t.push(grp==="A"?"Un broncodilatatore (a breve o lunga durata).":grp==="B"?"<b>LABA+LAMA</b> (meglio della monoterapia).":"<b>LABA+LAMA</b>. Se eosinofili ≥300/µL o asma: considera LABA+LAMA+ICS.");
  }else{
    if(ex>=1){
      if(th==="lama"||th==="laba")t.push("Riacutizzazione: passa a <b>LABA+LAMA</b>"+((eos!=null&&eos>=300)||asma?"; con eosinofili ≥300 o asma considera la triplice.":"."));
      else if(th==="labalama"){
        if(eos==null)t.push("Riacutizzazioni su LABA+LAMA: serve la conta eosinofili per scegliere.");
        else if(eos>=100)t.push("Riacutizzazioni su LABA+LAMA con eosinofili ≥100/µL: <b>LABA+LAMA+ICS</b> (triplice).");
        else t.push("Riacutizzazioni su LABA+LAMA con eosinofili &lt;100/µL: ICS poco utile. Considera <b>roflumilast</b> (FEV1 &lt;50% + bronchite cronica) o <b>azitromicina</b> (preferibilmente ex fumatori).");
      }else if(th==="labaics")t.push("Riacutizzazioni su LABA+ICS: passa a <b>LABA+LAMA+ICS</b> (GOLD Fig. 3.12).");
      else{
        t.push("Ancora riacutizzazioni in triplice:");
        t.push("eosinofili ≥300/µL + bronchite cronica (ex fumatore): considera <b>biologico</b> — dupilumab; <b>mepolizumab</b> aggiunto in GOLD 2026 (eosinofili ≥300 nonostante triplice). Verifica indicazione e rimborso AIFA.");
        t.push("Altrimenti roflumilast (FEV1 &lt;50% + bronchite cronica) o azitromicina (ex fumatori). Cerca bronchiectasie e reflusso.");
        t.push("Se polmoniti e eosinofili &lt;100: valuta di sospendere l’ICS.");
      }
    }else if(sym){
      if(th==="lama"||th==="laba")t.push("Dispnea persistente in monoterapia: passa a <b>LABA+LAMA</b>.");
      else if(th==="labaics")t.push(asma||(eos!=null&&eos>=300)?"Dispnea su LABA+ICS: passa a LABA+LAMA+ICS.":"Dispnea su LABA+ICS senza indicazione all’ICS: passa a LABA+LAMA.");
      else t.push("Dispnea persistente nonostante doppia/tripla terapia: non escalare per la sola dispnea. Controlla tecnica inalatoria e aderenza, cambia device, riabilitazione respiratoria, cerca altre cause (cuore, anemia, ipertensione polmonare, deconditioning).");
    }else t.push("<b>Bassa attività di malattia</b> (nessuna riacutizzazione, sintomi sotto soglia): mantieni la terapia e rivaluta a 3–6 mesi. Se in triplice senza indicazione all’ICS, valuta de-escalation.");
  }
  o.push(blk("info",th==="none"?"Terapia iniziale":"Terapia di follow-up",ul(t)+((grp==="E"||th!=="none")?`<div>${ics}.</div>`:"")));
  /* sempre */
  o.push(blk("mut","Per tutti i pazienti",ul(["Cessazione del fumo (con supporto farmacologico) e riduzione dell’esposizione.","Vaccinazioni: influenza, COVID-19, pneumococco, pertosse (Tdap), zoster e RSV (raccomandazioni RSV aggiornate in GOLD 2026).","Riabilitazione respiratoria (soprattutto dopo una riacutizzazione), attività fisica, controllo della tecnica inalatoria, piano d’azione scritto."])));
  /* ossigeno e NIV domiciliare */
  if(pao2!=null){
    const ltot=pao2<=55||(pao2<=59&&cor);
    o.push(blk(ltot?"warn":"ok",ltot?"Ossigenoterapia a lungo termine: indicata":"Ossigenoterapia a lungo termine: non indicata",ltot?"PaO2 a riposo ≤55 mmHg (o 56–59 con cuore polmonare/policitemia). Obiettivo SpO2 ≥90% (GOLD Fig. 3.18). Misura in fase stabile, in aria ambiente, e conferma su due determinazioni.":"PaO2 a riposo &gt;59 mmHg, o 56–59 senza cuore polmonare/policitemia. Valuta ossigeno da sforzo/notturno se desatura."));
  }
  o.push(blk("mut","NIV domiciliare","In pazienti selezionati con ipercapnia diurna marcata e ricovero recente (GOLD 2026). Invio a centro di ventilazione."));
  if(asma)o.push(blk("warn","Asma e BPCO insieme","Se coesistono, il trattamento deve contenere un ICS: non LABA e LAMA da soli (GINA 2026, cap. 7)."));
  return o.join("");
}

/* ================= AMBULATORIO · ASMA (GINA 2026) ================= */
function asthma(){
  const st=parseInt($("as-st").value,10),tk=$("as-tk").value,fev=num("as-fev"),eos=num("as-eos"),feno=num("as-feno"),ocs=num("as-ocs")||0,dx=$("as-dx").value;
  const sc=["as-c1","as-c2","as-c3","as-c4"].filter(chk).length,atop=chk("as-atop"),fum=chk("as-fum"),o=[];
  const T1=["—","ICS-formoterolo a basso dosaggio <b>al bisogno</b> (dose di sollievo e prevenzione)","ICS-formoterolo a basso dosaggio <b>al bisogno</b>","ICS-formoterolo basso dosaggio in <b>MART</b> (mantenimento + sollievo)","ICS-formoterolo dose media in <b>MART</b>","Step 4 + <b>LAMA</b>; invio a centro asma grave per fenotipizzazione ± <b>biologico</b>"];
  const T2=["—","ICS basso dosaggio ogni volta che si usa il SABA","ICS basso dosaggio quotidiano + SABA al bisogno","ICS-LABA basso dosaggio + SABA al bisogno","ICS-LABA dose media/alta + SABA al bisogno","Step 4 + <b>LAMA</b>; invio a centro asma grave per fenotipizzazione ± <b>biologico</b>"];
  const T=tk==="1"?T1:T2;
  /* diagnosi */
  if(dx==="no")o.push(blk("warn","Conferma obiettiva prima di trattare (GINA 2026)",ul(["Sintomi variabili + limitazione variabile al flusso aereo, ideale prima di iniziare l’ICS (dopo l’ICS la variabilità si riduce).","Reversibilità: aumento di FEV1 ≥12% e ≥200 mL dopo broncodilatatore (soglia del 10% del teorico abbandonata).","Altri criteri: variabilità del PEF &gt;10%; aumento FEV1 ≥12% e ≥200 mL dopo 4 settimane di ICS; broncoprovocazione positiva.","Se spirometria normale con sintomi: PEF seriato o broncoprovocazione."])));
  else o.push(blk("ok","Diagnosi confermata","Limitazione variabile al flusso aereo documentata."));
  if(fum)o.push(blk("warn","Fumatore o ex fumatore","Se FEV1/FVC post-BD &lt;0,70 persistente valuta asma + BPCO. Tratta con ICS (non solo broncodilatatori) e segui GOLD per la parte BPCO."));
  /* controllo e step */
  const ctl=sc===0?"ben controllata":sc<=2?"parzialmente controllata":"non controllata";
  o.push(blk(sc===0?"ok":sc<=2?"warn":"danger",`Asma ${ctl}`,`Sintomi: ${sc}/4 (sintomi diurni &gt;2/sett, risvegli notturni, sollievo &gt;2/sett, limitazione attività).${ocs>=1?` ≥1 ciclo di steroide orale nell’ultimo anno: fattore di rischio di riacutizzazione.`:""}`));
  let adv=[];
  if(st===0){
    const s0=(sc>=3||ocs>=1)?3:sc>=1?2:1;
    adv.push(`<b>Inizio terapia (Track ${tk}, Step ${s0}${s0===3?"; valuta Step 4 se molto sintomatico":""})</b>: ${T[s0]}`);
  }else if(sc===0&&ocs===0){
    adv.push(`<b>Mantieni Step ${st}</b>: ${T[st]}`);
    adv.push("Dopo ~3 mesi di buon controllo valuta lo <b>step-down</b> alla dose minima efficace, ma <b>non sospendere mai l’ICS</b>.");
  }else{
    const nx=Math.min(5,st+1);
    adv.push("Prima di aumentare: tecnica inalatoria, aderenza, trigger/comorbidità (rinite, reflusso, obesità, fumo, farmaci).");
    adv.push(st>=5?`Già in Step 5: invio a centro asma grave.`:`<b>Step-up a Step ${nx}</b>: ${T[nx]}`);
  }
  adv.push("Mai SABA da solo: aumenta il rischio di riacutizzazioni gravi e morte. Nel Track 1 il sollievo è l’ICS-formoterolo.");
  o.push(blk("info","Terapia consigliata",ul(adv)));
  /* grave / biologici */
  if(st>=4||ocs>=2){
    const t2=(eos!=null&&eos>=150)||(feno!=null&&feno>=25);
    const b=["Verifica prima di parlare di asma grave: diagnosi corretta, tecnica, aderenza, comorbidità.",t2?"Biomarcatori di tipo 2 presenti (eosinofili ≥150/µL o FeNO ≥25 ppb): anti-IL5/5R, anti-IL4Rα o anti-TSLP.":"Biomarcatori di tipo 2 non documentati: ripeti eosinofili e FeNO (idealmente fuori da steroide orale).",atop?"Allergia sensibilizzante: valuta anti-IgE.":"","GINA 2026 inserisce nuove opzioni (depemokimab ogni 26 settimane, anti-IgE biosimilare). Verifica indicazioni e rimborso AIFA."].filter(Boolean);
    o.push(blk("warn","Asma grave / difficile da trattare",ul(b)));
  }
  if(fev!=null&&fev<60)o.push(blk("warn",`FEV1 ${fev}% teorico`,"Funzione ridotta: rischio più alto di riacutizzazioni; rivaluta dopo trattamento ottimale e considera TC torace/ABPA se persiste."));
  o.push(`<div class="src">Linee guida adulti e adolescenti ≥12 anni. Per 6–11 anni vedi GINA. Dosi e prodotti disponibili in Italia: verifica scheda tecnica.</div>`);
  return o.join("");
}

/* ================= RUBRICA ================= */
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
function exportRub(){
  const b=new Blob([JSON.stringify(rub,null,2)],{type:"application/json"}),a=document.createElement("a");
  a.href=URL.createObjectURL(b);a.download="rubrica-emogas.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function importRub(file){
  const fr=new FileReader();fr.onload=()=>{try{const d=JSON.parse(fr.result);if(!Array.isArray(d))throw 0;
    d.forEach(x=>{if(x&&x.n&&x.t&&!rub.some(r=>r.n===x.n&&r.t===x.t))rub.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),n:String(x.n),w:String(x.w||""),t:String(x.t),o:String(x.o||"")});});
    store.set(RK,rub);renderRub();}catch(e){alert("File non valido.");}};fr.readAsText(file);
}

/* ================= MARKUP ================= */
function build(){
  $("terapia").innerHTML=`<div class="card reveal" style="margin-top:16px"><h2><span class="tag">Reparto</span> Terapia respiratoria dai valori emogas</h2><div class="sub">Usa il referto inserito in alto. Aggiungi il contesto clinico: la scelta di target, dispositivo e supporto ventilatorio si aggiorna in tempo reale.</div>
  <div class="row">${field("tx-spo2","SpO2 attuale (%) — opzionale","92")}${field("tx-fr","FR (atti/min) — opzionale","18")}</div>
  ${cb("tx-risk","Rischio di ipercapnia (BPCO severa, obesità-ipoventilazione, neuromuscolare, parete toracica)")}
  ${cb("tx-crit","Paziente critico / instabile")}
  <div id="txOut" style="margin-top:12px"></div>${DEV}${DISC}</div>`;
  const opt=a=>a.map(([v,l])=>`<option value="${v}">${l}</option>`).join("");
  $("ambulatorio").innerHTML=`<div class="grid two" style="margin-top:16px">
  <div class="card reveal"><h2><span class="tag">Ambulatorio</span> BPCO · GOLD 2026</h2><div class="sub">Diagnosi, gruppo ABE e terapia iniziale o di follow-up in base al paziente.</div>
   <div class="row">${field("cp-r","FEV1/FVC post-BD","0.62","0.01")}${field("cp-f","FEV1 post-BD (% teorico)","55")}</div>
   <div class="row"><div><label for="cp-mm">mMRC</label><select id="cp-mm">${opt([["","—"],[0,"0"],[1,"1"],[2,"2"],[3,"3"],[4,"4"]])}</select></div>${field("cp-cat","CAT (0–40)","12")}</div>
   <div class="row">${field("cp-exm","Riacutiz. moderate ultimo anno","0")}${field("cp-exs","Riacutiz. con ricovero","0")}</div>
   <div class="row">${field("cp-eos","Eosinofili (/µL)","200")}${field("cp-pao2","PaO2 a riposo stabile (mmHg)","60")}</div>
   <label for="cp-th">Terapia di mantenimento attuale</label><select id="cp-th">${opt([["none","Nessuna (paziente naïve)"],["laba","LABA"],["lama","LAMA"],["labalama","LABA+LAMA"],["labaics","LABA+ICS"],["triple","LABA+LAMA+ICS"]])}</select>
   ${cb("cp-asma","Storia di asma / atopia")}${cb("cp-bc","Bronchite cronica")}${cb("cp-pna","Polmoniti ricorrenti")}${cb("cp-exf","Ex fumatore")}${cb("cp-cor","Cuore polmonare / policitemia")}
   <div id="cpOut" style="margin-top:12px"></div><div class="src">Fonte: GOLD 2026 (Fig. 2.13, 3.8–3.12, 3.18, 4.7–4.9). Le soglie degli eosinofili per l’ICS vanno riverificate sulla Fig. 3.9–3.10 del report.</div></div>
  <div class="card reveal"><h2><span class="tag">Ambulatorio</span> Asma · GINA 2026</h2><div class="sub">Adulti e adolescenti ≥12 anni: diagnosi, controllo e step terapeutico.</div>
   <label for="as-dx">Diagnosi</label><select id="as-dx">${opt([["no","Non ancora confermata con test"],["si","Confermata (limitazione variabile)"]])}</select>
   <div class="row"><div><label for="as-st">Step attuale</label><select id="as-st">${opt([[0,"Nessun trattamento"],[1,"Step 1"],[2,"Step 2"],[3,"Step 3"],[4,"Step 4"],[5,"Step 5"]])}</select></div><div><label for="as-tk">Track</label><select id="as-tk">${opt([["1","Track 1 · ICS-formoterolo"],["2","Track 2 · SABA al bisogno"]])}</select></div></div>
   <label>Controllo, ultime 4 settimane</label>${cb("as-c1","Sintomi diurni &gt;2 volte/settimana")}${cb("as-c2","Risvegli notturni")}${cb("as-c3","Sollievo &gt;2 volte/settimana")}${cb("as-c4","Limitazione delle attività")}
   <div class="row">${field("as-ocs","Cicli di steroide orale ultimo anno","0")}${field("as-fev","FEV1 (% teorico)","80")}</div>
   <div class="row">${field("as-eos","Eosinofili (/µL)","250")}${field("as-feno","FeNO (ppb)","30")}</div>
   ${cb("as-atop","Allergia sensibilizzante")}${cb("as-fum","Fumatore o ex fumatore")}
   <div id="asOut" style="margin-top:12px"></div></div></div>${DISC}`;
  $("rubrica").innerHTML=`<div class="card reveal" style="margin-top:16px"><h2><span class="tag">Rubrica</span> Numeri utili del reparto</h2><div class="sub">Salvata solo su questo dispositivo. Tocca il numero per chiamare. Non inserire dati dei pazienti.</div>
   <div class="row"><div><label for="rn">Nome / servizio</label><input id="rn" type="text" placeholder="es. Guardia rianimazione"></div><div><label for="rw">Reparto</label><input id="rw" type="text" placeholder="es. Terapia intensiva"></div></div>
   <div class="row"><div><label for="rt">Telefono / interno</label><input id="rt" type="text" inputmode="tel" placeholder="es. 3456"></div><div><label for="ro">Note</label><input id="ro" type="text" placeholder="es. h24, solo urgenze"></div></div>
   <div class="btnrow"><button class="btn primary" id="rAdd">＋ Salva numero</button><button class="btn" id="rExp">⤓ Esporta</button><label class="btn" style="margin:0;cursor:pointer">⤒ Importa<input type="file" id="rImp" accept="application/json" hidden></label></div>
   <label for="rq">Cerca</label><input id="rq" type="search" placeholder="Nome, reparto o numero"><div id="rList"></div></div>`;
}

/* ================= AREA SWITCH ================= */
function setArea(a){
  document.querySelectorAll("[data-area]").forEach(el=>{if(el.dataset.area==="all"||!el.dataset.area.match(/^(rep|amb)$/))return;el.hidden=el.dataset.area!==a;});
  document.querySelectorAll("#areaSeg .segbtn").forEach(b=>b.classList.toggle("on",b.dataset.go===a));
  store.set("emogas-area",a);
}
function init(){
  build();
  const seg=document.createElement("div");seg.className="seg";seg.id="areaSeg";seg.setAttribute("role","group");seg.setAttribute("aria-label","Area");seg.style.cssText="margin:0;min-width:210px";
  seg.innerHTML=`<button type="button" class="segbtn" data-go="rep">Reparto</button><button type="button" class="segbtn" data-go="amb">Ambulatorio</button>`;
  const row=$("chipsRow");row.insertBefore(seg,row.firstChild);
  seg.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b){setArea(b.dataset.go);window.scrollTo(0,0);}});
  const upd=()=>{$("cpOut").innerHTML=copd();$("asOut").innerHTML=asthma();};
  document.addEventListener("input",e=>{if(e.target.closest("#terapia"))renderTherapy();if(e.target.closest("#ambulatorio"))upd();if(e.target.id==="rq")renderRub();});
  document.addEventListener("change",e=>{if(e.target.closest("#terapia"))renderTherapy();if(e.target.closest("#ambulatorio"))upd();});
  $("rAdd").addEventListener("click",addRub);$("rExp").addEventListener("click",exportRub);
  $("rImp").addEventListener("change",e=>{if(e.target.files[0])importRub(e.target.files[0]);e.target.value="";});
  $("rList").addEventListener("click",e=>{const d=e.target.closest("[data-del]");if(d&&confirm("Eliminare questo numero?")){rub=rub.filter(r=>r.id!==d.dataset.del);store.set(RK,rub);renderRub();}});
  const base=renderClinical;renderClinical=function(){base.apply(this,arguments);try{renderTherapy();}catch(e){}};
  let a=store.get("emogas-area","rep");if(location.hash==="#ambulatorio")a="amb";else if(["#ossigeno","#acido-base","#terapia","#mappa","#archivio"].includes(location.hash))a="rep";
  setArea(a);renderTherapy();upd();renderRub();
  document.querySelectorAll("#terapia .reveal,#ambulatorio .reveal,#rubrica .reveal").forEach(el=>el.classList.add("in"));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
