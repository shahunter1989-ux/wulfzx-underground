import { frameStyles } from '../frames.js';

const palettes = {
  peach: ['#ffc459','#302137','#f58193'],
  mint: ['#88ddbe','#203a49','#fff1a0'],
  iris: ['#9d91ff','#292147','#f3aff1'],
  ink: ['#25263c','#131322','#e7b1fc'],
  blue: ['#80ccff','#203355','#a9ffe7'],
  rose: ['#f78eb4','#532349','#ffd99f'],
  gold: ['#f4bd56','#422b42','#fff3bf'],
  chalk: ['#fff5de','#39364c','#ee9ea8'],
  citrus: ['#ff8d61','#50273e','#ffe663'],
  acid: ['#cbf172','#283b40','#8ee7ff'],
  walnut: ['#aa7257','#402e39','#ffca9e'],
  plum: ['#9d669d','#321f38','#ffcaa9']
};
const sticker = (variant,name,category,subcategory,keywords,palette,finish = 'ink',extra = {}) => {
  const [fill,stroke,ink] = palettes[palette];
  return {
    id:'studio-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name,category,subcategory,
    tags:keywords.split(' '),format:'procedural canvas',license:'Original WZXU artwork',
    props:{kind:'shape',variant:'collection-'+variant,fill,stroke,ink,finish,w:190,h:190,weight:3,...extra}
  };
};

const reactions = [
  ['Sunny grin','face','grin','peach','sticker'],
  ['Comic gasp','face','gasp','gold','print'],
  ['Laughing tears','face','laugh','peach','ink'],
  ['Side-eye club','face','side-eye','mint','sticker'],
  ['Pink heart eyes','face','love','rose','sticker'],
  ['Little storm','face','frown','iris','print'],
  ['Sleepy blueberry','face','sleep','blue','ink'],
  ['Goofy wink','face','wink','citrus','print'],
  ['Arcade laugh','pixel-face','laugh','gold','ink'],
  ['Arcade heart eyes','pixel-face','love','rose','neon'],
  ['Arcade side-eye','pixel-face','side-eye','acid','ink'],
  ['Ghost gasp','ghost-face','gasp','chalk','sticker'],
  ['Friendly ghost','ghost-face','grin','mint','sticker'],
  ['Neon ghost wink','ghost-face','wink','iris','neon']
].map(([name,variant,expression,palette,finish]) => sticker(variant,name,'Reactions',
  variant === 'pixel-face' ? 'Arcade faces' : variant === 'ghost-face' ? 'Ghosts' : 'Expressive faces',
  'reaction sticker expressive face mood expression emoji ' + expression,palette,finish,{expression}));

const accessories = [
  ['Rose aviators','aviators','Glasses','rose','ink'],
  ['Amber aviators','aviators','Glasses','gold','sticker'],
  ['Cyber visor','goggles','Glasses','blue','neon'],
  ['Lavender goggles','goggles','Glasses','iris','ink'],
  ['Varsity cap','cap','Headwear','blue','ink'],
  ['Cherry cap','cap','Headwear','rose','print'],
  ['Winter beanie','beanie','Headwear','mint','ink'],
  ['Party crown','crown','Headwear','gold','sticker'],
  ['Retro bow tie','bowtie','Costume','rose','print'],
  ['Velvet bow tie','bowtie','Costume','plum','ink'],
  ['Cat-ear headband','cat-ears','Costume','ink','sticker'],
  ['Cosplay cat ears','cat-ears','Costume','citrus','ink'],
  ['Streamer headset','headset','Audio','iris','sticker'],
  ['Arcade headset','headset','Audio','acid','neon'],
  ['Handlebar mustache','mustache','Costume','walnut','ink'],
  ['Gold halo','halo','Costume','gold','neon']
].map(([name,variant,subcategory,palette,finish]) => sticker(variant,name,'Accessories',subcategory,
  'wearable portrait prop accessory costume ' + variant + (subcategory === 'Headwear' ? ' hat headwear' : ''),
  palette,finish,{collectionType:'accessory'}));

