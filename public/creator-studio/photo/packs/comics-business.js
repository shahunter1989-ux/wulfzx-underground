const ink = '#23203f';
const pine = '#174438';
const cream = '#fff4dc';

const asset = (id,name,category,subcategory,style,tags,props) => ({
  id:'studio-pack-'+id,name,category,subcategory,style,tags:tags.split(' '),
  format:'procedural canvas',license:'Original WZXU artwork',props
});
const label = (id,name,category,subcategory,style,tags,variant,text,fill,stroke,ink,extra = {}) =>
  asset(id,name,category,subcategory,style,tags,{
    kind:'bubble',variant,text,fill,stroke,ink,weight:5,w:370,h:110,size:33,bold:true,tail:'none',...extra
  });
const comic = (id,name,group,style,tags,variant,text,fill,stroke = ink,extra) =>
  label(id,name,'Comics',group,style,tags,variant,text,fill,stroke,ink,extra);
const business = (id,name,group,style,tags,variant,text,fill,stroke = pine,textColor = pine,extra) =>
  label(id,name,'Business',group,style,tags,variant,text,fill,stroke,textColor,extra);
const symbol = (id,name,variant,tags,fill,stroke = pine,accent = cream) =>
  asset(id,name,'Business','Property icons','Real estate',tags,{
    kind:'shape',variant:'graphic-'+variant,fill,stroke,ink:accent,weight:4,w:168,h:168
  });

const businessStyles = {
  'Luxury': { fill:'#20282a',stroke:'#c9a56a',ink:'#fff1d5',font:'serif',weight:3 },
  'Minimal': { fill:'#f0f5f2',stroke:'#2a514c',ink:'#173632',font:'humanist',weight:3 },
  'Bold retail': { fill:'#ffce3d',stroke:'#252044',ink:'#252044',font:'condensed',weight:6 },
  'Modern tech': { fill:'#24285e',stroke:'#9daaff',ink:'#f3f4ff',font:'humanist',weight:4 },
  'Vintage shop': { fill:'#ffecd0',stroke:'#884c39',ink:'#64372f',font:'slab',weight:4 },
  'Art Deco': { fill:'#142b2d',stroke:'#e2b66d',ink:'#fff1d0',font:'classicSerif',weight:4 },
  'Botanical': { fill:'#e6efdb',stroke:'#527553',ink:'#254733',font:'book',weight:4 },
  'Street poster': { fill:'#e95d43',stroke:'#342037',ink:'#21172d',font:'condensed',weight:6 },
  'Studio pastel': { fill:'#f4dce8',stroke:'#895477',ink:'#4a2843',font:'rounded',weight:4 },
  'Blueprint': { fill:'#1c4372',stroke:'#9cd5fa',ink:'#eff9ff',font:'mono',weight:3 },
  'High contrast': { fill:'#141622',stroke:'#e7ff74',ink:'#f7ffca',font:'wide',weight:5 },
  'Market print': { fill:'#f8e3b8',stroke:'#94442c',ink:'#632c23',font:'slab',weight:5 }
};

