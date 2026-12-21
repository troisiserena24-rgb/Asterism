/* Asterism — English / Italian.
   The pages are written in English. When the Italian version is chosen (header switch, kept in localStorage),
   every fixed text of the interface is swapped with its Italian version as soon as it appears on the page.
   The content (descriptions, catalogue texts, concept…) has its own Italian fields in js/data-i18n.js. */
window.ASTI18N = (() => {
  let lang = 'en';
  try { lang = localStorage.getItem('asterism-lang') === 'it' ? 'it' : 'en'; } catch (e) {}
  document.documentElement.lang = lang;

  const IT = {
    /* landing */
    'Log in': 'Accedi', 'Make curatorial': 'Rendere visibile', 'thinking visible': 'il pensiero curatoriale',
    'Every exhibition is held together': 'Ogni mostra si regge', 'by links no one sees.': 'su legami che nessuno vede.', 'Asterism draws them.': 'Asterism li disegna.',
    'Behind every exhibition lies a way of thinking that visitors rarely get to see. Why these works stand side by side, what one says to the other. Asterism turns that thinking into a map. Curators draw the connections, artists give them a voice, visitors follow them room by room.':
      'Dietro ogni mostra c’è un pensiero che il visitatore raramente vede. Perché queste opere stanno vicine, cosa si dicono l’una con l’altra. Asterism trasforma quel pensiero in una mappa. Chi cura traccia i legami, chi crea dà loro voce, chi visita li segue sala dopo sala.',
    'Curatorial mapping platform': 'Piattaforma di mappatura curatoriale', 'For curators, artists and visitors': 'Per chi cura, chi crea e chi visita',
    'How it works': 'Come funziona',
    'Start from what you have': 'Parti da ciò che hai', 'The exhibition texts, the floor plans, the list of works. Nothing new to write.': 'I testi della mostra, le planimetrie, l’elenco delle opere. Niente di nuovo da scrivere.', 'Asterism builds the structure': 'Asterism ne ricava la struttura', 'It reads the documents and finds the concept, the curatorial cores, the rooms and where each work stands.': 'Legge i documenti e trova il concept, i nuclei curatoriali, le sale e la posizione di ogni opera.', 'You trace the connections': 'Tracci i legami', 'Between two works you draw a line and say why: a theme, a material, a gesture, a context.': 'Tra due opere tracci una linea e dici perché: un tema, una materia, un gesto, un contesto.', 'You check them and choose the look': 'Li verifichi e scegli l’aspetto', 'Every connection is reviewed one by one. Then the map takes the colours and signs you choose.': 'Ogni legame si rivede uno per uno. Poi la mappa prende i colori e i segni che scegli.', 'Visitors follow it, you see their paths': 'Chi visita la segue, tu vedi i percorsi', 'The map goes online and into the rooms with a QR next to each work. Back to you come the routes people chose.': 'La mappa va online e in sala, con un QR accanto a ogni opera. A te tornano i percorsi che le persone hanno scelto.',
    'Start from what you already have, the texts, the floor plans and the list of works. Asterism reads them and builds the structure of the exhibition. Then trace the connections between the works, verify them one by one and choose how the map looks. Finally publish it. Visitors follow it in the rooms, and you see which paths they chose.':
      'Si parte da ciò che esiste già, i testi, le planimetrie e l’elenco delle opere. Asterism li legge e ne ricava la struttura della mostra. Poi si tracciano i legami tra le opere, si verificano uno a uno e si sceglie l’aspetto della mappa. Infine la mappa si pubblica. I visitatori la seguono in sala e chi cura vede quali percorsi hanno scelto.',
    'Features': 'Funzioni', 'Document reading': 'Lettura dei documenti', 'Fills in the details, the concept and the curatorial cores from your texts': 'Ricava dai tuoi testi i dati della mostra, il concept e i nuclei curatoriali',
    'Floor plans': 'Planimetrie', 'Finds the venues and the rooms': 'Riconosce le sedi e le sale', 'Works': 'Opere', 'Places every work in its room': 'Mette ogni opera nella sua sala',
    'Connections': 'Connessioni', 'Turns the lines you draw into paths across the rooms': 'Trasforma le linee che tracci in percorsi da una sala all’altra',
    'Review': 'Revisione', 'Shows each connection with the reason you gave it': 'Ogni legame accanto al motivo per cui l’hai tracciato',
    'Materials': 'Materiali', 'Files for print and screen, in the style you choose': 'File per la stampa e per lo schermo, nello stile che scegli',
    'Visitor map': 'Mappa per i visitatori', 'Online, ready to follow in the rooms': 'Online, da seguire durante la visita',
    'Insights': 'Analisi', 'Which paths visitors followed': 'Quali percorsi hanno seguito i visitatori', 'Start a new project': 'Inizia un nuovo progetto', 'Start from what you have': 'Parti da quello che hai', 'Texts, floor plans and the list of works. Upload them as they are.': 'Testi, piante e lista delle opere. Caricali così come sono.', 'Asterism builds the structure': 'Asterism costruisce la struttura', 'It reads the documents, finds the rooms and places every work where it is.': 'Legge i documenti, trova le sale e mette ogni opera al suo posto.', 'Trace the connections': 'Traccia le connessioni', 'Draw the links between the works, verify them one by one and choose how the map looks.': 'Disegna i legami tra le opere, verificali uno per uno e scegli come appare la mappa.', 'Publish the map': 'Pubblica la mappa', 'Visitors follow it in the rooms, and you see which paths they chose.': 'I visitatori la seguono nelle sale, e tu vedi quali percorsi hanno scelto.', 'News on Asterism, once a month': 'Novità su Asterism, una volta al mese', 'Your email': 'La tua email', 'Subscribe': 'Iscriviti', 'Thank you, we will write to you soon': 'Grazie, ti scriveremo presto', 'Visitor app': 'App del visitatore', 'by links no one sees.': 'su legami che nessuno vede.',
    'Every exhibition is held together by links no one sees': 'Ogni mostra si regge su legami che nessuno vede', 'How do I make the links between the works visible?': 'Come rendo visibili i legami tra le opere?', 'Will visitors understand why I put them side by side?': 'Chi visita capirà perché le ho messe vicine?', 'How do I tell the thread I followed?': 'Come racconto il filo che ho seguito?', 'Which routes will visitors choose?': 'Quali percorsi sceglieranno i visitatori?', 'Why is this artwork here?': 'Perché quest’opera è qui?', 'What does it share with the artwork in the next room?': 'Che cosa ha in comune con l’opera della sala accanto?',
    'Who decided this order?': 'Chi ha deciso quest’ordine?', 'Where should I go next?': 'Dove vado adesso?', 'What did the curator see between these artworks?': 'Che cosa ci ha visto chi ha curato la mostra?',
    'Asterism home': 'Asterism, home', 'Asterism — landing': 'Asterism — pagina iniziale', 'About Asterism': 'Su Asterism',
    /* header, steps, navigation */
    'Account': 'Account', 'Exhibition': 'Mostra', 'Spaces': 'Spazi', 'Check': 'Verifica', 'Map': 'Mappa', 'Validate': 'Convalida', 'Style': 'Stile',
    'Download': 'Download', 'Publish': 'Pubblica', 'Back': 'Indietro', 'Continue': 'Continua', 'Generate the map': 'Genera la mappa',
    'Steps': 'Fasi', 'Step': 'Fase', 'Step navigation': 'Navigazione tra le fasi', 'Asterism — back to the landing': 'Asterism — torna alla pagina iniziale',
    'The exhibition': 'La mostra', 'New exhibition': 'Nuova mostra', 'Completed': 'Completato', 'To complete': 'Da completare',
    'Upload the exhibition texts.': 'Carica i testi della mostra.', 'Asterism draws the concept, themes and cores from them.': 'Asterism ne ricava concept, temi e nuclei curatoriali.', 'Upload the floor plans.': 'Carica le planimetrie.', 'Asterism recognises the venues and the rooms.': 'Asterism riconosce le sedi e le sale.', 'Upload the list of works.': 'Carica l’elenco delle opere.', 'Asterism places each one in its room.': 'Asterism colloca ognuna nella sua sala.', 'Read through texts, spaces and works.': 'Rileggi testi, spazi e opere.', 'From here Asterism draws the map.': 'Da qui Asterism traccia la mappa.', 
    'Upload the exhibition texts: Asterism draws the concept, themes and cores from them.': 'Carica i testi della mostra: Asterism ne ricava concept, temi e nuclei curatoriali.',
    'Upload the floor plans: Asterism recognises the venues and the rooms.': 'Carica le planimetrie: Asterism riconosce le sedi e le sale.',
    'Upload the list of works: Asterism places each one in its room.': 'Carica l’elenco delle opere: Asterism colloca ognuna nella sua sala.',
    'Read through texts, spaces and works: from here Asterism draws the map.': 'Rileggi testi, spazi e opere: da qui Asterism traccia la mappa.',
    /* sections */
    'Sources': 'Fonti', 'Details': 'Dettagli', 'Concept and overall theme': 'Concept e tema generale', 'Curatorial cores': 'Nuclei curatoriali',
    'Venues': 'Sedi', 'Rooms': 'Sale', 'Works list': 'Elenco delle opere', 'Entries': 'Schede', 'Original files': 'File originali', 'Sheets': 'Schede', 'Concept and theme': 'Concept e tema', 'Plans': 'Piante', 'Work sheets': 'Schede opere', 'Artworks': 'Opere d’arte', 'Placement': 'Collocazione',
    'Drag your files here': 'Trascina qui i tuoi file', 'Give every file a clear name, such as curatorial_text.pdf or press_release.docx. Asterism understands from the name what each file holds.': 'Dai a ogni file un nome chiaro, come testo_curatoriale.pdf o comunicato_stampa.docx. Asterism capisce dal nome che cosa contiene.', 'Give every file a clear name, such as plan_corderie.pdf or layout_room_2.png. Asterism understands from the name what each file holds.': 'Dai a ogni file un nome chiaro, come planimetria_corderie.pdf o pianta_sala_2.png. Asterism capisce dal nome che cosa contiene.', 'Give every file a clear name, such as list_of_works.xlsx or captions_room_2.docx. Asterism understands from the name what each file holds.': 'Dai a ogni file un nome chiaro, come lista_opere.xlsx o didascalie_sala_2.docx. Asterism capisce dal nome che cosa contiene.', 'or choose from your computer': 'oppure scegli dal tuo computer', 'Asterism is reading your files…': 'Asterism sta leggendo i tuoi file…',
    'Read': 'Leggi', 'Not uploaded': 'Non caricato', 'Optional': 'Facoltativo',
    'Curatorial text': 'Testo curatoriale', 'the concept, in the curator’s words': 'il concept, con le parole di chi cura', 'Press release': 'Comunicato stampa',
    'title, dates, venues, institution': 'titolo, date, sedi, istituzione', 'Exhibition guide': 'Guida della mostra', 'the overall theme and its sections': 'il tema generale e le sue sezioni',
    'Official web page': 'Pagina web ufficiale', 'a link to the exhibition page': 'un link alla pagina della mostra', 'Catalogue': 'Catalogo',
    'Drop the exhibition’s documents, or fill in the sections by hand.': 'Trascina i documenti della mostra, oppure compila le sezioni a mano.',
    'Asterism has read your documents.': 'Asterism ha letto i tuoi documenti.',
    'Floor plans and the works come later, in 2 Spaces and 3 Works.': 'Le planimetrie e le opere arrivano dopo, in 2 Spazi e 3 Opere.',
    'Title': 'Titolo', 'Curated by': 'A cura di', 'Institution': 'Istituzione', 'Dates': 'Date',
    'Type the exhibition title': 'Scrivi il titolo della mostra', 'Type the curator or curatorial team': 'Scrivi chi cura la mostra', 'Type the institution': 'Scrivi l’istituzione',
    'Type the venues': 'Scrivi le sedi', 'dd.mm.yyyy — dd.mm.yyyy': 'gg.mm.aaaa — gg.mm.aaaa',
    'Concept': 'Concept', 'Overall theme': 'Tema generale', 'Type or paste the curatorial concept': 'Scrivi o incolla il concept curatoriale', 'Type or paste the overall theme': 'Scrivi o incolla il tema generale',
    'The thematic nuclei Asterism found in your documents. Remove, rename or add one.': 'I nuclei tematici che Asterism ha trovato nei tuoi documenti. Rimuovine, rinominane o aggiungine uno.',
    'The thematic nuclei that organise the exhibition. Asterism will suggest them from your documents.': 'I nuclei tematici che organizzano la mostra. Asterism li suggerirà a partire dai tuoi documenti.',
    '+ Add': '+ Aggiungi', 'Add': 'Aggiungi', 'Click to rename': 'Clicca per rinominare', 'Type a core and press Enter': 'Scrivi un nucleo e premi Invio', 'Curatorial core': 'Nucleo curatoriale',
    'Save': 'Salva', 'Cancel': 'Annulla', 'Esc to cancel': 'Esc per annullare', 'Enter to save · Esc to cancel': 'Invio per salvare · Esc per annullare',
    'one for each venue or building of the exhibition': 'una per ogni sede o edificio della mostra', 'List of rooms': 'Elenco delle sale', 'if you have no floor plan: the names of the rooms': 'se non hai una planimetria: i nomi delle sale',
    'Drop the floor plans, or fill in the sections by hand.': 'Trascina le planimetrie, oppure compila le sezioni a mano.',
    'Asterism has read your floor plans.': 'Asterism ha letto le tue planimetrie.',
    'No floor plan? You can skip it: Asterism will take the rooms from the list of works.': 'Nessuna planimetria? Puoi saltarla: Asterism prenderà le sale dall’elenco delle opere.',
    'Type the name of the venue': 'Scrivi il nome della sede', 'Add a venue': 'Aggiungi una sede', 'Type the rooms of this venue, or upload its floor plan': 'Scrivi le sale di questa sede, o carica la sua planimetria',
    'Plan · Arsenale': 'Pianta · Arsenale', 'Plan · Central Pavilion': 'Pianta · Padiglione Centrale',
    'List of works': 'Elenco delle opere', 'artist, title, year and medium of every work': 'artista, titolo, anno e tecnica di ogni opera', 'Images': 'Immagini',
    'one image for each work': 'un’immagine per ogni opera', 'Wall texts': 'Didascalie', 'the captions and texts already written': 'le didascalie e i testi già scritti',
    'Drop the list of works, or fill in the sections by hand.': 'Trascina l’elenco delle opere, oppure compila le sezioni a mano.',
    'Asterism has read your list of works.': 'Asterism ha letto il tuo elenco delle opere.',
    'No list of works? Add them one by one in 2 Works.': 'Nessun elenco delle opere? Aggiungile una per una in 2 Opere.',
    /* works: filters, rows, placement */
    'Filter the works': 'Filtra le opere', 'Floor plans read': 'Planimetrie lette', 'Kind of plan': 'Tipo di pianta', 'All plans': 'Tutte le piante', 'Venue plans': 'Piante delle sedi', 'Room layouts': 'Piante delle sale', 'Filter the floor plans': 'Filtra le planimetrie', 'Asterism has drawn the connections between the works from your cores and texts. Read every line, change what it says, reject it or add the ones that are missing.': 'Asterism ha tracciato le connessioni tra le opere a partire dai tuoi nuclei e testi. Leggi ogni linea, cambia ciò che dice, rifiutala o aggiungi quelle che mancano.', 'Previous work': 'Opera precedente', 'Next work': 'Opera successiva', 'Venue': 'Sede', 'Room': 'Sala', 'Artist or work': 'Artista o opera', 'All venues': 'Tutte le sedi', 'All rooms': 'Tutte le sale', 'All cores': 'Tutti i nuclei',
    'Type a name or a title': 'Scrivi un nome o un titolo', 'Show only the works missing': 'Mostra solo le opere senza', 'Why it is here': 'Perché è qui', 'Cores': 'Nuclei', 'Image': 'Immagine',
    'Reset': 'Azzera', 'No work matches these filters.': 'Nessuna opera corrisponde a questi filtri.', 'Untitled': 'Senza titolo', 'Artist': 'Artista', 'Describe the work': 'Descrivi l’opera',
    'Add a work': 'Aggiungi un’opera', 'Not placed yet': 'Non ancora collocate', 'The works appear here, room by room, once you upload the list or add them in 2 Works.': 'Le opere compaiono qui, sala per sala, quando carichi l’elenco o le aggiungi in 2 Opere.',
    'Arsenale · Corderie and Artiglierie': 'Arsenale · Corderie e Artiglierie', 'Giardini · Central Pavilion': 'Giardini · Padiglione Centrale',
    /* check */
    'To check': 'Da verificare', 'All clear': 'Tutto in ordine', 'Nothing to fix before the map.': 'Niente da sistemare prima della mappa.', 'Files': 'File', 'Edit': 'Modifica', 'Upload': 'Carica',
    'No files: filled in by hand or still empty.': 'Nessun file: compilato a mano o ancora vuoto.', 'Go to exhibition': 'Vai alla mostra', 'Go to spaces': 'Vai agli spazi', 'Go to works': 'Vai alle opere',
    'Some sections of 1 Exhibition are still empty.': 'Alcune sezioni di 1 Mostra sono ancora vuote.', 'Some sections of 2 Spaces are still empty.': 'Alcune sezioni di 2 Spazi sono ancora vuote.',
    'There are no works yet.': 'Non ci sono ancora opere.', 'Language': 'Lingua', 'no works': 'nessuna opera',
    /* work card and previews */
    'Work · details': 'Opera · dettagli', 'Work · editing': 'Opera · modifica', 'Close': 'Chiudi', 'Replace image': 'Sostituisci immagine', 'Why is it here': 'Perché è qui',
    'Not written yet. Tell visitors why this work is in this room, next to the others.': 'Non ancora scritto. Racconta al pubblico perché quest’opera è in questa sala, accanto alle altre.',
    'Why did you place this work here?': 'Perché hai collocato qui quest’opera?', 'Optional · written by the curator': 'Facoltativo · scritto da chi cura', 'Description': 'Descrizione',
    'Catalogue text': 'Testo del catalogo', 'Not assigned yet': 'Non ancora assegnati', 'No image yet': 'Ancora nessuna immagine', 'Year': 'Anno', 'Medium': 'Tecnica', 'Work': 'Opera', 'N.': 'N.',
    'From the catalogue · translated from the Italian edition': 'Dal catalogo (edizione italiana)',
    'e.g. Knowledge of the body  /  Procession': 'es. Sapere del corpo  /  Processione',
    'Open the page ↗': 'Apri la pagina ↗', 'A web page is not copied into Asterism: open it in a new tab.': 'Una pagina web non viene copiata in Asterism: aprila in una nuova scheda.',
    'This file is listed in the project but not included in the prototype, so there is nothing to preview.': 'Questo file è elencato nel progetto ma non è incluso nel prototipo, quindi non c’è nulla da mostrare in anteprima.',
    'In Minor Keys, Parte I e II, di Koyo Kouoh (pagine del catalogo)': 'In Minor Keys, Parte I e II, di Koyo Kouoh (pagine del catalogo)',
    'Pagine fotografate dal catalogo': 'Pagine fotografate dal catalogo'
  };
  // the core names, from the data
  const C = (window.AST_DATA && window.AST_DATA.coresIt) || {}; Object.assign(IT, C);
  // whole strings with a variable part
  const RX = [
    [/^(\d\d)  (.+)$/, (m, n, s) => n + '  ' + (IT[s] || s)],
    [/^Step (\d+) \/ 10$/, (m, n) => `Fase ${n} / 10`],
    [/^(Previous|Next) work: (.+)$/, (m, d, a) => `${d === 'Previous' ? 'Opera precedente' : 'Opera successiva'}: ${a}`],
    [/^Venue (\d+)$/, (m, n) => `Sede ${n}`],
    [/^All rooms of (.+)$/, (m, v) => `Tutte le sale di ${v}`],
    [/^(\d+) sections completed$/, (m, n) => `${n} sezioni completate`],
    [/^Open a preview of (.+)$/, (m, v) => `Apri un’anteprima di ${v}`],
    [/^Delete (.+)$/, (m, v) => `Elimina ${v}`], [/^Edit (.+)$/, (m, v) => `Modifica ${IT[v] || v}`], [/^Remove (.+)$/, (m, v) => `Rimuovi ${IT[v] || v}`],
    [/^Floor plan · (.+)$/, (m, v) => `Planimetria · ${v}`]
  ];
  // pieces inside longer strings (room names, venue names)
  const PARTS = [
    [/\bRooms ([\d, ]+) and (\d+)/g, 'Sale $1 e $2'], [/\bRoom (\d+)/g, 'Sala $1'], [/\bRooms (\d+)/g, 'Sale $1'], [/Central Pavilion/g, 'Padiglione Centrale'],
    [/ · layout, click a number$/, ' · allestimento, clicca un numero'], [/, not to scale$/, ', non in scala'], [/^Layout of /, 'Pianta di '], [/, page (\d+)$/, ', pagina $1'], [/^e\.g\. /, 'es. ']
  ];
  const tr = s => {
    const k = s.trim(); if (!k) return s;
    let out = IT[k];
    if (out === undefined) for (const [re, f] of RX) { const m = k.match(re); if (m) { out = f(...m); break; } }
    if (out === undefined) { out = k; for (const [re, r] of PARTS) out = out.replace(re, r); }
    return out === k ? s : s.replace(k, out);
  };
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const SKIP = 'script,style,textarea,[data-raw]';
  function apply(root) {
    if (root.nodeType === 3) { if (!(root.parentElement && root.parentElement.closest(SKIP))) { const v = tr(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; } return; }
    if (root.nodeType !== 1 || root.closest(SKIP)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest(SKIP) ? 2 : 1 });
    let n; while ((n = w.nextNode())) { const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
    [root, ...root.querySelectorAll('[placeholder],[title],[aria-label],[alt]')].forEach(el => ATTRS.forEach(a => { if (el.hasAttribute && el.hasAttribute(a)) { const v = el.getAttribute(a), t = tr(v); if (t !== v) el.setAttribute(a, t); } }));
  }
  let obs;
  function start() {
    // the switch in the header: "EN / IT", the current language in black
    document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (!b) return; e.preventDefault();
      if (b.dataset.lang === lang) return; try { localStorage.setItem('asterism-lang', b.dataset.lang); } catch (er) {} location.reload(); });
    document.querySelectorAll('[data-lang]').forEach(a => { a.classList.toggle('cur', a.dataset.lang === lang); a.setAttribute('aria-current', a.dataset.lang === lang); });
    if (lang !== 'it') return;
    const t = document.title.split(' · '); document.title = t.map(x => IT[x] || x).join(' · ');
    apply(document.body);
    obs = new MutationObserver(ms => { obs.disconnect(); ms.forEach(m => { if (m.type === 'childList') m.addedNodes.forEach(apply); else if (m.type === 'characterData') apply(m.target); else apply(m.target); });
      obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }); });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  const sw = () => `<span class="lang" role="group" aria-label="Language"><a href="#" data-lang="en" class="${lang === 'en' ? 'cur' : ''}" aria-current="${lang === 'en'}" lang="en">EN</a><a href="#" data-lang="it" class="${lang === 'it' ? 'cur' : ''}" aria-current="${lang === 'it'}" lang="it">IT</a></span>`;
  return { lang, tr, start, sw };
})();
ASTI18N.start();