const subjects = [
  ['Fox scout','fox','Pets & Animals','Forest patches','fox forest creature pet animal red woodland','citrus','sticker'],
  ['Night fox','fox','Pets & Animals','Forest patches','fox forest creature night animal purple','plum','ink'],
  ['Mint paw seal','paw','Pets & Animals','Paw stamps','paw print cat dog pet animal mint','mint','sticker'],
  ['Rose paw print','paw','Pets & Animals','Paw stamps','paw print cat dog pet animal rose','rose','print'],
  ['Potion of sparks','potion','Fantasy','Relics','potion bottle magic fantasy relic elixir','iris','neon'],
  ['Forest elixir','potion','Fantasy','Relics','potion magic nature rpg inventory bottle green','mint','ink'],
  ['Sunstone gem','gem','Fantasy','Relics','gem crystal fantasy treasure diamond gold','gold','sticker'],
  ['Moonstone shard','gem','Fantasy','Relics','gem crystal moon fantasy purple treasure','iris','ink'],
  ['Scout saucer','ufo','Science Fiction','Vehicles','ufo spacecraft flying saucer alien orbit','mint','neon'],
  ['Candy saucer','ufo','Science Fiction','Vehicles','ufo spacecraft flying saucer alien pink pastel','rose','sticker'],
  ['Utility bot','robot','Science Fiction','Robots','robot android cute gadget science fiction','blue','ink'],
  ['Arcade repair bot','robot','Science Fiction','Robots','robot android arcade neon retro synth','iris','neon'],
  ['Mixtape cassette','cassette','Retro','Music & Tech','cassette tape mixtape music 1980s 1990s','rose','print'],
  ['Peach cassette','cassette','Retro','Music & Tech','cassette mixtape video tape retro peach','citrus','sticker'],
  ['Late-night CRT','crt','Retro','Music & Tech','crt retro television monitor 1980s screen','walnut','ink'],
  ['Mint terminal','crt','Retro','Music & Tech','retro television crt old computer arcade','mint','neon'],
  ['Ribbon gift box','gift','Celebrations','Party','birthday present gift box holiday ribbon','rose','sticker'],
  ['Gold gift box','gift','Celebrations','Party','birthday present gift box gold holiday ribbon','gold','ink'],
  ['Confetti cone','party','Celebrations','Party','party popper celebration birthday confetti stars','iris','print'],
  ['Birthday star pop','party','Celebrations','Party','party popper birthday star confetti anniversary','citrus','sticker'],
  ['Cozy café cup','coffee','Everyday','Food & Drink','coffee cup breakfast espresso tea drink','walnut','sticker'],
  ['Mint tea cup','coffee','Everyday','Food & Drink','tea cup coffee hot drink cafe breakfast','mint','ink'],
  ['Studio audio patch','headphones-mark','Everyday','Music','music audio headphone sound headphones band patch','iris','print'],
  ['Peach audio patch','headphones-mark','Everyday','Music','music audio headphone sound headphones peach','citrus','sticker'],
  ['Editorial marker','marker','Illustrations','Tools','marker pen illustration school design drawing art','mint','ink'],
  ['Golden starburst','burst','Illustrations','Decorative','star starburst sunburst illustration sticker gold','gold','sticker'],
  ['Fresh leaf seal','leaf-badge','Labels & Badges','Seals','leaf nature badge mark seal green leaf','mint','ink'],
  ['Foil approval seal','seal','Labels & Badges','Seals','approval check award verified star foil seal','gold','sticker'],
  ['Bold marker shape','marker','Shapes','Objects','marker long geometric drawing pen shape','iris','ink'],
  ['Twelve-point burst','burst','Shapes','Stars & Bursts','star starburst zigzag angular silhouette shape','citrus','ink'],
  ['Ink lightning','lightning','Comics','Action marks','comic book comicbook manga lightning spark zap action','gold','print'],
  ['Impact flash','burst','Comics','Action marks','comic book comicbook manga star impact action pop','rose','print']
].map(([name,variant,...details]) => sticker(variant,name,...details));