const businessVariations = [
  ['luxury-listed','Just listed · Luxury','Property labels','Luxury','house property listing','plaque','JUST LISTED'],
  ['luxury-price','Price plaque · Luxury','Property labels','Luxury','asking price currency','plaque','$895,000',{size:42}],
  ['luxury-tour','Private tour · Luxury','Appointments','Luxury','book viewing appointment property real estate','plaque','PRIVATE TOUR'],
  ['minimal-house','Open house · Minimal','Property labels','Minimal','showing house property hours','ticket','OPEN HOUSE'],
  ['minimal-address','Address strip · Minimal','Property labels','Minimal','map street location property listing','lower-third','18 JUNIPER LANE',{size:26}],
  ['minimal-features','Property specs · Minimal','Property labels','Minimal','beds baths area square feet features','lower-third','3 BEDS  /  2 BATHS',{size:25}],
  ['minimal-hours','Opening hours · Minimal','Announcements','Minimal','hours schedule business time','ticket','MON–FRI  /  9–5',{size:27}],
  ['retail-sale','Sale badge · Bold retail','Promotions','Bold retail','sale discount price promo percent','ticket','25% OFF',{size:45}],
  ['retail-new','New arrival · Bold retail','Promotions','Bold retail','product stock shop launch','caption','NEW ARRIVAL',{size:40}],
  ['retail-price','Price ticket · Bold retail','Promotions','Bold retail','price deal cost product','ticket','$49',{size:48}],
  ['retail-stock','Back in stock · Bold retail','Promotions','Bold retail','inventory restock announcement shop','caption','BACK IN STOCK',{size:37}],
  ['tech-launch','Launch strip · Modern tech','Announcements','Modern tech','launch release product update new','lower-third','AVAILABLE NOW',{size:30}],
  ['tech-demo','Book a demo · Modern tech','Appointments','Modern tech','appointment signup demo action','ticket','BOOK A DEMO'],
  ['tech-service','Services strip · Modern tech','Announcements','Modern tech','service business professional offerings','lower-third','OUR SERVICES'],
  ['vintage-open','Now open · Vintage shop','Announcements','Vintage shop','store cafe restaurant open shop','plaque','NOW OPEN',{size:37}],
  ['vintage-market','Market day · Vintage shop','Announcements','Vintage shop','event market pop up date','plaque','MARKET DAY'],
  ['vintage-menu','Daily special · Vintage shop','Promotions','Vintage shop','restaurant food menu cafe offer','ticket','TODAY’S SPECIAL',{size:28}],
  ['deco-reservation','Reservations · Art Deco','Appointments','Art Deco','restaurant hotel table booking','deco-label','RESERVATIONS',{size:30}],
  ['deco-preview','Private preview · Art Deco','Events','Art Deco','invitation exclusive event preview','deco-label','PRIVATE PREVIEW',{size:30}],
  ['deco-suite','Featured suite · Art Deco','Property labels','Art Deco','hotel suite listing stay features','plaque','FEATURED SUITE'],
  ['deco-gala','Evening reception · Art Deco','Events','Art Deco','gala reception event invitation evening','deco-label','EVENING RECEPTION',{size:27}],
  ['deco-member','Members only · Art Deco','Promotions','Art Deco','member access club vip','oval','MEMBERS ONLY',{w:315,size:30}],
  ['botanical-fresh','Fresh today · Botanical','Promotions','Botanical','bakery flowers farm seasonal produce','leaf-label','FRESH TODAY',{size:40}],
  ['botanical-workshop','Workshop · Botanical','Events','Botanical','class session creative workshop','leaf-label','WORKSHOP',{size:40}],
  ['botanical-visit','Visit the shop · Botanical','Announcements','Botanical','store hours shop visit small business','leaf-label','VISIT THE SHOP',{size:35}],
  ['botanical-season','Seasonal menu · Botanical','Promotions','Botanical','seasonal restaurant menu food cafe','ticket','SEASONAL MENU',{size:33}],
  ['botanical-grown','Locally grown · Botanical','Promotions','Botanical','local farm produce organic market','oval','LOCALLY GROWN',{w:320,size:30}],
  ['street-pop-up','Pop-up tonight · Street poster','Events','Street poster','party event poster shop tonight','slash-banner','POP-UP TONIGHT',{size:41}],
  ['street-last-call','Last call · Street poster','Promotions','Street poster','last chance deadline event sale','slash-banner','LAST CALL',{size:49}],
  ['street-drop','New drop · Street poster','Promotions','Street poster','launch release merchandise brand apparel','slash-banner','NEW DROP',{size:49}],
  ['street-door','Doors at eight · Street poster','Events','Street poster','venue concert show time schedule','lower-third','DOORS AT 8 PM',{size:37}],
  ['street-tickets','Tickets live · Street poster','Events','Street poster','live tickets performance event concert','ticket','TICKETS LIVE',{size:42}],
  ['pastel-book','Book a session · Studio pastel','Appointments','Studio pastel','appointment photography salon booking','oval','BOOK A SESSION',{size:29}],
  ['pastel-waitlist','Join the waitlist · Studio pastel','Appointments','Studio pastel','reservation availability signup wait list','leaf-label','JOIN THE WAITLIST',{size:27}],
  ['pastel-gift','Gift cards · Studio pastel','Promotions','Studio pastel','voucher present gift cards shop','ticket','GIFT CARDS',{size:35}],
  ['pastel-open','Open studio · Studio pastel','Events','Studio pastel','studio tour visit open house creator','oval','OPEN STUDIO',{size:33}],
  ['pastel-hello','Say hello · Studio pastel','Announcements','Studio pastel','welcome contact message introduction','leaf-label','SAY HELLO',{size:36}],
  ['blueprint-plan','Floor area · Blueprint','Property labels','Blueprint','dimensions square feet floor area listing','lower-third','1,850 SQ FT',{size:30}],
  ['blueprint-build','Project status · Blueprint','Announcements','Blueprint','construction architecture engineering progress status','deco-label','IN PROGRESS',{size:31}],
  ['blueprint-site','Site visit · Blueprint','Appointments','Blueprint','construction property site tour appointment','ticket','SITE VISIT',{size:31}],
  ['blueprint-spec','Spec sheet · Blueprint','Announcements','Blueprint','specification plan service details technical','lower-third','SPEC SHEET',{size:31}],
  ['blueprint-unit','Unit number · Blueprint','Property labels','Blueprint','unit apartment building listing number','box','UNIT 02',{size:34}],
  ['contrast-hours','Studio hours · High contrast','Announcements','High contrast','hours opening office store schedule','lower-third','STUDIO HOURS',{size:30}],
  ['contrast-access','Main entrance · High contrast','Announcements','High contrast','entrance wayfinding direction door','lower-third','MAIN ENTRANCE',{size:30}],
  ['contrast-check','Check in · High contrast','Events','High contrast','event registration check-in desk sign','slash-banner','CHECK IN',{size:33}],
  ['contrast-walk','Walk-ins · High contrast','Appointments','High contrast','service walk ins appointments welcome','box','WALK-INS WELCOME',{size:25}],
  ['contrast-help','Help desk · High contrast','Announcements','High contrast','support information service help desk','ticket','HELP DESK',{size:34}],
  ['market-menu','Menu board · Market print','Promotions','Market print','restaurant cafe menu board specials','plaque','ON THE MENU',{size:32}],
  ['market-limited','Small batch · Market print','Promotions','Market print','artisan product limited batch food bakery','ticket','SMALL BATCH',{size:32}],
  ['market-pickup','Pickup here · Market print','Announcements','Market print','curbside order pickup shop takeout','lower-third','PICKUP HERE',{size:32}],
  ['market-sample','Free samples · Market print','Promotions','Market print','tasting samples trial market event','caption','FREE SAMPLES',{size:33}],
  ['market-hours','Weekend market · Market print','Events','Market print','pop up weekend market vendor fair','deco-label','WEEKEND MARKET',{size:26}]
].map(([id,name,group,style,tags,variant,text,extra]) => {
  const {fill,stroke,ink,font,weight} = businessStyles[style];
  return business(id,name,group,style,tags,variant,text,fill,stroke,ink,{
    font,weight,w:variant === 'lower-third' ? 440 : 370,h:variant === 'lower-third' ? 96 : 110,...extra
  });
});

