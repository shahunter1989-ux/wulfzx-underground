import { layer } from './project.js';

const text = (name, value, x, y, w, h, size, ink, extra = {}) =>
  layer('text', name, {text:value,x,y,w,h,size,ink,weight:0,bold:true,...extra});
const block = (name, x,y,w,h,fill, extra = {}) =>
  layer('shape',name,{x,y,w,h,fill,variant:'square',weight:0,...extra});
const effect = (name, variant, x,y,w,h,fill,opacity = 1) =>
  layer('effect',name,{variant,x,y,w,h,fill,opacity});
const photo = (x,y,w,h,fill,ink,extra = {}) =>
  layer('image','Template photo',{x,y,w,h,fill,ink,size:23,font:'mono',fit:'contain',padPhoto:true,...extra});
const frame = (name,x,y,w,h,fill,weight,variant,stroke = '#ffffff') =>
  layer('frame',name,{x,y,w,h,fill,weight,variant,stroke});
const styleIndex = (themes, theme) => Math.max(0, themes.indexOf(theme));
const display = {font:'condensed'};
const editorial = {font:'serif'};
const label = {font:'mono',spacing:3};
const left = {align:'left'};
const black = '#181515', cream = '#fff2d4';

function comic(theme) {
  if (theme === 'Manga') return {
    background:'#f6f2e9',
    layers:[
      photo(188,60,664,1080,'#d7dce1','#323641',{gray:100,contrast:134}),
      effect('Ink speed lines','rays',188,60,664,700,'#171c27',.38),
      block('Spine',32,60,156,1080,'#1d2330'),
      block('Issue panel',32,60,156,143,'#bd2941'),
      text('Volume','VOL. 01',35,98,150,52,28,'#ffffff',label),
      text('Series title','AFTER\nTHE\nSIGNAL',35,244,150,328,64,'#faf4e8',{...display,leading:.98,wrap:true}),
      text('Imprint','WZXU',32,1024,156,68,23,'#faf4e8',label),
      effect('Lower ink wash','fade',188,744,664,396,'#111421'),
      text('Chapter title','THE CITY WITHOUT DAWN',218,1000,600,75,45,'#ffffff',display),
      frame('Ink border',28,56,828,1088,'#171c27',8)
    ]
  };
  const action = theme === 'Action';
  const paper = action ? '#ffb536' : '#ffe847';
  const red = action ? '#ff5033' : '#c52437';
  const blue = action ? '#503191' : '#268c9a';
  const picture = action ? [0,185,900,960] : [32,302,836,785];
  return {background:paper,layers:[
    photo(...picture,blue,'#ffffff',{contrast:115,saturation:128}),
    effect('Action rays','rays',...picture,paper,.29),
    effect('Printed halftone','halftone',...picture,black,.24),
    block('Masthead strip',0,0,900,74,red),
    text('Publisher','WZXU COMICS',25,8,478,58,32,cream,{...label,...left}),
    text('Cover date','OCTOBER  •  $4.99',528,8,356,58,24,cream,label),
    block('Issue box',36,97,131,165,cream,{stroke:black,weight:7}),
    text('Issue number','ISSUE\n01',42,103,120,144,44,black,{...display,leading:1.03}),
    text('Series title',action ? 'CITY IN\nOVERDRIVE' : 'MIDNIGHT\nPATROL',175,93,693,250,123,cream,
      {...display,outline:true,stroke:black,weight:13,angle:-5,leading:.87,italic:true}),
    ...(action ? [] : [frame('Ink border',27,298,846,795,black,9)]),
    layer('bubble','Cover dialogue',{x:542,y:711,w:294,h:153,text:action ? 'HIT THE GAS!' : 'Look out below!',variant:'burst',
      size:38,fill:paper,ink:black,stroke:black,weight:6,font:'comic',bold:true,angle:9}),
    block('Story strip',0,1087,900,113,red),
    text('Cover story',action ? 'ONE CITY. ZERO BRAKES.' : 'THE NIGHT THE SKY CRACKED!',35,1100,830,79,49,cream,{...display,italic:true}),
    frame('Outside print border',8,8,884,1184,black,8)
  ]};
}

