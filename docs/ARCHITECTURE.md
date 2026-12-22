# Architettura v1

Astro genera HTML statico per ogni pagina e progetto. Vercel serve direttamente i file in modalità pubblica. Con `LIMITED_ACCESS=true`, la build li include nella directory privata di una funzione Node 24. La funzione controlla il cookie di accesso anche per i file serviti agli URL diretti. La configurazione Astro è in `astro.config.mjs`.

## Lingue e preferenze

L'italiano usa la radice e l'inglese usa `/en/`. Questa decisione sostituisce la proposta `?lang` del documento iniziale. Ogni route imposta la lingua della composizione condivisa. I dizionari tipizzati e gli helper in `src/i18n` mantengono coerenti i link.

Il selettore conserva percorso, query e frammento al cambio lingua. Il cookie `sdk_locale` viene consultato per il passaggio automatico all'inglese solo all'ingresso su `/`. Un link diretto a una pagina interna mantiene la lingua dell'URL. Senza JavaScript restano disponibili le pagine tradotte tramite link.

Il tema chiaro è predefinito. Il layout applica `sdk_theme` prima del rendering e lo trasferisce al documento in arrivo durante le transizioni. Entrambi i cookie durano un anno, hanno percorso radice, SameSite Lax e Secure su HTTPS.

Il cookie `ahhh-almost-almost` usa le stesse impostazioni ed è condiviso tra tutte le pagine e le lingue. La prima comparsa è garantita e imposta il valore `false`. La seconda comparsa, in una visita successiva, è garantita e imposta `true`. Da quel momento la probabilità è del 10% per visita della pagina. Se il browser blocca i cookie, lo stato resta in memoria durante la navigazione con ClientRouter.

## Ciclo di vita

- Il layout carica ClientRouter. I moduli registrano i listener globali una volta e inizializzano il DOM su `astro:page-load`.
- Prima dello swap, rimuovere timer, observer e listener specifici della pagina. Il contesto GSAP ripristina le trasformazioni del marchio.
- L'intro parte a ogni caricamento della home in entrambe le lingue. Quando la hero e il loader sono pronti, lo spazio del logo resta vuoto per 200 ms prima della richiesta dell'APNG del tema attivo. Un nuovo URL locale riavvia l'animazione anche da cache. Lo scroll o il cambio tema annullano l'attesa, il download o la riproduzione e mostrano subito l'SVG. Anche un errore o un caricamento oltre 4 s ripristina l'SVG. ScrollTrigger muove il link esterno indipendentemente dall'intro. Con movimento ridotto o con la pagina già scrollata si usa il marchio statico.
- Il loader mostra il marchio AS al centro di uno spinner dopo 250 ms, se il parsing o la disponibilità dei font richiedono più tempo. Il limite di sicurezza è di 4 s.
- `BottomReveal` prepara le immagini locali quando il footer si avvicina. Al primo arrivo in fondo, o al primo tentativo di scendere su una pagina corta, valuta una sola volta se avviare la scena. La risalita anticipa la chiusura. Con movimento ridotto la scena resta disattivata e la prima comparsa rimane disponibile.
- Il carosello usa CSS Scroll Snap. Due copie con contenuto inerte chiudono il ciclo. La barra scandisce i 5 secondi prima di ogni avanzamento. Il conto alla rovescia si azzera quando il cursore entra su una scheda e riparte quando esce. L'avanzamento automatico si sospende anche fuori vista, con la scheda del browser in background, durante l'interazione e con movimento ridotto.

## Contenuti

Gli originali MP4 in `media-source/` e le copie in `media-web/` sono esclusi da Git e dalla build. Il catalogo in `src/lib/projects.ts` unisce TRELEAGUE, Blaki e 2thestreet dalla raccolta `projects` ai singoli lavori di Progetti vari dalla raccolta `other`. Ogni lavoro indipendente genera una pagina per lingua. Il carosello seleziona i dieci progetti più recenti per data di inserimento.

I percorsi relativi degli MP4 si combinano con `PUBLIC_MEDIA_BASE_URL` durante la build. Il valore predefinito r2.dev è destinato allo sviluppo. Per la produzione impostare il dominio personalizzato prima di generare le pagine. Nessuna chiave API è necessaria.

Ogni gruppo usa lo stesso schema per immagini e video. La pagina rende link con anteprime locali responsive. Un solo dialog per pagina attraversa i gruppi nell'ordine del DOM. Il player viene creato al clic e rilasciato al cambio di elemento, alla chiusura o prima dello swap. Senza JavaScript i link aprono direttamente le risorse. Le date editoriali sono memorizzate in Markdown e formattate in UTC nella lingua della pagina.

L'indice mostra i media con `card` in ordine di `position`. Ogni 5 secondi seleziona casualmente un solo estratto WebM silenzioso tra le schede visibili. Il passaggio del mouse su un video sospende la rotazione e ripete l'anteprima finché il puntatore rimane sul video. La rotazione riprende 5 secondi dopo l'uscita. Gli estratti sono in `src/assets/project-previews/` e sono disattivati con movimento ridotto o risparmio dati. I video completi su R2 si aprono al clic nei dettagli.

Lo schema Zod in `src/content.config.ts` è il riferimento per i file Markdown. L'identificatore del progetto coincide con lo slug nelle due lingue. Le immagini locali sono elaborate da Astro. Per i media esterni il fornitore deve servire file già dimensionati e compressi. Usare `public/` per risorse da copiare senza elaborazione.

## Verifiche

Eseguire check e build, quindi provare la build con il server di anteprima. Verificare anche la navigazione da una pagina interna alla home, il ritorno con la cronologia, il cambio di lingua su un progetto, l'assenza di doppie animazioni e gli URL sconosciuti.