const researchedSets = [
  {id:'swiss',style:'Swiss Grid',colors:['#eef1ed','#c52c35','#202631'],font:'humanist',align:'left',
    headline:['Swiss event schedule','EVENT SCHEDULE','event agenda workshop timetable'],
    support:['Swiss property specs','3 BEDS   /   2 BATHS','real estate property listing specs'],
    art:['Swiss index marker','Swiss modular grid overlay','alignment columns registration geometry']},
  {id:'riso',style:'Risograph',colors:['#ffe8b6','#b92c69','#242b64'],font:'rounded',
    headline:['Riso pop-up flyer','WEEKEND POP-UP','market event flyer storefront'],
    support:['Riso sale sticker','25% OFF','discount retail workshop promo'],
    art:['Riso ink overlap','Riso dotted ink overlay','spot color offset ink print halftone texture']},
  {id:'memphis',style:'Memphis',colors:['#ffdb57','#eb458c','#43296d'],font:'wide',
    headline:['Memphis product drop','NEW PRODUCT DROP','retail announcement release shop'],
    support:['Memphis party label','PARTY TIME','party event invitation opening'],
    art:['Memphis confetti cluster','Memphis confetti overlay','retro geometry pattern squiggle confetti']},
  {id:'wpa',style:'WPA Screen Print',colors:['#f9e5a9','#bb573e','#25463e'],font:'condensed',
    headline:['Screen print market sign','NEIGHBORHOOD MARKET','local market community event sign'],
    support:['Screen print community label','SATURDAY IN THE PARK','outdoor fair neighborhood event'],
    art:['Screen print market stall','Screen print sunburst overlay','flat silhouette market canopy sun rays']},
  {id:'letterpress',style:'Wood-Type Letterpress',colors:['#f3d7a9','#914331','#4a2828'],font:'slab',
    headline:['Letterpress storefront headline','TODAY’S\nCAFÉ SPECIAL','restaurant cafe menu storefront'],
    support:['Letterpress admission ticket','ADMIT ONE','ticket stub entry event workshop'],
    art:['Letterpress printer’s ornament','Letterpress ink border','wood type stamped ornament worn ink border']}
];

