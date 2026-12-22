# Personal portfolio - amarsdk

Portfolio personale di Amar Sidkir costruito con Astro, TypeScript e Tailwind CSS.

Il nome del sito, il profilo Instagram personale e l’indirizzo email sono configurati in `src/lib/site.ts`. I pulsanti di contatto usano le etichette dei dizionari italiano e inglese.

## Sviluppo locale

Usa Node 24 e npm. Dalla radice del progetto esegui `npm ci`, poi `npm run astro -- dev --background`. Il comando restituisce l'indirizzo locale.

| Comando | Scopo |
| --- | --- |
| `npm run astro -- dev status` | Controlla il server |
| `npm run astro -- dev logs` | Mostra i log |
| `npm run astro -- dev stop` | Ferma il server |
| `npm run check` | Verifica i tipi e i file Astro |
| `npm run build` | Genera il sito statico in `dist/` |
| `npm run preview` | Mostra l'ultima build locale |

## Modificare il sito

- **Testi** — modifica `src/i18n/it.ts`. Quando lavori con Codex, controlla e aggiorna le traduzioni corrispondenti in `en.ts`. I testi dei progetti vivono nei rispettivi Markdown.
- **Pagine** — le route in `src/pages/` e `src/pages/en/` richiamano componenti condivisi. Le pagine progetto sono in `src/components/projects/`. Chi sono e Contattami usano ancora `Placeholder.astro`.
- **Marchio** — `src/assets/brand/mark.svg` contiene i due tracciati AS ricavati dal PNG trasparente. Conserva il viewBox 1000 × 1000, il colore `currentColor` e gli attributi `data-part="at"` e `data-part="dollar"` per l'intro. Aggiorna anche `public/favicon.svg`.
- **Tipografia** — Manrope Variable per H1 e H2, Inter Variable per testo e interfaccia. Entrambi sono serviti localmente tramite Fontsource.
- **Aspetto** — colori e misure condivise sono in `src/styles/tokens.css`. Le regole di base sono in `global.css`.

## Archivio video locale

I 22 MP4 originali dei progetti sono in `media-source/`, suddivisi per cartella. Git ignora questo archivio e Astro lo esclude dalla build. **Conserva una copia di sicurezza separata** perché un clone del repository non contiene questi file. Le immagini e i poster sono in `src/assets/projects/`. Il master dell'intro è in `media-source/logo/logo_animato.mov`. La home carica solo l'APNG del tema attivo da `public/brand/` (`logo-intro-light.png` o `logo-intro-dark.png`, 512 × 512, 30 fps).

Le copie per il web sono in `media-web/`, anch'essa esclusa da Git e dalla build. Mantengono le cartelle dei progetti e sono preparate in MP4 H.264 con audio AAC e metadati per l'avvio progressivo. Il file `manifest.json` riporta dimensioni e impronte SHA-256. Il video di prova `Altro/drdonut_edit.mp4`, già caricato su R2, non fa parte di questo lotto. Verifica che i contenuti siano destinati alla pubblicazione prima di caricare le copie.

L'intro riparte quando apri o ricarichi la home. Con l'opzione di sistema per il movimento ridotto viene mostrato il logo statico.

## Video su Cloudflare R2

Per lo sviluppo il sito usa l'indirizzo pubblico R2 riportato in `.env.example`. Per la pubblicazione collega al bucket un dominio personalizzato e imposta `PUBLIC_MEDIA_BASE_URL` sul provider prima della build. Inserisci solo l'origine HTTPS pubblica, senza percorso o credenziali. Il sito genera gli URL al momento della build.

Carica gli MP4 ottimizzati sul bucket mantenendo percorsi e nomi in minuscolo. Per ogni clip salva nel repository un poster WebP nello stesso formato del video. Puoi estrarre un fotogramma con FFmpeg e scegliere il punto di partenza con `-ss`.

```sh
ffmpeg -ss 3 -i media-web/blaki/edit_504.mp4 -frames:v 1 -vf "scale=1280:-2" -quality 88 preview.webp
```

Verifica l'immagine e spostala nella sottocartella `posters` del progetto. Per i video verticali usa `scale=-2:1280`. La build utilizza i poster locali anche quando gli archivi dei video sono assenti.

## Aggiungere un progetto

Crea un file nella cartella `src/content/projects/`. Per esempio, `studio-luce.md` genera `/projects/studio-luce` e `/en/projects/studio-luce`. Usa un nome stabile in minuscolo con trattini. Il dettaglio v1 legge il frontmatter.

```yaml
---
title: "Studio Luce"
createdAt: "2026-12-20"
order: 4
updatedAt: "2026-12-20"
period: { it: "Inizio 2025 - In corso", en: "Early 2025 - Present" }
description:
  it: "Uno studio sul colore."
  en: "A colour study."
cover:
  light: ../../assets/projects/studio-luce/cover.jpg
sections:
  - layout: pairs
    title: { it: "Montaggio", en: "Editing" }
    media:
      - type: video
        card: { id: studio-luce-intro, position: 15 }
        title: { it: "Sigla", en: "Intro" }
        src: studio-luce/intro.mp4
        poster: ../../assets/projects/studio-luce/posters/intro.webp
        duration: 12.5
      - type: image
        src: ../../assets/projects/studio-luce/poster.jpg
        alt: { it: "Locandina del progetto", en: "Project poster" }
skills:
  - { icon: devicon-plain:aftereffects, name: Adobe After Effects, href: https://www.adobe.com/products/aftereffects.html }
  - { icon: lucide:camera, name: { it: Riprese, en: Camera work } }
references:
  - personal-instagram
  - { label: { it: Regia, en: Director }, value: Nome Cognome }
  - { label: Email, value: studio@example.com, href: "mailto:studio@example.com" }
---
```

