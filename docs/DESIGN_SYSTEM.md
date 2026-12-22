# Design system

L'identità unisce un marchio tipografico centrale e una presentazione sobria dei lavori. I progetti portano il colore. I controlli usano superfici neutre.

## Fondamenta

| Proprietà | Regola |
| --- | --- |
| Sfondo | Chiaro `#f2f2f0`, scuro `#1a1a1d` |
| Testo | Colore opposto allo sfondo |
| Secondario | `#606064` e `#aaaab0` |
| Titoli | Manrope Variable locale, peso 750 nella hero e 650 negli altri H1/H2 |
| Testi e interfaccia | Inter Variable locale per corpo, presentazione, navigazione e H3 delle schede |
| Contenitore | Massimo 1920px, margini fluidi 20–80px |
| Layout | Una colonna su mobile, navigazione estesa da 768px |
| Copertine | Rapporto 16:9, raggio 10–16px |
| Controlli | Area interattiva minima 44px, focus visibile |

Modificare i token in `src/styles/tokens.css`. Le utility Tailwind gestiscono disposizione e spaziature. Usare CSS locale per la geometria dei singoli componenti.

## Componenti e movimento

- Da 768 px la hero mostra «amar» e «sdk» ai lati del logo AS, centrato nella finestra. Su mobile il logo è più grande e precede la scritta «amarsdk» su una sola riga.
- In Contattami i pulsanti seguono l’ordine Instagram, email e ritorno alla home. Il pulsante email ha fondo trasparente, bordo nel colore del testo e la stessa freccia animata del pulsante di ritorno.
- Il logo AS monocromatico usa due tracciati SVG con colore ereditato. L'animazione parte dopo 200 ms a ogni caricamento della home. Nel tema chiaro restano bianchi il primo lampo del dollaro e la fascia centrale del tricolore sulla @. Il marchio finale è `#1a1a1d`. Dopo 2,5 s di animazione o al cambio di tema resta il marchio vettoriale. Lo scroll interrompe subito l'intro e riduce il logo fino al centro della navbar. La hero occupa circa il 70% della viewport inclusa la barra.
- La firma «Ciao!» nella sezione di presentazione usa tratti SVG rossi in entrambe le lingue. Lo scroll disegna la scritta lungo il 35% dell'altezza della finestra e la cancella risalendo. Con movimento ridotto la firma appare completa.
- Sotto i 768 px il menu scende dalla navbar e occupa lo spazio delle tre voci centrate con un piccolo margine. Lo sfondo resta fermo e sfocato di 5 px. Il pulsante di chiusura, un tocco fuori dal menu o Esc ripristinano la pagina.
- Nell'indice Progetti e nei dettagli la firma monocromatica misura il 200% della larghezza dell'etichetta della data, il 170% su mobile. Lo spazio prima della firma è di 64 px nell'indice e 128 px nei dettagli. Dopo la firma restano 40 px. Lo scroll inizia a tracciarla quando il bordo inferiore della firma è 64 px sopra il fondo della finestra. Si disegnano prima l'iniziale dal ricciolo inferiore fino alla traversa, poi le lettere centrali e infine la $. Nei dettagli la data include il giorno.
- In fondo alla pagina due guanti bianchi afferrano il bordo per 100 ms. La pagina si alza di un terzo della viewport, fino a 350 px, in 150 ms con ease-out-quint. I guanti sono centrati al 33% della larghezza su desktop e al 28% su mobile, spostandosi verso destra quando serve per restare visibili. Posizione e inclinazione variano leggermente per ciascuna mano. Il graffito AS compare sul lato destro del muro in pixel art.
- Gli occhi si guardano intorno per 3 s. Negli ultimi 50 ms tornano a guardare davanti mentre alla loro destra appare un punto esclamativo rosso. In quel momento occhi e segno si riducono insieme al 91% in 80 ms e recuperano la dimensione iniziale nei successivi 240 ms. Il segno resta a piena opacità per 450 ms e scompare quando inizia la discesa. La scena dura 3,5 s dall'inizio dello sguardo. La pagina e le mani scendono insieme in 100 ms con ease-out-circ.
- Le CTA sono link a pillola con freccia diagonale. Le icone di controllo sono Lucide, le bandiere SVG provengono da flag-icons. Fornire nomi accessibili in entrambe le lingue.
- Mantenere il testo della presentazione leggibile su poche righe. Lasciare visibili i bordi delle copertine adiacenti nel carosello.
- CSS gestisce le microinterazioni. GSAP è riservato alla hero. Con movimento ridotto evitare lo spostamento del marchio, la riproduzione automatica e le transizioni animate.
- Controllare entrambi i temi e la navigazione da tastiera dopo ogni modifica ai componenti condivisi.

## Progetti

L'indice usa da due a quattro colonne, con copertine di proporzioni diverse e didascalie compatte in Inter. Ogni scheda occupa la prima posizione libera in base all'altezza delle schede precedenti. Da 768 px la prima riga mostra il titolo del media e una freccia, la seconda indica la categoria. Sotto i 768 px resta visibile la sola anteprima cliccabile e il link conserva titolo e categoria come nome accessibile. Le anteprime mobili distano 12 px in entrambe le direzioni. Sotto la griglia la data è centrata su una riga dedicata, in Inter 18 px con peso 550. Tutte le schede aprono i dettagli dall'inizio. I dettagli centrano testo e immagini entro 1200px, con descrizione limitata a 720px.

La griglia a 12 colonne ammette sei composizioni. `portraits` affianca fino a tre video verticali. `pairs` affianca due formati orizzontali. `graphics` combina due loghi e tre poster. `identity` accosta una clip verticale al marchio e prosegue con coppie di biglietti. `mixed` dispone una copertina larga, una verticale e due riquadri quadrati. `single` centra un solo media nelle sue proporzioni originali. Sotto i 768 px le gallerie affiancano due media per riga e centrano l'ultimo se rimane da solo. Le didascalie sono centrate.

Dopo la descrizione, Skill e Riferimenti sono centrati uno sotto l'altro. Ogni riferimento allinea l'etichetta e il valore a sinistra. Le icone monocromatiche di Lucide e Devicon Plain occupano quadrati da 44 px su mobile e 48 px da 768 px in su, distanziati di 8 px. Il cambio di colore è immediato. Il nome appare al passaggio del mouse o al focus. Solo il mouse attiva un breve clic meccanico, sintetizzato localmente con Web Audio appena il browser lo consente.

Play e durata compaiono solo nei dettagli. Ogni media della galleria ha una didascalia sotto l'anteprima. Per i lavori indipendenti il layout `single` usa il poster cliccabile come copertina. La finestra scura conserva le proporzioni originali e include titolo, posizione nella galleria e controlli nativi. Con il focus sul video le frecce sono riservate al player.