const researchedAssets = researchedSets.flatMap(({id,style,colors:[fill,stroke,ink],font,align,headline,support,art}) => {
  const titleVariant = id === 'swiss' ? 'lower-third' : id === 'memphis' ? 'slash-banner' : 'plaque';
  return [
    business(id+'-study-title',headline[0],'Announcements',style,headline[2],titleVariant,headline[1],fill,stroke,ink,
      {w:470,h:id === 'letterpress' ? 168 : 125,font,align,size:34}),
    business(id+'-study-label',support[0],'Promotions',style,support[2],id === 'swiss' ? 'box' : 'ticket',support[1],fill,stroke,ink,
      {font,align,size:25}),
    asset(id+'-study-accent',art[0],'Business','Graphic accents',style,art[2],
      {kind:'shape',variant:'graphic-business-'+id,fill,stroke,ink,w:190,h:173,weight:4}),
    asset(id+'-study-overlay',art[1],'Business','Overlays',style,art[2],
      {kind:'effect',variant:'business-'+id,fill,stroke,ink,opacity:.72,weight:4,fullCanvas:true})
  ];
});

export default [
  comic('manga-inner-voice','Manga inner voice','Editable captions','Manga','thought inner voice anime monochrome','thought','What now?', '#fffaf0',ink,{tail:'left',h:152}),
  comic('manga-scene-note','Manga scene note','Editable captions','Manga','caption scene transition manga monochrome','box','MEANWHILE…','#ffffff',ink,{font:'condensed',italic:true}),
  comic('dispatch-caption','Dispatch caption','Editable captions','Comic ink','comic narration location time label','caption','LATER THAT DAY','#fbcd86',ink,{font:'mono',size:26}),
  comic('pow','Pop-art POW','Action effects','Pop art','comic effect burst action punch sound','burst','POW!','#ffd84f','#39204f',{w:290,h:200,font:'condensed',size:73}),
  comic('flash','Pop-art FLASH','Action effects','Pop art','comic effect burst action flash sound','burst','FLASH!','#ff8db5','#30204f',{w:330,h:210,font:'condensed',size:67}),
  comic('reaction-box','Retro reaction box','Editable captions','Pop art','comic reaction shout speech surprise','speech','NO WAY!','#a2f0e1',ink,{tail:'right',h:147,italic:true}),
  asset('manga-motion','Manga motion overlay','Comics','Comic Frames','Manga','speed lines ink movement panel manga action',{
    kind:'frame',variant:'comic-motion',fill:'#22223a',stroke:'#fff4df',weight:26,fullCanvas:true
  }),
  asset('pop-panels','Pop-art inset panels','Comics','Comic Frames','Pop art','frame panel gutter halftone onomatopoeia comic',{
    kind:'frame',variant:'comic-pop-panels',fill:'#282142',stroke:'#ff95b8',weight:27,fullCanvas:true
  }),
  business('listed','Just listed label','Property labels','Real estate','house property listing announcement','caption','JUST LISTED',pine,'#afc8ab',cream,{font:'condensed',size:39}),
  business('open-house','Open house ribbon','Property labels','Real estate','property tour schedule visit hours event','plaque','OPEN HOUSE','#d8ebd9',pine,pine,{font:'serif',size:37}),
  business('price','Property price tag','Property labels','Real estate','asking price listing amount sale currency','ticket','$695,000',cream,'#a87547',pine,{font:'serif',size:47}),
  business('sold','Sold badge','Property labels','Real estate','property closing sold deal stamp','oval','SOLD','#c75d4c','#6d302d','#fff9e9',{w:210,h:108,angle:-10,font:'condensed',size:47}),
  business('features','Property feature strip','Property labels','Real estate','beds baths square feet specs listing features','lower-third','3 BEDS  /  2 BATHS',pine,'#a3c2aa',cream,{w:440,h:96,font:'mono',size:26}),
  business('now-open','Now open sign','Announcements','Editorial','launch hours small shop opening announcement','box','NOW OPEN','#f4da9d','#654029','#543522',{font:'serif',size:40}),
  business('save-date','Save the date card','Announcements','Editorial','event calendar invitation upcoming announcement','caption','SAVE THE DATE','#fae3e4','#773a5e','#773a5e',{font:'serif',size:35}),
  business('offer','Limited offer tag','Promotions','Editorial','sale discount offer deal marketing shop','caption','LIMITED OFFER','#fdd77b','#572d43','#572d43',{font:'condensed',size:41}),
  symbol('map-pin','Property location pin','pin','address map marker gps neighborhood','#cb6555','#733c3e'),
  symbol('front-door','Front door badge','front-door','house home estate listing door property','#b4d5b6'),
  symbol('key','Closing key','closing-key','keys house closing move home property','#dfb971','#795737'),
  symbol('calendar','Showing calendar','showing-calendar','date schedule event appointment showing','#c2dfd2'),
  symbol('floor-plan','Floor plan badge','floor-plan','layout square footage rooms floor plan property','#e9d0a3','#795737'),
  symbol('listing-flag','Listing flag','listing-flag','property for sale sign yard post','#c8d8f4','#344765'),
  ...businessVariations,
  ...researchedAssets
];