Usa una copertina 16:9 e aggiungi `cover.dark` per la variante scura. Il carosello mostra i dieci progetti più recenti per `createdAt`, con `order` crescente a parità di data. Aggiorna manualmente `updatedAt` in formato AAAA-MM-GG. L'indice riporta mese e anno dell'ultima modifica editoriale. In assenza di `period` compare «Periodo da definire».

Puoi omettere `skills`, `references` e `sections` anche per le voci di Progetti vari. Per i nomi delle skill, le etichette e i valori dei riferimenti usa un testo comune o una coppia `{ it, en }`. Il link `href` è facoltativo e ammette HTTPS e mailto.

La voce `personal-instagram` in `references` usa il profilo personale condiviso con Contattami. Per clienti e collaboratori indica il loro nome utente e il link direttamente nel Markdown.

Scegli un logo dal [catalogo Devicon Plain](https://icon-sets.iconify.design/devicon-plain/) e usa il nome completo, ad esempio `devicon-plain:webstorm`. Le icone Lucide disponibili sono `camera`, `captions`, `clapperboard`, `palette`, `audio-lines` e `wand-sparkles`, con prefisso `lucide:`. Per aggiungerne altre aggiorna la mappa in `SkillIcon.astro`.

I gruppi in `sections` seguono l'ordine del Markdown. Per una griglia unica puoi omettere il titolo del gruppo. Con più gruppi ognuno richiede un `title` bilingue. Le didascalie usano il titolo del media e, per le immagini senza titolo, il testo `alt`. Ogni video usa una durata in secondi e il percorso esatto su R2. Per i formati di griglia consulta il [design system](docs/DESIGN_SYSTEM.md).

Per mostrare un media in Progetti aggiungi `card` con un identificatore stabile e una posizione nell'indice. L'anteprima facoltativa è un WebM silenzioso di massimo 4 secondi in `src/assets/project-previews/<id>.webm`. Per usare un nome diverso imposta `card.preview` senza estensione.

Aggiungi i lavori indipendenti all'elenco `works` in `src/content/other/altro.md`. Ogni voce richiede anche `card`, `createdAt`, `updatedAt`, `order` e `description` bilingue. Il valore di `card.id` diventa lo slug del lavoro nelle due lingue. La categoria Progetti vari resta senza pagina aggregata.

## Pubblicazione

Su Vercel importa il repository, scegli Node 24 e usa il comando `npm run build`. Lascia che Vercel rilevi l'output in `.vercel/output`. Su Netlify puoi pubblicare `dist` quando `LIMITED_ACCESS=false`.

### Accesso riservato su Vercel

1. Esegui `npm run access:password` in un terminale. Digita la password quando viene chiesta. Il comando restituisce due variabili per il server, `LIMITED_ACCESS_PASSWORD_HASH` e `LIMITED_ACCESS_SESSION_SECRET`.
2. Nelle impostazioni del progetto Vercel salva entrambe come segreti e imposta `LIMITED_ACCESS=true` per ogni ambiente che vuoi proteggere. Configura una regola nel Firewall per applicare un limite di 10 richieste ogni 60 secondi per IP al percorso esatto `/api/access`. La password in chiaro resta fuori dai file di configurazione.
3. Esegui un nuovo deploy. Da una finestra anonima, apri la home e un URL diretto di prova. Per passare alla modalità pubblica, imposta `LIMITED_ACCESS=false` e crea un altro deploy. Verifica gli URL di eventuali deploy pubblici precedenti se vuoi ritirarli.

Per una prova locale, imposta le tre variabili nel tuo `.env` e avvia `npm run astro -- dev --background`. Se il server era già attivo, riavvialo per rileggere il file. Puoi provare anche la build con `npm run build` e `npm run preview`. L'anteprima protetta ascolta solo in locale. Con il blocco attivo pubblica l'output Vercel. La cartella di lavoro `dist` contiene ancora il sito compilato.

Rigenera entrambe le credenziali quando cambi la password e ridistribuisci il sito per invalidare le sessioni precedenti. I video R2 restano pubblici ai loro URL diretti.

Imposta `SITE_URL=https://amarsdk.pro` prima della build per i canonical, gli hreflang, le anteprime social e la sitemap. In sua assenza vengono utilizzate in ordine `URL`, `VERCEL_PROJECT_PRODUCTION_URL` e infine `https://amarsdk.pro`.

Prima del rilascio completa periodi, descrizioni e crediti, verifica i collegamenti in entrambe le lingue e controlla che il provider serva `404.html` per gli URL sconosciuti.

Leggi anche [Architettura](docs/ARCHITECTURE.md) e [Design system](docs/DESIGN_SYSTEM.md).