const wantedStyles = {
  Western: {paper:'#dfb77e',ink:'#492519',accent:'#842f23',head:'WANTED',font:'slab'},
  Retro: {paper:'#eee1bd',ink:'#271d18',accent:'#ad3026',head:'PUBLIC NOTICE',font:'condensed'},
  Humorous: {paper:'#ffe176',ink:'#272039',accent:'#b01b4b',head:'WANTED!',font:'condensed'},
  Fantasy: {paper:'#cebc99',ink:'#24241e',accent:'#3f5228',head:'BOUNTY NOTICE',font:'serif'}
};
function wanted(theme) {
  if (theme === 'Futuristic') {
    const mint = '#79ffce', white = '#e3fff5', navy = '#101c2d';
    return {background:navy,layers:[
      effect('Terminal scanlines','scanlines',0,0,900,1200,mint,.11),
      block('Header stripe',38,42,824,69,mint),
      text('Authority','WZXU ORBITAL SECURITY',45,45,720,61,30,navy,{...label,...left}),
      text('Alert headline','FUGITIVE ALERT',36,120,827,145,106,white,display),
      photo(58,296,500,574,'#263951',mint,{saturation:76,contrast:114}),
      frame('Evidence frame',52,290,512,586,mint,6),
      text('Dossier number','CASE NO.\nZX–041',586,297,266,131,35,mint,{...label,...left}),
      text('Subject name','MILO\nQUINN',580,476,290,154,68,white,{...display,...left,leading:.88}),
      text('Reward','10,000 CR',581,712,290,99,52,mint,{...display,...left}),
      block('Rule',42,928,816,4,mint),
      text('Allegation','WANTED FOR GRAND SNACK THEFT',35,954,830,84,41,white,display),
      text('Footer','REPORT SIGHTINGS TO SECTOR 09',38,1060,824,68,29,mint,label)
    ]};
  }
  const {paper,ink,accent,head,font} = wantedStyles[theme] || wantedStyles.Western;
  const centered = theme !== 'Retro';
  const subject = theme === 'Humorous' ? 'THE SNACK BANDIT' : 'MILO QUINN';
  return {background:paper,layers:[
    effect('Aged paper speckles','paper',0,0,900,1200,ink,.35),
    frame('Printed border',18,18,864,1164,ink,theme === 'Fantasy' ? 21 : 5,
      theme === 'Fantasy' ? 'ornate' : 'classic',accent),
    frame('Inner rule',32,32,836,1136,ink,2),
    text('Authority',theme === 'Fantasy' ? 'BY ORDER OF THE CROWN' : 'SHERIFF’S OFFICE  •  WZXU COUNTY',55,52,790,45,24,ink,label),
    block('Upper rule',61,113,778,4,ink),
    text('Headline',head,56,124,788,160,135,ink,{font,spacing:5}),
    text('Notice type',theme === 'Humorous' ? 'APPROACH WITH TREATS' : 'REWARD FOR INFORMATION',60,286,780,49,28,accent,label),
    photo(centered ? 222 : 68,352,centered ? 456 : 422,408,'#a38464',cream,{sepia:theme === 'Humorous' ? 10 : 82,saturation:80,vignette:35}),
    frame('Portrait border',centered ? 215 : 61,345,centered ? 470 : 436,422,ink,6),
    ...(centered ? [
      text('Subject name',subject,62,772,776,81,70,ink,{font}),
      text('Reward','$10,000 REWARD',62,858,776,91,76,accent,{font})
    ] : [
      text('Subject name','MILO\nQUINN',511,390,315,161,72,ink,{font,leading:.94}),
      text('Reward','$10,000\nREWARD',511,590,315,132,58,accent,{font,leading:.96})
    ]),
    block('Lower rule',62,963,776,3,ink),
    text('Allegation','WANTED FOR STEALING EVERY SNACK IN TOWN',53,979,794,51,26,ink,label),
    text('Last seen','LAST SEEN NEAR THE GENERAL STORE',55,1040,790,45,22,ink,label),
    text('Case number','✦   CASE NO. 041   ✦',55,1101,790,40,20,accent,label)
  ]};
}

