/* Asterism — SIMULATED texts for the prototype.
   "Why is it here" (written by the curator) and "Artist's thought" are NOT real statements by the curator or the artists:
   they were written for the prototype to show what these fields would hold. In the interface they carry the label
   "Testo simulato" until someone rewrites them. Replace them with real texts before any public use. */
window.AST_SIM = {
  'Berni Searle': {
    why: 'Apre la sala perché ne tiene il tono: le mani dorate di Interlaced parlano di splendore e di violenza nello stesso gesto. Chi entra capisce subito che qui la storia coloniale non si guarda da lontano, ma si attraversa con il corpo.',
    thought: 'Uso il mio corpo come superficie su cui la storia si deposita. L’oro attira lo sguardo, ma chiede anche da dove viene, e chi ha pagato per quella luce.'
  },
  'Florence Lazar': {
    why: 'Viene subito dopo Searle per spostare lo sguardo dal corpo alla terra. 125 Hectares racconta una cura lenta e ostinata del suolo: è il primo dei lavori della sala in cui resistere significa coltivare.',
    thought: 'Non volevo filmare una vittima, ma una persona che lavora. Ogni gesto di Véronique sulla terra è una risposta a chi l’ha avvelenata.'
  },
  'Georgina Maxim': {
    why: 'Il rosso dei pannelli dialoga con il film di Lazar che le sta accanto: due modi diversi di tenere insieme ciò che è stato spezzato. Qui la cura passa dal filo e dalla corrispondenza.',
    thought: 'Cucire è un modo di leggere ad alta voce. Le frasi sottolineate da altri diventano mie solo quando le passo con l’ago, punto per punto.'
  },
  'Nicholas Hlobo': {
    why: 'È al centro della sala perché ne raccoglie i fili, letteralmente: gomma, pelle e nastro cuciti insieme. Il suo lavoro sui materiali e sulla lingua fa da ponte tra le opere tessili e le grandi sculture che seguono.',
    thought: 'Do ai miei lavori titoli in isiXhosa perché non tutto deve essere tradotto. Chi non capisce la parola può sempre ascoltare il materiale.'
  },
  'Daniel Lind-Ramos': {
    why: 'Le sue figure guardiane stanno di fronte all’ingresso del percorso centrale: oggetti raccolti dopo gli uragani che diventano sentinelle. Con Hlobo condivide l’idea che il materiale porti con sé una comunità.',
    thought: 'Gli oggetti arrivano con le loro storie: qualcuno li ha usati, perduti, regalati. Io li ascolto finché non trovano una forma che possa proteggere chi resta.'
  },
  'Cauleen Smith': {
    why: 'Qui la sala cambia ritmo e diventa ascolto. La poesia di Wanda Coleman trasformata in canzoni prepara il visitatore alle opere sul suono e sulla memoria che chiudono il percorso.',
    thought: 'Volevo che le poesie di Wanda tornassero a essere voce. Lo studio di registrazione è un luogo dove si lavora insieme, e questa installazione è un lavoro collettivo.'
  },
  'Eustáquio Neves': {
    why: 'Le sue fotografie stratificate portano nella sala il tema del rito e degli antenati, accanto al suono di Smith. Sono immagini da leggere lentamente, come lettere.',
    thought: 'Lavoro sul negativo come su una memoria: graffio, sovrappongo, ricopro. La fotografia per me non registra, ricorda.'
  },
  'Ranti Bam': {
    why: 'I vasi neri stanno come guardiani nel punto in cui il percorso rallenta. Dopo le immagini di Neves, tornano il corpo e la terra, questa volta in forma di argilla cotta.',
    thought: 'L’argilla conserva la pressione del corpo che l’ha toccata. Questi vasi non sono contenitori: sono presenze che restano in piedi al posto nostro.'
  },
  'Guadalupe Maravilla': {
    why: 'Le sculture sonore e le amache offrono un luogo di cura dentro la mostra. Sono vicine alla stazione di ascolto di Oliveros perché entrambe chiedono al visitatore di fermarsi e di ascoltare con tutto il corpo.',
    thought: 'Ho costruito questi strumenti per guarire, prima di tutto me stesso. Il suono dei gong attraversa il corpo, e chi si sdraia nelle amache partecipa alla guarigione.'
  },
  'Pauline Oliveros': {
    why: 'La stazione di ascolto è quasi alla fine perché raccoglie tutto il percorso in un gesto semplice: sedersi e ascoltare. Dopo tante voci, è il momento in cui il visitatore ascolta sé stesso e la sala.',
    thought: 'Ascoltare non è lo stesso che sentire. Ascoltare in profondità vuol dire accorgersi di tutto ciò che suona, anche di quello che di solito ignoriamo.'
  },
  'Carrie Schneider': {
    why: 'Chiude la sala con un’opera fatta di tempo: una stampa lunghissima che scorre come un film. È un congedo lento, che lascia il visitatore con l’idea del ricordo come immagine continua.',
    thought: 'Ho voluto vedere un film tutto insieme, in una sola immagine. Quello che il cinema fa scorrere, la stampa lo trattiene.'
  }
};