const comicFrames = frameStyles.filter(style => style[4] === 'Comic Frames').map(([name,variant,fill,stroke,subcategory,weight]) => ({
  id:'studio-comics-'+variant,name:name+' overlay',category:'Comics',subcategory,style:'Comic ink',
  tags:['comic','manga','comic book','panel','frame','gutter',variant],format:'procedural canvas',license:'Original WZXU artwork',
  props:{kind:'frame',variant,fill,stroke,weight,fullCanvas:true}
}));
const panels = [
  ['Player status card','status','Squad UI','ALEX / READY',80,'#172539','#65e9ec'],
  ['Squad health strip','segments','Squad UI','SQUAD HP',66,'#301723','#ff739e'],
  ['Mana crystals','segments','Fantasy HUD','MANA',76,'#231936','#b792ff'],
  ['Quest scroll','banner','Fantasy HUD','QUEST ACCEPTED',100,'#34231f','#f4c272'],
  ['Rare loot drop','banner','Fantasy HUD','RARE LOOT FOUND',100,'#203737','#7ff3c6'],
  ['Arcade score card','score','Arcade UI','HIGH SCORE',91,'#332243','#ffbc73'],
  ['Arcade power meter','segments','Arcade UI','POWER',61,'#3b224d','#f990f6'],
  ['Retro level clear','score','Arcade UI','LEVEL CLEAR',100,'#182d53','#77dfff'],
  ['Objective ping','status','Sci-fi HUD','OBJECTIVE MARKED',40,'#163149','#78ffcc'],
  ['Shield diagnostic','status','Sci-fi HUD','SHIELD STATUS',52,'#272443','#9aafff'],
  ['Combo counter','score','Arcade UI','COMBO',83,'#3d2438','#ffc998'],
  ['Mission complete','banner','Sci-fi HUD','MISSION COMPLETE',100,'#1d2931','#cdfa85']
].map(([name,variant,subcategory,text,value,fill,stroke]) => ({
  id:'studio-hud-'+name.toLowerCase().replaceAll(' ','-'),name,category:'Gaming',subcategory,
  tags:['gaming','game','overlay','score','hud',name,subcategory],format:'procedural canvas',license:'Original WZXU artwork',
  props:{kind:'hud',variant:'panel-'+variant,text,value,fill,stroke,ink:'#fffaf6',size:30,w:365,h:125,bold:true,font:variant === 'score' ? 'mono' : 'sans'}
}));
const effects = [
  ['Prismatic lens rings','prism','#a394ff','#ffd57e',.63],
  ['Paper grain wash','paper','#745441','#e9a9ff',.37],
  ['Ink speed trails','streaks','#eef8ff','#8be5e1',.54],
  ['Retro color bands','bands','#f7ae76','#d98cf1',.47],
  ['Glitter glints','glitter','#fdea95','#db98ff',.72],
  ['Comic dot fade','dot-fade','#352737','#d98cf1',.55]
].map(([name,variant,fill,stroke,opacity]) => ({
  id:'studio-effect-'+variant,name,category:'Effects',subcategory:'Textures & light',
  tags:[name,variant,'overlay','effect','texture'],format:'procedural canvas',license:'Original WZXU artwork',
  props:{kind:'effect',variant,fill,stroke,opacity,fullCanvas:true}
}));
const privacy = [
  ['Oval blur','blur','ellipse','#202a44'],['Oval pixel mask','pixel','ellipse','#202a44'],
  ['Sticker censor circle','bar','ellipse','#523d63'],['Wide blackout strip','bar','rect','#11141c']
].map(([name,variant,mask,fill]) => ({
  id:'studio-privacy-'+name.toLowerCase().replaceAll(' ','-'),name,category:'Privacy',subcategory:'Area masks',
  tags:[name,variant,mask,'privacy','redact','hide','censor','blur','pixelate'],format:'procedural canvas',license:'Original WZXU artwork',
  glyph:mask === 'ellipse' ? '◉' : '▬',props:{kind:'privacy',variant,mask,fill,w:230,h:mask === 'ellipse' ? 175 : 65}
}));

export default [...comicFrames,...panels,...reactions,...accessories,...subjects,...effects,...privacy];