const movies = {
  Action: ['THE LAST SIGNAL','ONE MESSAGE. ONE CHANCE.','#141927','#ff714c','#fff0de','condensed'],
  Horror: ['THE HOLLOW ROOM','SOMETHING IS STILL INSIDE.','#120d13','#ec554b','#f5e1df','serif'],
  Comedy: ['OUT OF OFFICE','THE VACATION WAS THE EASY PART.','#ffdb6a','#ae204c','#221936','condensed'],
  'Science fiction': ['AFTER THE STATIC','THE STARS ARE FINALLY ANSWERING.','#0c1830','#72eaff','#e5fbff','wide'],
  Fantasy: ['THE ASHEN CROWN','EVERY KINGDOM HAS A LAST SECRET.','#211d29','#eebd70','#fff1da','serif'],
  Adventure: ['BEYOND THE RIDGE','THE MAP ENDS WHERE IT BEGINS.','#1d2b3d','#f9ac49','#fff6dc','serif'],
  Romance: ['BEFORE WE GO','SOME GOODBYES TAKE A LIFETIME.','#efd6cb','#ab364e','#351d34','serif']
};
function movie(theme) {
  const [title,tagline,background,accent,ink,font] = movies[theme] || movies.Action;
  const light = theme === 'Comedy' || theme === 'Romance';
  const horror = theme === 'Horror';
  const panorama = ['Science fiction','Adventure'].includes(theme);
  const credit = light ? '#604452' : '#c3c9d5';
  return {background,layers:[
    panorama ? photo(42,259,816,508,'#344462','#ffffff',{saturation:110,vignette:38}) :
    light ? photo(58,179,784,651,'#9d7784','#ffffff',{saturation:113}) :
      photo(0,0,900,1040,horror ? '#3f2c37' : '#344462','#ffffff',
        {saturation:horror ? 38 : 112,contrast:116,vignette:48}),
    ...(panorama ? [frame('Panoramic print edge',37,254,826,518,accent,8,theme === 'Science fiction' ? 'circuit' : 'deco',ink)] :
    light ? [frame('Art frame',50,171,800,667,ink,9,theme === 'Romance' ? 'postcard' : 'classic',accent)] : [
      effect('Upper film fade','fade-up',0,0,900,375,background),
      effect('Lower film fade','fade',0,490,900,550,background),
      ...(theme === 'Science fiction' ? [effect('Atmospheric glow','glow',110,180,680,580,accent,.16)] : [])
    ]),
    text('Production label','WZXU PICTURES PRESENTS',35,47,830,38,23,light ? ink : '#ffffff',label),
    text('Cast names','ALEX MORGAN          SAM RIVERA',48,92,804,51,33,light ? ink : '#ffffff',{...label,spacing:4}),
    text('Tagline',tagline,37,panorama ? 812 : horror ? 260 : 833,826,48,24,horror ? '#ffffff' : accent,label),
    text('Film title',title,22,panorama ? 144 : horror ? 650 : 887,856,110,horror ? 98 : 104,ink,{font,italic:theme === 'Romance'}),
    block('Credit rule',221,1019,458,2,accent),
    text('Billing block','A WZXU PICTURES PRODUCTION   •   DIRECTED BY ALEX MORGAN\nMUSIC BY SAM RIVERA   •   EDITED BY JAMIE VALE',35,1040,830,65,18,credit,{font:'condensed',leading:1.2}),
    text('Release date','IN THEATERS  •  OCTOBER 18',45,1120,810,43,33,ink,label)
  ]};
}