/* Other rooms: WHERE each work is comes from the exhibition guide (real); the connections among the works of the other rooms
   are SIMULATED from the curatorial cores of the alberatura, because only Room 2 was analysed in depth. */
(() => {
  /* where the works are: REAL, from the exhibition guide (biennale-arte-2026c.pdf, plans of the Central Pavilion and of the
     Arsenale). An artist shown in several rooms is placed in the first one listed here: Corderie and Artiglierie, then the
     Central Pavilion, then the other spaces of the Arsenale (which have no plan in the project). */
  const GUIDE = [
    ['Arsenale · Corderie · Sala 1', 'Issa Samb, Khaled Sabsabi'],
    ['Arsenale · Corderie · Sala 3', 'Kader Attia, Nick Cave, Theo Eshetu, Ayrson Heraclito, Nicholas Hlobo, Werewere Liking, Tiona Nekkia McClodden, Big Chief Demond Melancon, Kaloki Nyamai, Rajni Perera + Marigold Santos, Thania Petersen, Tabita Rezaire, Mmakgabo Mmapula Helen Sebidi, Sawangwongse Yawnghwe'],
    ['Arsenale · Corderie · Sala 4', 'Akinbode Akinbiyi, Carsten Höller, Avi Mograbi, Sofía Gallisá Muriente, Guadalupe Rosales, Rose Salane'],
    ['Arsenale · Corderie · Sala 5', 'Linda Goode Bryant, Nina Katchadourian, Natalia Lassalle-Morillo, Tuấn Andrew Nguyễn, Alan Phelan, Johannes Phokela, Walid Raad, BuBu de la Madeleine + Yoshiko Shimada, Himali Singh Soin + David Soin Tappeser, Raed Yassin'],
    ['Arsenale · Corderie · Sala 6', 'Nick Cave, Carolina Caycedo, Annalee Davis, Bonnie Devine, rana elnemr, Sohrab Hura, Florence Lazar, Michael Joo, Sandra Knecht, Alice Maher + Rachel Fallon, Yo-E Ryou, Vera Tamari'],
    ['Arsenale · Corderie · Sala 7', 'Bonnie Devine, Dawn DeDeaux, Nolan Oswald Dennis, Joana Hadjithomas + Khalil Joreige, Alfredo Jaar, Michael Joo, Dan Lie, Senzeni Marasela, Temitayo Ogunbiyi, Uriel Orlow, Léonard Pongo, Kennedy Yanko'],
    ['Arsenale · Artiglierie · Sala 8', 'Sofía Gallisá Muriente, Tabita Rezaire, Hagar Ophir'],
    ['Arsenale · Artiglierie · Sala 9', 'Éric Baudelaire'],
    ['Arsenale · Artiglierie · Sala 10', 'blaxTARLINES, Manuel Mathieu, Berni Searle, Kemang Wa Lehulere, Laurie Anderson, lugar a dudas, Torkwase Dyson'],
    ['Giardini · Padiglione Centrale · Sala 1', 'Otobong Nkanga'],
    ['Giardini · Padiglione Centrale · Sala 2', 'Big Chief Demond Melancon'],
    ['Giardini · Padiglione Centrale · Sala 3', 'Akinbode Akinbiyi, Beverly Buchanan, Seyni Awa Camara, Marcel Duchamp, Werewere Liking, Rose Salane, Issa Samb'],
    ['Giardini · Padiglione Centrale · Sala 4', 'Beverly Buchanan, María Magdalena Campos-Pons + Kamaal Malak, Werewere Liking, Daniel Lind-Ramos, Issa Samb, Celia Vásquez Yui'],
    ['Giardini · Padiglione Centrale · Sala 5', 'Annalee Davis, Georgina Maxim, Uriel Orlow, Thania Petersen, Amina Saoudi Aït Khay, Hala Schoukair, Wardha Shabbir, Vera Tamari'],
    ['Giardini · Padiglione Centrale · Sala 6', 'Sohrab Hura, Mohammed Joha, Walid Raad, Amina Saoudi Aït Khay, Vera Tamari'],
    ['Giardini · Padiglione Centrale · Sala 7', 'Alexa Kumiko Hatanaka, Tammy Nguyen, Ebony G. Patterson'],
    ['Giardini · Padiglione Centrale · Sala 8', 'Alan Phelan, Werewere Liking, Edouard Duval-Carrié'],
    ['Giardini · Padiglione Centrale · Sala 9', 'Bonnie Devine, Mohammed Joha'],
    ['Giardini · Padiglione Centrale · Sala 10', 'Sabian Baumann, BuBu de la Madeleine, Leonilda González'],
    ['Giardini · Padiglione Centrale · Sala 11', 'Sabian Baumann, Manuel Mathieu, Hala Schoukair'],
    ['Giardini · Padiglione Centrale · Sala 12', 'Otobong Nkanga'],
    ['Giardini · Padiglione Centrale · Sala 13', 'Wangechi Mutu'],
    ['Giardini · Padiglione Centrale · Sala 14', 'Beverly Buchanan, Kambui Olujimi, Ebony G. Patterson, Alan Phelan'],
    ['Giardini · Padiglione Centrale · Sala 15', 'arms ache avid aeon'],
    ['Giardini · Padiglione Centrale · Sala 16', 'Sammy Baloji, Leonilda González, Alexa Kumiko Hatanaka, Kaloki Nyamai, Uriel Orlow'],
    ['Giardini · Padiglione Centrale · Sala 17', 'Pio Abad, Philip Aguirre y Otegui, Adebunmi Gbadebo'],
    ['Giardini · Padiglione Centrale · Sala 18', 'Adebunmi Gbadebo, Mohammed Joha, Mohammed Z. Rahman, Hala Schoukair, Billie Zangewa'],
    ['Giardini · Padiglione Centrale · Sala 19', 'Marcia Kure, Alice Maher'],
    ['Giardini · Padiglione Centrale · Sala 20', 'Werewere Liking, Buhlebezwe Siwani, Yoshiko Shimada, Johannes Phokela'],
    ['Giardini · Padiglione Centrale · Sala 22', 'Godfried Donkor, Nina Katchadourian, Raed Yassin, Sawangwongse Yawnghwe'],
    ['Giardini · Spazi esterni · Spazio 6', 'Alvaro Barrington'],
    ['Arsenale · Sale d’Armi · Spazio 1', 'arms ache avid aeon'], ['Arsenale · Sale d’Armi · Spazio 2', 'Nick Cave'], ['Arsenale · Sale d’Armi · Spazio 3', 'Wangechi Mutu'],
    ['Arsenale · Sale d’Armi · Spazio 4', 'Alice Maher'], ['Arsenale · Sale d’Armi · Spazio 5', 'Nolan Oswald Dennis'], ['Arsenale · Sale d’Armi · Spazio 6', 'Tsai Ming-liang'],
    ['Arsenale · Sale d’Armi · Spazio 7', 'Philip Aguirre y Otegui'], ['Arsenale · Sale d’Armi · Spazio 8', 'rana elnemr'], ['Arsenale · Sale d’Armi · Spazio 9', 'Uriel Orlow'],
    ['Arsenale · Sale d’Armi · Spazio 10', 'Victoria-Idongesit Udondian'], ['Arsenale · Sale d’Armi · Spazio 11', 'Laurie Anderson'], ['Arsenale · Sale d’Armi · Spazio 13', 'Mmakgabo Mmapula Helen Sebidi'],
    ['Arsenale · Sale d’Armi · Spazio 15', 'Carsten Höller'], ['Arsenale · Sale d’Armi · Spazio 16', 'Wardha Shabbir']];
  window.AST_GUIDE = GUIDE; // the rooms and their artists, for the visitor's page on the exhibition
  const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+e\s+/g, ' + ');
  // the alberatura writes a few names differently from the guide
  const ALIAS = { 'bonnie devina': 'bonnie devine', 'alice maher + rachel fallon': 'alice maher + rachel fallon' };
  let ROOM = null;
  window.AST_SIM_ROOM = name => {
    if (!ROOM) { ROOM = {}; const T = window.AST_TREE || { works: [] };
      T.works.filter(w => !w.s2).forEach(w => { let n = norm(w.a); n = ALIAS[n] || n; const sur = n.split(/[ +]+/).filter(Boolean).pop();
        const hit = GUIDE.find(([, a]) => norm(a).split(', ').some(x => x === n)) || GUIDE.find(([, a]) => norm(a).split(', ').some(x => x.split(/[ +]+/).includes(sur)));
        ROOM[w.a] = hit ? hit[0] : ''; }); }
    return ROOM[name] || '';
  };
  const SHARE = { mano: ['material', 'The knowledge of the hand and of matter', 'Il sapere della mano e della materia'], carto: ['theme', 'The body as a map', 'Il corpo come mappa'],
    riposo: ['theme', 'Rest and wonder', 'Riposo e stupore'], liberta: ['theme', 'Spaces of freedom', 'Spazi di libertà'], incanto: ['theme', 'Enchantment', 'Incantamento'],
    scarto: ['material', 'Waste between the everyday and the cosmic', 'Lo scarto tra quotidiano e cosmico'], corpo: ['gesture', 'The knowledge of the body', 'Il sapere del corpo'],
    immagine: ['theme', 'The image', 'L’immagine'], processione: ['gesture', 'Procession', 'La processione'], tracce: ['material', 'Material traces', 'Tracce materiali'] };
  // every work of another room that has no connection gets two, with works of the same core in other rooms
  window.AST_SIM_LINKS = () => {
    const T = window.AST_TREE || { works: [] }, L = window.AST_TREE_LINKS || [], deg = {};
    L.forEach(l => { deg[l[0]] = (deg[l[0]] || 0) + 1; deg[l[1]] = (deg[l[1]] || 0) + 1; });
    const out = [], has = (a, b) => out.some(l => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a));
    T.works.filter(w => !w.s2 && !deg[w.a]).forEach(w => {
      const mates = T.works.filter(o => o.core === w.core && !o.s2 && o.a !== w.a).sort((x, y) => (deg[x.a] || 0) - (deg[y.a] || 0));
      let n = 0; for (const o of mates) { if (n >= 2) break; if (has(w.a, o.a)) { n++; continue; } const s = SHARE[w.core] || ['theme', '', ''];
        out.push([w.a, o.a, s[0], 'affinity', 2, s[1], s[2]]); deg[w.a] = (deg[w.a] || 0) + 1; deg[o.a] = (deg[o.a] || 0) + 1; n++; } });
    // SIMULATED: the whole Arsenale · Corderie is drawn as one map, so every work there gets at least two connections inside the Corderie
    // (works of the same core first, then the nearest rooms), not only towards the Giardini
    const R = w => window.AST_SIM_ROOM(w.a), cor = w => !w.s2 && /Corderie/.test(R(w)), num = w => +((R(w).match(/Sala (\d+)/) || [])[1] || 0), C = T.works.filter(cor), cd = {};
    const inC = n => C.some(w => w.a === n);
    [...L, ...out].forEach(l => { if (inC(l[0]) && inC(l[1])) { cd[l[0]] = (cd[l[0]] || 0) + 1; cd[l[1]] = (cd[l[1]] || 0) + 1; } });
    C.forEach(w => { if ((cd[w.a] || 0) >= 2) return;
      const mates = C.filter(o => o.a !== w.a && !has(w.a, o.a) && !L.some(l => (l[0] === w.a && l[1] === o.a) || (l[1] === w.a && l[0] === o.a)))
        .sort((x, y) => ((x.core === w.core ? 0 : 10) + Math.abs(num(x) - num(w)) + (cd[x.a] || 0) * .5) - ((y.core === w.core ? 0 : 10) + Math.abs(num(y) - num(w)) + (cd[y.a] || 0) * .5));
      for (const o of mates) { if ((cd[w.a] || 0) >= 2) break; const same = o.core === w.core, sh = SHARE[same ? w.core : o.core] || ['theme', '', ''];
        out.push([w.a, o.a, same ? sh[0] : 'place', 'affinity', same ? 2 : 1, same ? sh[1] : 'Neighbouring rooms of the Corderie', same ? sh[2] : 'Sale vicine delle Corderie']);
        cd[w.a] = (cd[w.a] || 0) + 1; cd[o.a] = (cd[o.a] || 0) + 1; } });
    return out;
  };
})();

