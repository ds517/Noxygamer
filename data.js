/* Noxygamer – demonstrasjonsdata.
   Alt her er eksempler til forhåndsvisning. Priser, prisutvikling, tilbud, poeng og stemmetall er IKKE verifiserte.
   I produksjon erstattes denne filen av en dataleverandør (affiliate-feeder, spill-API, CMS) bak samme struktur. */

window.NG = (() => {
  // Spesifikasjonsfelt: [nøkkel, etikett, enhet, retning]  retning: 1 = høyere er bedre, -1 = lavere er bedre, 0 = tekst, 2 = ja/nei (ja er bedre)
  const CATS = [
    { id: 'gaming-pc', name: 'Gaming-PC', group: 'PC', icon: 'pc', desc: 'Ferdigbygde og egendefinerte maskiner for alt fra 1080p til 4K.', specs: [['perf','Ytelsesindeks','',1],['cpu','Prosessor','',0],['gpu','Skjermkort','',0],['ram','Minne','GB',1],['ssd','Lagring','TB',1]] },
    { id: 'gaming-laptop', name: 'Gaming-laptop', group: 'PC', icon: 'laptop', desc: 'Bærbar ytelse med skjermkort i RTX 50-serien.', specs: [['perf','Ytelsesindeks','',1],['gpu','Skjermkort','',0],['screen','Skjerm','',0],['hz','Oppdateringsfrekvens','Hz',1],['ram','Minne','GB',1],['weight','Vekt','kg',-1]] },
    { id: 'skjermkort', name: 'Skjermkort', group: 'PC', icon: 'gpu', desc: 'Nvidia GeForce, AMD Radeon og Intel Arc.', specs: [['perf','Ytelsesindeks','',1],['rt','Raytracing-indeks','',1],['vram','Minne (VRAM)','GB',1],['tdp','Strømforbruk','W',-1],['up','Oppskalering','',0]] },
    { id: 'prosessorer', name: 'Prosessorer', group: 'PC', icon: 'cpu', desc: 'AMD Ryzen og Intel Core for spill og strømming.', specs: [['perf','Spillytelse','',1],['cores','Kjerner','',1],['boost','Maks klokke','GHz',1],['tdp','TDP','W',-1],['sock','Sokkel','',0]] },
    { id: 'lagring', name: 'Lagring', group: 'PC', icon: 'ssd', desc: 'NVMe-SSD-er for raske lastetider.', specs: [['cap','Kapasitet','TB',1],['read','Lesehastighet','MB/s',1],['gen','Grensesnitt','',0]] },
    { id: 'skjermer', name: 'Skjermer', group: 'Tilbehør', icon: 'monitor', desc: 'OLED, IPS, ultrawide og høy oppdateringsfrekvens.', specs: [['hz','Oppdateringsfrekvens','Hz',1],['res','Oppløsning','',0],['size','Størrelse','tommer',0],['panel','Panel','',0],['ms','Responstid','ms',-1]] },
    { id: 'headset', name: 'Headset', group: 'Tilbehør', icon: 'headset', desc: 'Trådløse og kablede headset for PC og konsoll.', specs: [['bat','Batteritid','timer',1],['weight','Vekt','g',-1],['anc','Aktiv støydemping','',2],['wl','Trådløs','',2],['plat','Fungerer med','',0]] },
    { id: 'tastatur', name: 'Tastatur', group: 'Tilbehør', icon: 'keyboard', desc: 'Mekaniske, magnetiske og lavprofil-tastatur.', specs: [['layout','Størrelse','',0],['sw','Brytere','',0],['wl','Trådløs','',2],['poll','Rapportfrekvens','Hz',1]] },
    { id: 'mus', name: 'Mus', group: 'Tilbehør', icon: 'mouse', desc: 'Lette konkurransemus og allround-modeller.', specs: [['weight','Vekt','g',-1],['dpi','Maks DPI','',1],['poll','Rapportfrekvens','Hz',1],['bat','Batteritid','timer',1],['wl','Trådløs','',2]] },
    { id: 'kontrollere', name: 'Kontrollere', group: 'Konsoll', icon: 'pad', desc: 'Håndkontrollere for PC, PlayStation, Xbox og Switch.', specs: [['plat','Plattform','',0],['wl','Trådløs','',2],['bat','Batteritid','timer',1],['hall','Hall-effekt-sticker','',2]] },
    { id: 'konsoller', name: 'Konsoller', group: 'Konsoll', icon: 'console', desc: 'PlayStation, Xbox, Nintendo og håndholdte PC-er.', specs: [['res','Maks oppløsning','',0],['fps','Maks bildefrekvens','fps',1],['ssd','Lagring','GB',1],['port','Bærbar','',2],['disc','Plateleser','',2]] },
    { id: 'gamingstoler', name: 'Gamingstoler', group: 'Tilbehør', icon: 'chair', desc: 'Stoler for lange økter.', specs: [['maxw','Maks brukervekt','kg',1],['mat','Materiale','',0],['recline','Lening','grader',1],['arm','Armlener','',0]] },
    { id: 'gamingbord', name: 'Gamingbord', group: 'Tilbehør', icon: 'desk', desc: 'Skrivebord med plass til hele oppsettet.', specs: [['width','Bredde','cm',1],['elec','Elektrisk hev/senk','',2],['load','Maks last','kg',1]] }
  ];

  // [navn, merke, kategori, demopris, spesifikasjoner, fordeler, ulemper]
  const P = [
    ['Startpakke 1080p','Noxygamer-bygg','gaming-pc',9000,{perf:28,cpu:'Ryzen 5 9600X',gpu:'Arc B580',ram:16,ssd:1},['Lav pris','Holder for e-sport i 1080p'],['Lite rom for 4K']],
    ['Allrounder 1440p','Noxygamer-bygg','gaming-pc',14500,{perf:51,cpu:'Ryzen 5 9600X',gpu:'Radeon RX 9070',ram:32,ssd:1},['God balanse mellom pris og ytelse','32 GB minne'],['Bare 1 TB lagring']],
    ['Konkurranse 1440p','Noxygamer-bygg','gaming-pc',21000,{perf:62,cpu:'Ryzen 7 9800X3D',gpu:'GeForce RTX 5070 Ti',ram:32,ssd:2},['Svært høy fps i skytespill','DLSS 4'],['Dyrere enn allrounderen']],
    ['Entusiast 4K','Noxygamer-bygg','gaming-pc',27000,{perf:70,cpu:'Ryzen 7 9800X3D',gpu:'GeForce RTX 5080',ram:32,ssd:2},['Klar for 4K'],['Høyt strømforbruk']],
    ['Flaggskip 4K','Noxygamer-bygg','gaming-pc',52000,{perf:100,cpu:'Ryzen 9 9950X3D',gpu:'GeForce RTX 5090',ram:64,ssd:4},['Raskeste oppsett','Også for innholdsproduksjon'],['Svært dyr','Krever kraftig strømforsyning']],

    ['Victus 15','HP','gaming-laptop',10000,{perf:24,gpu:'RTX 5050',screen:'15,6″ IPS',hz:144,ram:16,weight:2.3},['Rimelig inngang til PC-spill'],['Enkel skjerm']],
    ['Katana 15','MSI','gaming-laptop',13000,{perf:30,gpu:'RTX 5060',screen:'15,6″ IPS',hz:144,ram:16,weight:2.3},['Bra ytelse for prisen'],['Plastkabinett']],
    ['ROG Strix G16','ASUS','gaming-laptop',27000,{perf:48,gpu:'RTX 5070 Ti',screen:'16″ IPS',hz:240,ram:32,weight:2.5},['240 Hz skjerm','32 GB minne'],['Tung']],
    ['Legion Pro 7i','Lenovo','gaming-laptop',36000,{perf:58,gpu:'RTX 5080',screen:'16″ OLED',hz:240,ram:32,weight:2.7},['OLED-skjerm','God kjøling'],['Tung og stor lader']],
    ['Blade 16','Razer','gaming-laptop',50000,{perf:66,gpu:'RTX 5090',screen:'16″ OLED',hz:240,ram:32,weight:2.1},['Tynn aluminiumsdesign','Raskeste skjermkort'],['Svært dyr','Blir varm']],

    ['GeForce RTX 5090','Nvidia','skjermkort',30000,{perf:100,rt:100,vram:32,tdp:575,up:'DLSS 4'},['Raskeste skjermkort','32 GB minne'],['Ekstremt dyr','Svært høyt strømforbruk']],
    ['GeForce RTX 5080','Nvidia','skjermkort',13500,{perf:68,rt:70,vram:16,tdp:360,up:'DLSS 4'},['Sterk i 4K','God raytracing'],['16 GB kan bli trangt på sikt']],
    ['GeForce RTX 5070 Ti','Nvidia','skjermkort',9500,{perf:60,rt:61,vram:16,tdp:300,up:'DLSS 4'},['Beste balanse i Nvidias utvalg','16 GB minne'],['Høyere pris enn RX 9070 XT']],
    ['Radeon RX 9070 XT','AMD','skjermkort',8000,{perf:58,rt:50,vram:16,tdp:304,up:'FSR 4'},['Mye ytelse per krone','16 GB minne'],['Svakere raytracing enn Nvidia']],
    ['Radeon RX 9070','AMD','skjermkort',7000,{perf:51,rt:44,vram:16,tdp:220,up:'FSR 4'},['Effektiv','16 GB minne'],['Liten prisforskjell til XT']],
    ['GeForce RTX 5070','Nvidia','skjermkort',6800,{perf:48,rt:49,vram:12,tdp:250,up:'DLSS 4'},['DLSS 4 med bildegenerering'],['Bare 12 GB minne']],
    ['GeForce RTX 5060 Ti 16 GB','Nvidia','skjermkort',5200,{perf:36,rt:36,vram:16,tdp:180,up:'DLSS 4'},['Lavt strømforbruk','16 GB minne'],['Best i 1080p']],
    ['Arc B580','Intel','skjermkort',3300,{perf:28,rt:26,vram:12,tdp:190,up:'XeSS 2'},['Billigst med 12 GB'],['Driverne varierer mellom spill']],

    ['Ryzen 7 9800X3D','AMD','prosessorer',5800,{perf:100,cores:8,boost:5.2,tdp:120,sock:'AM5'},['Raskeste spillprosessor','3D V-Cache'],['Bare 8 kjerner']],
    ['Ryzen 9 9950X3D','AMD','prosessorer',8500,{perf:98,cores:16,boost:5.7,tdp:170,sock:'AM5'},['Topp i både spill og arbeid'],['Dyr']],
    ['Ryzen 7 7800X3D','AMD','prosessorer',4300,{perf:92,cores:8,boost:5.0,tdp:120,sock:'AM5'},['Fortsatt svært rask i spill'],['Eldre generasjon']],
    ['Core Ultra 9 285K','Intel','prosessorer',7000,{perf:82,cores:24,boost:5.7,tdp:125,sock:'LGA1851'},['Mange kjerner'],['Svakere i spill enn X3D']],
    ['Core Ultra 7 265K','Intel','prosessorer',4200,{perf:79,cores:20,boost:5.5,tdp:125,sock:'LGA1851'},['Bra til både spill og arbeid'],['Ny sokkel med få oppgraderinger']],
    ['Core i5-14600K','Intel','prosessorer',2900,{perf:80,cores:14,boost:5.3,tdp:125,sock:'LGA1700'},['Mye ytelse for prisen'],['Plattformen er ved veis ende']],
    ['Ryzen 5 9600X','AMD','prosessorer',2600,{perf:78,cores:6,boost:5.4,tdp:65,sock:'AM5'},['Lavt strømforbruk','Rimelig'],['Bare 6 kjerner']],

    ['990 Pro 2 TB','Samsung','lagring',2000,{cap:2,read:7450,gen:'PCIe 4.0'},['Rask og pålitelig'],['Ikke PCIe 5.0']],
    ['WD Black SN850X 2 TB','WD','lagring',1800,{cap:2,read:7300,gen:'PCIe 4.0'},['Laget for spill'],['Kan bli varm uten kjøleribbe']],
    ['T705 2 TB','Crucial','lagring',3500,{cap:2,read:14500,gen:'PCIe 5.0'},['Ekstremt rask'],['Krever PCIe 5.0 for full fart']],
    ['NV3 1 TB','Kingston','lagring',700,{cap:1,read:6000,gen:'PCIe 4.0'},['Billig'],['Tregere ved store filer']],

    ['ROG Swift PG27UCDM','ASUS','skjermer',11500,{hz:240,res:'3840×2160',size:27,panel:'QD-OLED',ms:0.03},['4K OLED i 240 Hz'],['Dyr']],
    ['Alienware AW3225QF','Dell','skjermer',12000,{hz:240,res:'3840×2160',size:32,panel:'QD-OLED',ms:0.03},['Stor 4K OLED','Buet panel'],['Krever kraftig skjermkort']],
    ['Odyssey OLED G6','Samsung','skjermer',8500,{hz:360,res:'2560×1440',size:27,panel:'QD-OLED',ms:0.03},['360 Hz','Perfekt for skytespill'],['Blank overflate speiler lys']],
    ['UltraGear 27GR95QE','LG','skjermer',6500,{hz:240,res:'2560×1440',size:27,panel:'WOLED',ms:0.03},['OLED til god pris'],['Lavere maks lysstyrke']],
    ['24G4X','AOC','skjermer',1700,{hz:180,res:'1920×1080',size:24,panel:'IPS',ms:1},['Billig og rask'],['Bare 1080p']],

    ['Arctis Nova Pro Wireless','SteelSeries','headset',3900,{bat:44,weight:337,anc:true,wl:true,plat:'PC, PlayStation'},['Aktiv støydemping','Byttbare batterier'],['Dyr']],
    ['Pro X 2 Lightspeed','Logitech','headset',2600,{bat:50,weight:345,anc:false,wl:true,plat:'PC, PlayStation, Switch'},['God lyd','Komfortabel'],['Ingen støydemping']],
    ['BlackShark V2 Pro','Razer','headset',2100,{bat:70,weight:320,anc:false,wl:true,plat:'PC, PlayStation'},['Lett','Lang batteritid'],['Enkel app']],
    ['Cloud III Wireless','HyperX','headset',1600,{bat:120,weight:330,anc:false,wl:true,plat:'PC, PlayStation, Switch'},['Svært lang batteritid','Rimelig'],['Mikrofonen er middels']],

    ['80HE','Wooting','tastatur',2200,{layout:'80 %',sw:'Magnetiske (Hall)',wl:false,poll:8000},['Justerbar aktivering','8000 Hz'],['Kun kablet']],
    ['Huntsman V3 Pro TKL','Razer','tastatur',2700,{layout:'TKL',sw:'Analog optisk',wl:false,poll:8000},['Rask og solid'],['Dyr']],
    ['G515 Lightspeed TKL','Logitech','tastatur',1600,{layout:'TKL',sw:'Lavprofil mekanisk',wl:true,poll:1000},['Tynn og trådløs'],['Lavere rapportfrekvens']],
    ['Apex Pro TKL','SteelSeries','tastatur',2500,{layout:'TKL',sw:'Magnetiske (OmniPoint)',wl:false,poll:1000},['Justerbar aktivering','OLED-display'],['Høy pris']],

    ['Viper V3 Pro','Razer','mus',1900,{weight:54,dpi:35000,poll:8000,bat:95,wl:true},['Svært lett','8000 Hz'],['Ingen RGB']],
    ['Pro X Superlight 2','Logitech','mus',1800,{weight:60,dpi:32000,poll:8000,bat:95,wl:true},['Populær blant proffer','Lang batteritid'],['Få knapper']],
    ['DeathAdder V3 Pro','Razer','mus',1700,{weight:63,dpi:30000,poll:4000,bat:90,wl:true},['Ergonomisk form'],['Kun for høyrehendte']],
    ['EC2-CW','Zowie','mus',1600,{weight:77,dpi:3200,poll:1000,bat:70,wl:true},['Enkel og trygg form'],['Tyngre','Lav DPI']],
    ['G305 Lightspeed','Logitech','mus',450,{weight:99,dpi:12000,poll:1000,bat:250,wl:true},['Billig trådløs mus'],['Tung med AA-batteri']],

    ['Xbox Wireless Controller','Microsoft','kontrollere',700,{plat:'Xbox, PC',wl:true,bat:40,hall:false},['Fungerer med det meste på PC'],['Bruker AA-batterier']],
    ['DualSense','Sony','kontrollere',800,{plat:'PS5, PC',wl:true,bat:8,hall:false},['Haptikk og adaptive avtrekkere'],['Kort batteritid']],
    ['DualSense Edge','Sony','kontrollere',2500,{plat:'PS5, PC',wl:true,bat:6,hall:false},['Bakknapper og byttbare sticker'],['Dyr','Kort batteritid']],
    ['Ultimate 2 Wireless','8BitDo','kontrollere',700,{plat:'PC, Switch',wl:true,bat:20,hall:true},['Hall-effekt-sticker mot drift'],['Ikke for PlayStation']],
    ['Switch 2 Pro Controller','Nintendo','kontrollere',1000,{plat:'Switch 2',wl:true,bat:40,hall:false},['Lang batteritid'],['Kun Switch']],

    ['PlayStation 5 Pro','Sony','konsoller',9000,{res:'4K',fps:120,ssd:2000,port:false,disc:false},['Raskeste PlayStation','2 TB lagring'],['Plateleser selges separat']],
    ['PlayStation 5 Digital','Sony','konsoller',5500,{res:'4K',fps:120,ssd:825,port:false,disc:false},['Stort spillbibliotek'],['Lite lagring']],
    ['Xbox Series X','Microsoft','konsoller',7000,{res:'4K',fps:120,ssd:1000,port:false,disc:true},['Game Pass','Plateleser'],['Få eksklusive spill']],
    ['Xbox Series S','Microsoft','konsoller',4000,{res:'1440p',fps:120,ssd:512,port:false,disc:false},['Billig inngang til Game Pass'],['Lite lagring']],
    ['Nintendo Switch 2','Nintendo','konsoller',5000,{res:'4K i dokk',fps:120,ssd:256,port:true,disc:false},['Bærbar og stue','Nintendos egne spill'],['Svakere enn PS5']],
    ['Steam Deck OLED','Valve','konsoller',6500,{res:'800p',fps:90,ssd:512,port:true,disc:false},['Hele Steam-biblioteket','OLED-skjerm'],['Lav oppløsning']],

    ['Titan Evo','Secretlab','gamingstoler',6000,{maxw:130,mat:'Kunstskinn / stoff',recline:165,arm:'4D'},['Justerbar korsryggstøtte'],['Hard pute for noen']],
    ['HERO','noblechairs','gamingstoler',5000,{maxw:150,mat:'Kunstskinn',recline:135,arm:'4D'},['Tåler høy vekt'],['Mindre lening']],
    ['Iskur V2','Razer','gamingstoler',6500,{maxw:136,mat:'Kunstskinn',recline:152,arm:'4D'},['Justerbar korsrygg'],['Dyr']],

    ['Magnus Pro','Secretlab','gamingbord',8000,{width:150,elec:true,load:120,},['Elektrisk','Kabelstyring'],['Dyr']],
    ['Arena','Arozzi','gamingbord',3500,{width:160,elec:false,load:80},['Stor musmatte-overflate'],['Ikke hev/senk']],
    ['E7','Flexispot','gamingbord',5500,{width:160,elec:true,load:125},['Høy maks last','Stille motor'],['Plate selges ofte separat']]
  ];

  const products = P.map(([name,brand,cat,price,s,pros,cons],i)=>({id:'p'+i,name,brand,cat,price,s,pros,cons}));

  // Spill som er utgitt. Fakta: utvikler, år, plattformer, sjanger. Pris er demo.
  // [navn, utvikler, utgiver, år, plattformer, sjangre, flerspiller, gratis, PEGI ('' = ikke oppgitt), demopris, beskrivelse]
  const G = [
    ['Elden Ring','FromSoftware','Bandai Namco',2022,['PC','PlayStation','Xbox'],['Action','RPG','Open world'],true,false,'16',499,'Et krevende action-rollespill i en stor åpen verden, med frie veivalg og vanskelige bosser.'],
    ["Baldur's Gate 3",'Larian Studios','Larian Studios',2023,['PC','PlayStation','Xbox'],['RPG','Strategi'],true,false,'18',599,'Et turbasert rollespill basert på Dungeons & Dragons, der valgene dine former historien. Kan spilles i samarbeid.'],
    ['Cyberpunk 2077','CD Projekt Red','CD Projekt',2020,['PC','PlayStation','Xbox','Nintendo Switch'],['Action','RPG','Open world'],false,false,'18',499,'Et action-rollespill i den futuristiske byen Night City.'],
    ['Counter-Strike 2','Valve','Valve',2023,['PC'],['FPS','Multiplayer'],true,true,'',0,'Det konkurransepregede lagskytespillet der to lag kjemper om runder.'],
    ['Fortnite','Epic Games','Epic Games',2017,['PC','PlayStation','Xbox','Nintendo Switch','Mobil'],['Battle royale','Multiplayer'],true,true,'12',0,'Battle royale der du bygger, skyter og overlever til du står igjen alene.'],
    ['Minecraft','Mojang Studios','Xbox Game Studios',2011,['PC','PlayStation','Xbox','Nintendo Switch','Mobil'],['Survival','Simulation','Open world'],true,false,'7',299,'Bygg, utforsk og overlev i en verden av blokker, alene eller med venner.'],
    ['Stardew Valley','ConcernedApe','ConcernedApe',2016,['PC','PlayStation','Xbox','Nintendo Switch','Mobil'],['Simulation','Indie'],true,false,'7',149,'Overta en gammel gård og bygg opp et nytt liv på landsbygda.'],
    ['Mario Kart World','Nintendo','Nintendo',2025,['Nintendo Switch'],['Racing','Multiplayer'],true,false,'3',799,'Bilracing i en sammenhengende verden, med opptil 24 førere i løpene.'],
    ['Forza Horizon 5','Playground Games','Xbox Game Studios',2021,['PC','Xbox','PlayStation'],['Racing','Open world'],true,false,'3',499,'Åpen verden-racing i et stort Mexico.'],
    ['Microsoft Flight Simulator 2024','Asobo Studio','Xbox Game Studios',2024,['PC','Xbox'],['Simulation'],true,false,'3',699,'Flysimulator der du kan fly over hele jordkloden.'],
    ['League of Legends','Riot Games','Riot Games',2009,['PC'],['Strategi','Multiplayer'],true,true,'12',0,'Lagbasert strategispill (MOBA) der to lag på fem kjemper om å ødelegge motstanderens base.'],
    ['Resident Evil 4','Capcom','Capcom',2023,['PC','PlayStation','Xbox'],['Horror','Action'],false,false,'18',399,'Nyversjon av skrekkklassikeren der Leon S. Kennedy skal redde presidentens datter.'],
    ['Hollow Knight: Silksong','Team Cherry','Team Cherry',2025,['PC','PlayStation','Xbox','Nintendo Switch'],['Indie','Action','Adventure'],false,false,'',219,'Et utfordrende 2D-eventyr (metroidvania) der du spiller som Hornet.'],
    ['Helldivers 2','Arrowhead Game Studios','Sony Interactive Entertainment',2024,['PC','PlayStation','Xbox'],['FPS','Multiplayer'],true,false,'',399,'Samarbeidsskyting for opptil fire spillere som kjemper for «Super Earth».'],
    ['Hades II','Supergiant Games','Supergiant Games',2025,['PC','Nintendo Switch'],['Action','Indie'],false,false,'',299,'Et roguelike-actionspill fra den greske mytologien, der du spiller som Melinoë.']
  ];
  const games = G.map(([name,dev,pub,year,plat,genres,mp,f2p,pegi,price,desc],i)=>({id:'g'+i,name,dev,pub,year,plat,genres,mp,f2p,pegi,price,desc}));

  // Kommende utgivelser. Datoer hentet fra offentlige utgivelseslister 20.12.2026 (se kilder i appen). Kan endres.
  const upcoming = [
    {name:'Stranger Than Heaven',date:'2027-01-15',plat:['PS5','Xbox','PC']},
    {name:'Witchbrook',date:'2027-01-28',plat:['PC','PS5','Xbox','Switch 2']},
    {name:'Until Dawn 2',date:'2027-01-28',plat:['PS5']},
    {name:'Metroid Ravenous',date:'2027-01-28',plat:['Switch 2']},
    {name:'Metro 2039',date:'2027-02-04',plat:['PS5','Xbox','PC']},
    {name:'Tomb Raider: Legacy of Atlantis',date:'2027-02-12',plat:['PS5','Xbox','Switch 2','PC']},
    {name:'Persona 4 Revival',date:'2027-02-18',plat:['PS5','Xbox','PC']},
    {name:'Fable',date:'2027-02-23',plat:['Xbox','PS5','PC']},
    {name:'God of War Laufey',date:'2027-05-20',plat:['PS5']},
    {name:'Squadron 42',date:'2027-06-30',plat:['PC']}
  ];
  const upcomingSources = [
    ['Wikipedia: Fable (2027)','https://en.wikipedia.org/wiki/Fable_(2027_video_game)'],
    ['GamesRadar: New games 2027','https://www.gamesradar.com/video-game-release-dates/'],
    ['Dexerto: 2027 release calendar','https://www.dexerto.com/gaming/2027-video-game-release-calendar-new-games-3435946/'],
    ['gamescomingout.com: Games coming out in 2027','https://gamescomingout.com/games-coming-out-2027']
  ];

  // Redaksjonelt: veiledninger uten nyhetspåstander. Merket som demoartikler.
  const articles = [
    {id:'a1',cat:'Guide',title:'RTX 5080 eller RTX 5070 Ti: Hvilket skjermkort bør du velge?',lead:'De to kortene ligger nær hverandre i ytelse, men prisforskjellen er stor. Slik finner du ut hva som lønner seg for deg.',min:6,date:'2026-12-18',hue:'red',rel:['p11','p12'],body:[
      ['Kort fortalt','For de fleste som spiller i 1440p er RTX 5070 Ti det smarteste kjøpet. RTX 5080 gir mer å gå på i 4K, men koster betydelig mer for en relativt liten økning i bildefrekvens.'],
      ['Hva er forskjellen?','Begge kortene har 16 GB minne og støtter DLSS 4 med bildegenerering. RTX 5080 har flere beregningsenheter og trekker mer strøm, så du må regne med en kraftigere strømforsyning.'],
      ['Når lønner RTX 5080 seg?','Hvis du har eller skal kjøpe en 4K-skjerm med høy oppdateringsfrekvens, og vil ha raytracing på høyeste nivå, er det verdt å se på RTX 5080. Bruk sammenligningen vår for å se forskjellen side om side.']]},
    {id:'a2',cat:'Guide',title:'Slik bygger du din første gaming-PC',lead:'Det er enklere enn mange tror. Her er rekkefølgen, delene du trenger og feilene du bør unngå.',min:9,date:'2026-12-15',hue:'navy',rel:['p18','p13'],body:[
      ['Delene du trenger','Prosessor, hovedkort, minne, lagring, skjermkort, strømforsyning, kabinett og kjøler. Prosessoren og hovedkortet må ha samme sokkel, for eksempel AM5 eller LGA1851.'],
      ['Rekkefølgen','Monter prosessor, minne og SSD på hovedkortet før det settes i kabinettet. Deretter strømforsyning, skjermkort og kabler. Test at maskinen starter før du rydder kablene.'],
      ['Vanlige feil','Glemme strømkabelen til skjermkortet, sette minnet i feil spor og velge for svak strømforsyning. PC-byggeren vår sjekker sokkel og strømbehov for deg.']]},
    {id:'a3',cat:'Hardware',title:'OLED eller IPS: Hvilken gamingskjerm passer deg?',lead:'OLED gir perfekt svart og lynrask respons, IPS er rimeligere og tåler statiske bilder bedre.',min:5,date:'2026-12-12',hue:'blue',rel:['p31','p33'],body:[
      ['OLED','Hver piksel lyser selv, som gir uendelig kontrast og nesten øyeblikkelig responstid. Passer godt for både skytespill og filmatiske spill. Statiske elementer over svært lang tid kan gi innbrenning.'],
      ['IPS','Gode farger og høy lysstyrke til lavere pris. Responstiden er tregere enn OLED, men mer enn god nok for de fleste.'],
      ['Vårt råd','Har du budsjett og spiller mye i mørke rom: OLED. Vil du ha mest mulig skjerm for pengene, eller bruker PC-en mye til kontorarbeid: IPS.']]},
    {id:'a4',cat:'Guide',title:'Kablet eller trådløs mus til spill?',lead:'Moderne trådløse mus er like raske som kablede. Dette er det som faktisk betyr noe.',min:4,date:'2026-12-09',hue:'red',rel:['p42','p43'],body:[
      ['Forsinkelse','Gode trådløse mus med egen mottaker har i praksis like lav forsinkelse som kablede. Bluetooth er tregere og bør unngås til konkurransespill.'],
      ['Vekt og form','Vekt og form betyr mer enn sensoren. Under 65 gram føles lett, og formen må passe hånden og grepet ditt.'],
      ['Rapportfrekvens','4000 og 8000 Hz gir litt jevnere bevegelser på skjermer med høy oppdateringsfrekvens, men koster batteritid.']]},
    {id:'a5',cat:'Spillutgivelser',title:'Kommende spill i 2027: Datoene som er bekreftet',lead:'Fra Fable til God of War Laufey. Vi har samlet utgivelsene som har fått fast dato.',min:3,date:'2026-12-20',hue:'navy',rel:[],sources:true,body:[
      ['Januar og februar','Starten av 2027 er tett: Stranger Than Heaven kommer 15. januar, og 28. januar kommer både Witchbrook, Until Dawn 2 og Metroid Ravenous. I februar følger Metro 2039, Tomb Raider: Legacy of Atlantis, Persona 4 Revival og Fable.'],
      ['Senere i året','God of War Laufey er satt til 20. mai, og Squadron 42 til 30. juni. Se hele kalenderen for plattformer og nedtelling.'],
      ['Merk','Datoene er hentet fra offentlige utgivelseslister 20. desember 2026 og kan bli endret av utgiverne.']]},
    {id:'a6',cat:'Hardware',title:'Hvor mye VRAM trenger du egentlig?',lead:'8, 12 eller 16 GB? Svaret avhenger av oppløsningen din og spillene du spiller.',min:5,date:'2026-12-05',hue:'blue',rel:['p16','p15'],body:[
      ['1080p','12 GB holder godt for nesten alle spill i dag.'],
      ['1440p','16 GB gir god margin, særlig med høye teksturer og raytracing.'],
      ['4K','16 GB er et minimum for de tyngste spillene. Med RTX 5090 får du 32 GB.']]}
  ];

  const polls = [
    {id:'konsoll',cat:'Plattform',q:'Hvilken konsoll bruker du mest?',o:['PlayStation 5','Xbox Series X|S','Nintendo Switch / Switch 2','PC'],v:[46,28,15,11],ends:'2027-01-31'},
    {id:'gpu',cat:'Hardware',q:'Nvidia eller AMD?',o:['Nvidia','AMD','Intel','Bryr meg ikke'],v:[52,33,4,11],ends:'2027-01-15'},
    {id:'budsjett',cat:'Utstyr',q:'Hvor mye bruker du på gamingutstyr i året?',o:['Under 2 000 kr','2 000–5 000 kr','5 000–15 000 kr','Over 15 000 kr'],v:[24,35,28,13],ends:'2027-02-28'},
    {id:'2027',cat:'Spill',q:'Hvilket 2027-spill gleder du deg mest til?',o:['Fable','God of War Laufey','Metro 2039','Persona 4 Revival'],v:[31,38,17,14],ends:'2027-02-01'}
  ];

  // Quiz-motor: hvert svar gir poeng til resultatnøkler. Høyest poengsum vinner.
  const quizzes = [
    {id:'konsoll',title:'Hvilken konsoll bør du kjøpe?',desc:'Fem spørsmål om budsjett, spill og hvor du spiller.',kind:'match',q:[
      ['Hvor spiller du mest?',[['I sofaen foran TV-en',{ps:2,xbox:2}],['På farten',{switch:2,deck:2}],['Ved skrivebordet',{pc:3,deck:1}],['Litt overalt',{switch:3}]]],
      ['Hva er budsjettet?',[['Under 5 000 kr',{xboxs:3,switch:1}],['5 000–7 000 kr',{switch:2,deck:2,ps:1}],['7 000–10 000 kr',{ps:2,xbox:2}],['Mer enn 10 000 kr',{pc:3,ps:1}]]],
      ['Hvilke spill frister mest?',[['Store historiedrevne eventyr',{ps:3}],['Nintendo-figurer og familiespill',{switch:3}],['Game Pass og mange spill for en fast pris',{xbox:2,xboxs:2}],['Alt på Steam',{deck:2,pc:2}]]],
      ['Spiller du med venner på nett?',[['Ja, nesten alltid',{ps:1,xbox:1,pc:1}],['Av og til',{switch:1,xboxs:1}],['Nei, mest alene',{ps:1,deck:1}]]],
      ['Hvor viktig er grafikken?',[['Superviktig',{pc:2,ps:2}],['Ganske viktig',{xbox:2,ps:1}],['Gameplay betyr mer',{switch:2,deck:1,xboxs:1}]]]],
     res:{ps:['PlayStation 5 Pro','De store eksklusive eventyrene og topp grafikk i stua.',['p52','p53']],xbox:['Xbox Series X','Game Pass gir deg et stort bibliotek for en fast månedspris, med plateleser.',['p54']],xboxs:['Xbox Series S','Billigste vei til Game Pass og moderne spill.',['p55']],switch:['Nintendo Switch 2','Spill både på TV og på farten, med Nintendos egne serier.',['p56']],deck:['Steam Deck OLED','Hele Steam-biblioteket i lomma.',['p57']],pc:['Gaming-PC','Mest fleksibilitet og best grafikk. Se byggene våre eller lag ditt eget.',['p2','p1']]}},
    {id:'headset',title:'Finn ditt neste gaming-headset',desc:'Plattform, budsjett, komfort og funksjoner.',kind:'match',q:[
      ['Hvor spiller du?',[['PC',{steel:1,logi:1,razer:1,hyper:1}],['PlayStation',{steel:2,razer:1}],['Switch',{logi:2,hyper:2}]]],
      ['Budsjett?',[['Under 2 000 kr',{hyper:3}],['2 000–3 000 kr',{razer:2,logi:2}],['Over 3 000 kr',{steel:3}]]],
      ['Hva er viktigst?',[['Batteritid',{hyper:3,razer:1}],['Støydemping',{steel:3}],['Lav vekt',{razer:3}],['Lydkvalitet',{logi:2,steel:1}]]]],
     res:{steel:['Arctis Nova Pro Wireless','Aktiv støydemping og byttbare batterier.',['p34']],logi:['Logitech Pro X 2 Lightspeed','Komfortabel og med god lyd på tvers av plattformer.',['p35']],razer:['Razer BlackShark V2 Pro','Lett med lang batteritid.',['p36']],hyper:['HyperX Cloud III Wireless','Ekstremt lang batteritid til lav pris.',['p37']]}},
    {id:'laptop',title:'Hvilken gaming-laptop passer deg?',desc:'Budsjett, spill og hvor mye du bærer den.',kind:'match',q:[
      ['Budsjett?',[['Under 12 000 kr',{hp:3}],['12 000–20 000 kr',{msi:3}],['20 000–35 000 kr',{asus:3}],['Over 35 000 kr',{lenovo:2,razer:2}]]],
      ['Hva spiller du?',[['E-sport (CS2, Valorant)',{hp:1,msi:2}],['Store AAA-spill',{asus:1,lenovo:2,razer:1}],['Litt av alt',{msi:1,asus:2}]]],
      ['Hvor mye skal den bæres?',[['Nesten aldri',{lenovo:2,asus:1}],['Noen ganger',{msi:1,asus:1}],['Hver dag',{razer:3}]]]],
     res:{hp:['HP Victus 15','Rimeligste vei inn i PC-spill.',['p5']],msi:['MSI Katana 15','Mye ytelse for prisen.',['p6']],asus:['ASUS ROG Strix G16','240 Hz skjerm og RTX 5070 Ti.',['p7']],lenovo:['Lenovo Legion Pro 7i','OLED-skjerm og RTX 5080.',['p8']],razer:['Razer Blade 16','Tynn og kraftig, laget for å bæres.',['p9']]}},
    {id:'gamer',title:'Hvilken type gamer er du?',desc:'En personlighetstest for spillere.',kind:'match',q:[
      ['Hva gir deg mest glede?',[['Å vinne',{comp:3}],['Å oppdage noe nytt',{exp:3}],['En god historie',{story:3}],['Å spille med venner',{social:3}],['Å planlegge perfekt',{strat:3}]]],
      ['Du har én kveld fri. Du …',[['Kjører rangerte kamper',{comp:2}],['Utforsker et ukjent område',{exp:2}],['Spiller videre i et rollespill',{story:2}],['Samler gjengen på Discord',{social:2}],['Bygger og optimaliserer',{strat:2}]]],
      ['Favorittsjangeren din?',[['Skytespill',{comp:2,social:1}],['Åpen verden',{exp:2}],['Rollespill',{story:2}],['Strategi og simulering',{strat:2}]]]],
     res:{comp:['Konkurrenten','Du lever for seieren og forbedring.',['g3','g10']],exp:['Utforskeren','Du må se hva som er bak neste fjell.',['g0','g5']],story:['Historiefortelleren','Du spiller for fortellingen og karakterene.',['g1','g2']],social:['Den sosiale','Spill er best sammen med andre.',['g4','g13']],strat:['Strategen','Du elsker å planlegge og optimalisere.',['g10','g9']]}},
    {id:'spill',title:'Finn ditt neste spill',desc:'Sjanger, plattform og spillestil.',kind:'match',q:[
      ['Hva vil du føle?',[['Adrenalin',{fps:3}],['Ro og hygge',{cozy:3}],['Spenning og frykt',{horror:3}],['Mestring',{hard:3}]]],
      ['Alene eller sammen?',[['Alene',{horror:1,hard:2}],['Sammen',{fps:2,cozy:1}]]],
      ['Hvor mye tid har du?',[['Korte økter',{fps:2,cozy:1}],['Lange kvelder',{hard:2,horror:1}]]]],
     res:{fps:['Skyting med venner','Rask action og lagspill.',['g13','g3','g4']],cozy:['Hyggelige spill','Rolige spill å slappe av med.',['g6','g5']],horror:['Skrekk','Spill som får pulsen opp.',['g11']],hard:['Utfordrende eventyr','Krevende spill som belønner innsats.',['g0','g12','g14']]}},
    {id:'oppsett',title:'Vurder gaming-oppsettet ditt',desc:'Finn ut hva du bør oppgradere først.',kind:'match',q:[
      ['Hvor gammel er skjermen din?',[['Under 60 Hz eller eldre enn 6 år',{skjerm:4}],['144 Hz',{skjerm:1}],['240 Hz eller OLED',{}]]],
      ['Hvordan går nye spill?',[['Hakker selv på lave innstillinger',{gpu:4}],['Greit på medium',{gpu:2}],['Flytende på høy',{}]]],
      ['Hva slags mus har du?',[['Kontormus',{mus:3}],['Eldre gamingmus',{mus:1}],['Ny lett gamingmus',{}]]],
      ['Hva slags lyd bruker du?',[['TV- eller skjermhøyttalere',{headset:3}],['Billige ørepropper',{headset:2}],['Gaming-headset',{}]]]],
     res:{skjerm:['Oppgrader skjermen','En skjerm med høy oppdateringsfrekvens gir størst forbedring for deg.',['p32','p33']],gpu:['Oppgrader skjermkortet','Skjermkortet er flaskehalsen din.',['p13','p12']],mus:['Oppgrader musa','En lett gamingmus gjør mer enn du tror.',['p42','p44']],headset:['Skaff et headset','Bedre lyd hjelper både innlevelse og å høre fiender.',['p37','p35']]}},
    {id:'kunnskap',title:'Hvor god er gamingkunnskapen din?',desc:'Åtte spørsmål om historie, hardware og spill.',kind:'score',q:[
      ['Hva står GPU for?',['Graphics Processing Unit','General Power Unit','Game Performance Upgrade','Graphic Pixel Utility'],0],
      ['Hvilket selskap lager Ryzen-prosessorer?',['Intel','AMD','Nvidia','Qualcomm'],1],
      ['Hva betyr 144 Hz på en skjerm?',['Lysstyrken','At skjermen kan vise 144 bilder i sekundet','Antall farger','Strømforbruket'],1],
      ['Hvilket studio laget Minecraft?',['Mojang Studios','Valve','Epic Games','Nintendo'],0],
      ['Hva heter Nintendos konsoll fra 2025?',['Switch Pro','Wii 2','Switch 2','Nintendo One'],2],
      ['Hva er DLSS?',['En kabeltype','Nvidias AI-baserte oppskalering','En spillmotor','En lydstandard'],1],
      ['Hvilken sjanger er Counter-Strike 2?',['Strategi','Racing','Førstepersons skytespill','Rollespill'],2],
      ['Hvilket år kom den første PlayStation i Europa?',['1991','1995','1999','2001'],1]]}
  ];

  const builderExtra = {
    mobo:[{id:'b650',name:'B650-hovedkort',sock:'AM5',price:1800},{id:'x870',name:'X870-hovedkort',sock:'AM5',price:3200},{id:'z890',name:'Z890-hovedkort',sock:'LGA1851',price:3000},{id:'b760',name:'B760-hovedkort',sock:'LGA1700',price:1500}],
    ram:[{id:'r16',name:'16 GB DDR5',gb:16,price:700},{id:'r32',name:'32 GB DDR5',gb:32,price:1300},{id:'r64',name:'64 GB DDR5',gb:64,price:2600}],
    psu:[{id:'w650',name:'650 W',w:650,price:900},{id:'w850',name:'850 W',w:850,price:1400},{id:'w1000',name:'1000 W',w:1000,price:2000},{id:'w1200',name:'1200 W',w:1200,price:2800}],
    case:[{id:'c1',name:'Kompakt mid-tower',price:900},{id:'c2',name:'Mid-tower med glass og 3 vifter',price:1400},{id:'c3',name:'Stor full-tower',price:2200}]
  };

  const setups = [
    {id:'budsjett',name:'Budsjettoppsett',desc:'Alt du trenger for 1080p-spill uten å sprenge budsjettet.',items:['p0','p33','p46','p40','p37']},
    {id:'konkurranse',name:'Konkurranseoppsett',desc:'Høy fps og lav forsinkelse for skytespill.',items:['p2','p31','p42','p38','p35']},
    {id:'premium',name:'Premiumoppsett 4K',desc:'Det beste av det beste.',items:['p4','p30','p34','p39','p58','p61']},
    {id:'stue',name:'Stueoppsett',desc:'Konsoll i sofaen.',items:['p52','p48','p34']},
    {id:'liten',name:'Lite rom',desc:'Kompakt og ryddig.',items:['p7','p40','p43','p36']}
  ];

  return {CATS,products,games,upcoming,upcomingSources,articles,polls,quizzes,builderExtra,setups};
})();