const palettes = [
  ['#212b46','#aef3ef'],['#142238','#83d8ff'],['#3a231a','#f6c376'],['#153328','#b6f4b6'],
  ['#27204c','#e5caff'],['#20434a','#fff0bd'],['#342045','#ffb4c9'],['#22262e','#eff1f7'],
  ['#352715','#ffe492'],['#342147','#d5fbff']
];
function trading(theme, themes) {
  const [background,accent] = palettes[styleIndex(themes,theme)];
  if (['Sports','Pets','Minimalist'].includes(theme)) return {background,layers:[
    photo(43,40,814,708,background,accent,{cropY:38}),
    effect('Photo caption fade','fade',43,515,814,233,background),
    frame('Collector card edging',19,18,862,1164,accent,18,theme === 'Sports' ? 'deco' : 'postcard','#ffffff'),
    block('Edition tab',56,58,328,60,accent),
    text('Edition',theme.toUpperCase()+' SERIES',63,63,313,49,27,background,{...label,...left}),
    text('Character name',theme === 'Pets' ? 'COSMO' : 'NOVA VALE',60,621,776,104,88,'#ffffff',{...display,...left}),
    text('Card stats','ATK 80    /    DEF 60    /    HP 100',51,754,798,87,48,accent,display),
    block('Statistics rule',85,856,730,2,accent),
    text('Special ability',theme === 'Pets' ? 'MASTER OF FETCH' : 'BREAKAWAY',63,886,774,77,58,'#ffffff',display),
    text('Ability description','Draw a card when this character enters play.',65,975,770,50,32,'#ffffff',editorial),
    text('Collector number','FIRST EDITION   •   001 / 120',57,1089,786,47,22,accent,label)
  ]};
  const foil = {'Sci-fi':'circuit','Retro':'pixel','Holographic':'deco','Legendary':'ornate','Fantasy':'deco'}[theme] || 'comic';
  return {background,layers:[
    frame('Outer foil frame',14,14,872,1172,accent,21,foil,'#ffffff'),
    frame('Inner keyline',34,34,832,1132,accent,2),
    block('Name plate',46,57,808,117,accent),
    text('Character name','NOVA VALE',55,63,680,104,80,background,{...display,...left}),
    text('Level','LV. 24',704,76,148,72,29,background,label),
    photo(64,205,772,518,background,accent),
    frame('Illustration border',58,199,784,530,accent,5),
    block('Rarity strip',62,745,776,64,accent),
    text('Card type',theme.toUpperCase()+' EDITION  /  RARE',66,752,768,50,28,background,label),
    text('Card stats','ATK 80   /   DEF 60   /   HP 100',59,822,782,66,42,accent,display),
    text('Ability name','SPECIAL ABILITY  /  STARDUST',58,920,784,50,27,accent,label),
    text('Ability description','Draw one card when Nova enters play.',56,973,788,54,33,'#ffffff',editorial),
    text('Collector number','WZXU COLLECTION  •  001 / 120',53,1081,794,45,22,accent,label)
  ]};
}

function magazine(theme, themes) {
  const [,accent] = palettes[styleIndex(themes,theme)];
  const titles = {Fashion:'AFTER HOURS',Technology:'CIRCUIT',Gaming:'EXTRA LIFE',Pets:'GOOD DOG',Lifestyle:'SUNDAY',Humor:'NO COMMENT'};
  if (['Technology','Gaming','Lifestyle'].includes(theme)) {
    const paper = theme === 'Lifestyle' ? '#e9dfcf' : '#151e31';
    const ink = theme === 'Lifestyle' ? '#322820' : '#f6f7fb';
    return {background:paper,layers:[
      text('Issue date','ISSUE 01  /  DECEMBER',46,33,808,43,24,ink,{...label,...left}),
      text('Masthead',titles[theme],33,78,834,145,116,ink,theme === 'Lifestyle' ? editorial : display),
      photo(45,260,506,781,'#526676','#ffffff'),
      frame('Editorial photo border',41,256,514,789,theme === 'Lifestyle' ? ink : accent,5),
      text('Feature kicker','THE BIG IDEA',561,294,293,57,26,ink,{...label,...left}),
      text('Feature headline','WHAT\nCOMES\nNEXT?',550,362,315,287,84,ink,{...display,...left,leading:.91}),
      block('Feature rule',571,688,257,3,ink),
      text('Feature summary','A conversation\nabout new ideas.',558,714,297,117,37,ink,{...editorial,...left}),
      text('Side story','PLUS\nFIVE PEOPLE\nTO WATCH',561,866,293,153,36,ink,{...display,...left}),
      text('Cover price','WZXU EDITORIAL   /   $7.00',43,1091,670,49,23,ink,{...label,...left}),
      effect('Barcode stripes','barcode',729,1085,119,57,ink)
    ]};
  }
  return {background:'#1d282b',layers:[
    photo(0,0,900,1200,'#425f62','#ffffff',{saturation:108}),
    effect('Cover contrast','fade-up',0,0,900,390,'#172126',.9),
    effect('Feature contrast','fade',0,551,900,649,'#172126',.94),
    text('Issue date','THE '+theme.toUpperCase()+' ISSUE  /  DECEMBER',36,37,828,37,25,accent,label),
    text('Masthead',titles[theme] || titles.Fashion,23,77,854,184,134,'#ffffff',editorial),
    block('Accent rule',46,265,808,3,accent),
    text('Side story','THE SHORT LIST\n5 PEOPLE TO WATCH',47,340,362,90,33,'#ffffff',{...display,...left}),
    text('Feature kicker','THE COVER STORY',41,720,770,50,30,accent,{...label,...left}),
    text('Feature headline','A NEW POINT\nOF VIEW',35,770,806,220,109,'#ffffff',{...display,...left,leading:.9}),
    text('Feature summary','A conversation about what comes next.',41,1002,778,61,38,'#ffffff',{...editorial,...left}),
    text('Cover price','ISSUE 01   •   $7.00',42,1110,493,40,23,accent,{...label,...left}),
    effect('Barcode stripes','barcode',723,1098,123,58,'#ffffff')
  ]};
}