/* SIMULATED: connections of proximity in Room 2 — works the curator placed next to each other, with the spatial reason she might write.
   Pairs are taken from the plan (neighbouring positions); the reasons are invented for the prototype. [pos a, pos b, en, it] */
window.AST_SIM_NEAR = [
  [1, 3, 'At the entrance, on the same wall: whoever comes in sees them together, the gold of the hands next to the red of the panels.', 'All’ingresso, sulla stessa parete: chi entra le vede insieme, l’oro delle mani accanto al rosso dei pannelli.'],
  [2, 4, 'On the long lower wall, one after the other: the film is watched sitting down, and looking up you meet Hlobo’s sculpture.', 'Sulla parete lunga in basso, una dopo l’altra: il film si guarda seduti, e alzando lo sguardo si incontra la scultura di Hlobo.'],
  [4, 5, 'In the middle of the room the two largest sculptures face each other: the visitor has to walk between them.', 'Al centro della sala le due sculture più grandi si fronteggiano: il visitatore deve passare in mezzo.'],
  [5, 6, 'The guardians stand at the threshold of the listening area: from here the sound of Smith’s songs begins.', 'Le figure guardiane stanno sulla soglia della zona di ascolto: da qui inizia il suono delle canzoni di Smith.'],
  [7, 8, 'The same low corner and the same dim light: the photographs hang above the black vessels, like a small altar.', 'Lo stesso angolo basso e la stessa luce soffusa: le fotografie sono appese sopra i vasi neri, come un piccolo altare.'],
  [9, 10, 'At the end of the room the two sounds mix: the hammocks are a few steps from the listening station, so one can rest and listen.', 'In fondo alla sala i due suoni si mescolano: le amache sono a pochi passi dalla stazione di ascolto, si può riposare e ascoltare.'],
  [10, 11, 'The last wall before the exit: after listening, the long print slows the walk down before leaving.', 'L’ultima parete prima dell’uscita: dopo l’ascolto, la lunga stampa rallenta il passo prima di uscire.']
];
