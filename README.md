# Pneumo

PWA statica single-page per l’interpretazione dell’emogasanalisi:

- **PaO2 corretta per ipocapnia** (formula di Mays, solo con PaCO2 < 40 mmHg)
- **Rapporto P/F** con classificazione Berlin e **gradiente A-a** (R 0,8 · PB 760)
- **Compenso acido-base atteso**: Winter, 0,7 per l’alcalosi metabolica, regole 1/2/4/4 per i disturbi respiratori acuti/cronici, rilevazione disturbo misto
- **Mappa di Davenport interattiva** (trascinamento touch/mouse + frecce da tastiera)
- **Archivio casi** in localStorage: crea/aggiorna/duplica/elimina con undo, ricerca, filtri, ordinamenti, viste salvate, riordino drag, selezione multipla, export/import JSON
- **PWA installabile**: manifest, icone PNG incluse, service worker con cache offline, tema chiaro/scuro

> Strumento di supporto didattico: non sostituisce il giudizio clinico.

## Struttura

```
public/            # sito servito (index.html, manifest, sw, icone)
scripts/           # build icone PNG + server statico di sviluppo
vercel.json        # configurazione deploy Vercel
```

## Sezioni

- **Reparto**: Referto, **Cosa fare** (target SpO2, dispositivi O₂, NIV/alto flusso dai valori emogas, contesto BPCO riacutizzata o asma acuta, gap anionico, delta/delta, lattato), Acido-base, Mappa, Archivio.
- **Ambulatorio**: **BPCO** (GOLD 2026) e **Asma** (GINA 2026), a schede.
- **Rubrica**: numeri interni dei reparti, salvati solo sul dispositivo (esporta/importa JSON).

Strumento di studio e consultazione: non sostituisce il giudizio clinico né i protocolli locali. Non inserire dati identificativi dei pazienti.

## Fonti verificate

GOLD Pocket Guide 2026 (Fig. 3.7–3.12, 3.18, 4.2–4.10); GINA 2026 (Box 4-4, 4-6, 4-7, 9-2 e testo); BTS 2017 (ossigeno); libro di emogasanalisi (Sgambato) e newsletter SIMYoung 2023 per le formule acido-base. Flussi Venturi e parametri NIV di partenza: schema di riferimento, vale il protocollo locale.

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

UpToDate (acid-base disorders); StatPearls/NCBI; LITFL; Narins & Emmett, *Medicine* 1983; Berlin Definition, *JAMA* 2012; GOLD Report 2026; GINA Report 2026; BTS Guideline for oxygen use in adults (2017); ERS Clinical Practice Guidelines (NIV/HFNC).

## Licenza

MIT.