function gaming(theme, themes) {
  const [background,accent] = palettes[styleIndex(themes,theme)];
  if (theme === 'Fantasy') return {background,layers:[
    frame('Gilded character frame',23,23,854,1154,accent,25,'ornate','#f6dd9d'),
    photo(234,80,432,539,'#454335',accent,{sepia:28}),
    frame('Portrait moulding',227,73,446,553,accent,17,'deco','#f6dd9d'),
    text('Handle','VANTA',57,651,786,124,111,'#ffffff',editorial),
    text('Player class','PATHFINDER  /  LEVEL 24',59,785,782,57,35,accent,label),
    block('Dossier rule',75,877,750,2,accent),
    text('Character bio','Finds a route through any terrain.',58,903,784,58,37,'#ffffff',editorial),
    layer('hud','Experience',{x:81,y:1014,w:738,h:103,text:'XP  750 / 1000',size:31,value:75,fill:background,stroke:accent,ink:'#ffffff'})
  ]};
  return {background,layers:[
    effect('Interface grid','grid',0,0,900,1200,accent,.23),
    frame('Profile panel outline',26,26,848,1148,accent,22,theme === 'Arcade' ? 'pixel' : 'circuit','#ffffff'),
    block('Section tab',47,48,806,61,accent),
    text('Section title','PLAYER DOSSIER  //  '+theme.toUpperCase(),55,51,790,55,25,background,{...label,...left}),
    photo(54,143,500,672,background,accent),
    frame('Avatar panel',48,137,512,684,accent,5),
    text('Handle','VANTA',575,147,278,104,72,'#ffffff',{...display,...left}),
    text('Player level','LEVEL 24',577,261,275,58,44,accent,{...display,...left}),
    text('Player class','CLASS\nSCOUT',575,350,277,108,36,'#ffffff',{...label,...left,leading:1.3}),
    text('Player rank','RANK\nGOLD I',575,504,277,108,36,'#ffffff',{...label,...left,leading:1.3}),
    layer('hud','Health',{x:574,y:665,w:278,h:104,text:'HP 80 / 100',size:26,value:80,fill:background,stroke:accent,ink:'#ffffff'}),
    block('Profile rule',48,854,804,3,accent),
    text('Profile header','FIELD NOTES',43,872,814,63,32,accent,{...label,...left}),
    text('Character bio','Finds a route through any terrain.',44,941,812,60,34,'#ffffff',{...editorial,...left}),
    layer('hud','Experience',{x:49,y:1039,w:802,h:94,text:'XP  750 / 1000',size:31,value:75,fill:background,stroke:accent,ink:'#ffffff'})
  ]};
}

export const posterDesigns = {
  'Comic cover': comic,
  'Wanted poster': wanted,
  'Movie poster': movie,
  'Trading card': trading,
  'Magazine cover': magazine,
  'Gaming profile': gaming
};