/* No orphans: in every paragraph the last word is tied to the one before with a non-breaking space,
   so no browser leaves a single word alone on the last line. Runs on load and whenever a page redraws. */
(() => {
  const SEL = 'p,li,h1,h2,h3,.t-body,.t-body-l,.lab,.desc,.tagline,.statement,figcaption,.dl-name,.pn-intro';
  const tie = el => {
    if (el.closest('svg,textarea,[contenteditable],.marquee,.ticker')) return;
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), ts = []; let n;
    while ((n = tw.nextNode())) if (n.nodeValue.trim()) ts.push(n);
    if (!ts.length) return;
    // short words (1-2 letters, and a few articles of 3) never stay at the end of a line: they go with the next word
    ts.forEach(t => { let v = t.nodeValue, p; do { p = v; v = v.replace(/(^|[\s\u00A0(«“"])([\p{L}’'.]{1,2}|[Tt]he|[Ii]ts|[Aa]nd|[Uu]na|[Gg]li|[Dd]el|[Dd]ei) (?=\S)/gu, '$1$2\u00A0'); } while (v !== p); if (v !== t.nodeValue) t.nodeValue = v; });
    const all = ts.map(t => t.nodeValue).join('');
    if (all.trim().split(/\s+/).length < 4) return;
    // the last regular space before the last word
    for (let i = ts.length - 1; i >= 0; i--) {
      const v = ts[i].nodeValue.replace(/\s+$/, ''), j = v.lastIndexOf(' ');
      if (j < 0) { if (/\S/.test(v) && i < ts.length - 1) continue; continue; }
      const last = v.slice(j + 1);
      if (last.length > 14 || last.includes('\u00A0')) return; // already a bound group: no longer block
      ts[i].nodeValue = v.slice(0, j) + ' ' + v.slice(j + 1) + ts[i].nodeValue.slice(v.length);
      return;
    }
  };
  const run = root => (root.querySelectorAll ? root : document).querySelectorAll(SEL).forEach(tie);
  let q = 0;
  const go = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; run(document); }); };
  const start = () => { run(document); new MutationObserver(go).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Only the light version: a dark choice kept from before is forgotten. */
document.documentElement.classList.remove('dark');
try { localStorage.removeItem('asterism-theme'); } catch (x) {}

/* Buttons: the words sit in the optical middle of every button, whatever font the computer has.
   A font keeps different space above and below its letters, so the capitals of a label are never exactly in the middle of its line.
   Here the page measures the font it is really using (on a canvas) and moves the words of every button by that difference.
   Each word of a button goes in its own span, so the shift can be applied. */
(() => {
  const BTN = '.cta, button.btn, a.btn, .btn, .madd, .mzoom button, .segs button, .chip, .sty-opt, .txt-btn, .ac-tabs button, .next, .prev, .dd-btn, .pv-tab, .ac-plus';
  const measure = () => { try {
    const fam = getComputedStyle(document.body).fontFamily, c = document.createElement('canvas').getContext('2d'); c.font = `100px ${fam}`;
    const m = c.measureText('H'), A = m.fontBoundingBoxAscent, D = m.fontBoundingBoxDescent, C = m.actualBoundingBoxAscent;
    if (A && C) document.documentElement.style.setProperty('--cap-shift', ((C - A + D) / 200).toFixed(4) + 'em');
  } catch (e) {} };
  const wrap = root => (root.querySelectorAll ? root : document).querySelectorAll(BTN).forEach(b => {
    [...b.childNodes].forEach(n => { if (n.nodeType === 3 && n.nodeValue.trim()) { const s = document.createElement('span'); s.className = 'btx'; n.replaceWith(s); s.appendChild(n); } }); });
  let q = 0;
  const go = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; wrap(document); }); };
  const start = () => { measure(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure); wrap(document); new MutationObserver(go).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
