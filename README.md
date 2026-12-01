# Pneumo

PWA statica single-page per l’interpretazione dell’emogasanalisi:

- **PaO2 corretta per ipocapnia** (formula di Mays, solo con PaCO2 < 40 mmHg)
- **Rapporto P/F** con classificazione Berlin e **gradiente A-a** (R 0,8 · PB 760)
- **Compenso acido-base atteso** per i quattro disturbi primari: acidosi metabolica (1,2 mmHg di PaCO2 per mEq/L di HCO3⁻, equivalente a Winter), alcalosi metabolica (0,7), acidosi respiratoria (acuta +1, cronica +3,5 mEq/L di HCO3⁻ ogni 10 mmHg di PaCO2) e alcalosi respiratoria (acuta −2, cronica −5), con i limiti di compenso. Modalità Auto (classifica acuta, cronica, intermedia o disturbo misto), Acuto o Cronico; mostra solo la regola del disturbo in corso e controlla la coerenza con Henderson-Hasselbalch
- **Mappa di Davenport interattiva** (trascinamento touch/mouse + frecce da tastiera)
- **Archivio casi** in localStorage: crea/aggiorna/duplica/elimina con undo, ricerca, filtri, ordinamenti, viste salvate, riordino drag, selezione multipla, export/import JSON
- **PWA installabile**: manifest, icone PNG incluse, service worker con cache offline, tema chiaro/scuro

> Strumento di supporto didattico: non sostituisce il giudizio clinico.

## Struttura (v1.7)

Quattro aree in alto, una scheda alla volta:

- **Reparto**: **Emogas** (referto, Cosa fare, Acido-base (mappa di Davenport e formule restano nel codice ma sono nascoste)), **Polmonite** (CAP, HAP, VAP: terapia empirica e mirata), **Casi** (archivio).
- **Ambulatorio**: **BPCO** (GOLD 2027) e **Asma** (GINA 2026).
- **Strumenti**: **Calcolatori** (Henderson-Hasselbalch, PaO2 e SpO2 attese per età, CURB-65, PSI/PORT, qSOFA, Wells, PERC, sPESI, ROX, PBW/volume corrente, BODE, 6MWT, Light, eGFR, BMI, pack-years), **Do Not Crush** (ricerca tra 1.246 confezioni: si possono frantumare o aprire?), **Note** e **Foto e video**.
- **Rubrica**: numeri interni dei reparti.

Note, foto, video e rubrica restano **solo sul dispositivo** (IndexedDB e localStorage del browser): non passano da alcun server e non fanno parte del repository. Non sono cifrati: non salvare dati che identifichino pazienti. Se si cancellano i dati del sito dal browser vanno persi, quindi usare ogni tanto il backup (.zip) nella sezione Foto e video.

Strumento di studio e consultazione: non sostituisce il giudizio clinico né i protocolli locali.

## Fonti

Do Not Crush List FVG (Rete Cure Sicure FVG, v. n. 1 del 22/02/2019) e Raccomandazione n. 19 del Ministero della Salute (ottobre 2019) per la sezione Do Not Crush; GOLD Report 2027 (e Pocket Guide 2026 per la prima verifica); GINA 2026; BTS 2017 (ossigeno); ATS/IDSA 2019 e aggiornamento ATS 2025 (CAP); IDSA/ATS 2016 e ERS/ESICM/ESCMID/ALAT 2017 (HAP/VAP); IDSA 2024 (Gram-negativi resistenti); SCCM 2024 (corticosteroidi); libro di emogasanalisi (Sgambato) e newsletter SIMYoung 2023 per le formule acido-base; per i calcolatori: Lim 2003, Fine 1997, Wells 2000, Jiménez 2010, Roca 2019, Celli 2004, Enright & Sherrill 1998, Light 1972, Inker 2021, ARDS Network 2000. Dosi antibiotiche per adulti con funzione renale normale. Flussi Venturi e parametri NIV di partenza sono schemi di riferimento: vale il protocollo locale.

## Sviluppo locale (Node ≥ 18, zero dipendenze)

```bash
npm run build   # genera le icone PNG in public/
npm run dev     # http://localhost:3000
```

## Deploy: GitHub → Vercel

1. Crea un repo vuoto su GitHub (es. `emogas-lab`), poi:

```bash
git init
git add .
git commit -m "Pneumo v1.2.0"
git branch -M main
git remote add origin https://github.com/<utente>/emogas-lab.git
git push -u origin main
```

2. Su [vercel.com/new](https://vercel.com/new) importa il repo.
   `vercel.json` imposta già tutto: framework **Other**, build `npm run build`, output `public`.
3. Deploy. L’URL `https://…vercel.app` è subito installabile come app (Chrome → “Installa”, Safari iOS → Condividi → “Aggiungi a Home”).

Le icone PNG sono già incluse in `public/`; `npm run build` le rigenera se modifichi `scripts/generate-icons.mjs`.

## Note PWA

- Il service worker (`public/sw.js`) precachea la shell e serve l’app offline; le navigazioni sono network-first con fallback cache.
- Per aggiornare la versione cache modifica `VERSION` in `public/sw.js`.
- Manifest e icone usano percorsi relativi: l’app funziona anche sottoposta a un sottopath.

## Fonti cliniche

UpToDate (acid-base disorders); StatPearls/NCBI; LITFL; Narins & Emmett, *Medicine* 1983; Berlin Definition, *JAMA* 2012; GOLD Report 2027; GINA Report 2026; BTS Guideline for oxygen use in adults (2017); ERS Clinical Practice Guidelines (NIV/HFNC).

## Licenza

MIT.
