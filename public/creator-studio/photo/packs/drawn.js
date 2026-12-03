import { frameStyles } from '../frames.js';
import { graphicDesigns } from '../graphics.js';
export const bubbleStyles = [
  ['Speech bubble','speech','Dialogue','#fff8e8','#26203b','#232038','speech dialogue comic chat talk',48],
  ['Thought bubble','thought','Dialogue','#e5e9ff','#333462','#272042','thought thinking cloud idea dream',42],
  ['Shouting bubble','burst','Action','#ffde62','#381d31','#3d1c32','shout boom action exclamation explosion',52],
  ['Whisper bubble','whisper','Dialogue','#f0fcff','#3d6274','#274657','whisper quiet secret speak dashed',42],
  ['Narration box','box','Captions','#ffd38b','#573031','#433044','narration caption story text label',42],
  ['Cloud bubble','cloud','Dialogue','#fff0fa','#6e4180','#51335d','cloud loose thought dream dialogue',43],
  ['Manga speech','oval','Dialogue','#fffef9','#181b25','#181b25','manga anime speech comic oval dialogue',44],
  ['Bubblegum dialogue','speech','Dialogue','#ff9fc0','#68225a','#5a184f','pop pink cute bubbly chat speech',43],
  ['Arcade speech','pixel','Captions','#c2a6ff','#29244f','#262145','retro arcade pixel gaming speech chat',42],
  ['Sci-fi caption','caption','Captions','#a1f3e9','#0d536d','#153a54','futuristic alert cyber sci-fi angular dialogue',42],
  ['Action blast','burst','Action','#ff8b68','#5a2647','#512037','action blast shout explosion comics pow',46],
  ['Golden Age dialogue','oval','Print styles','#fff4cb','#35223a','#35223a','comic golden age classic halftone speech',44],
  ['Noir whisper','whisper','Print styles','#303048','#ece1ec','#fff9ed','noir dramatic whisper comic dark ink',42],
  ['Radar message','caption','Captions','#204457','#72eab7','#d4fff0','radar game sci-fi futuristic caption',40],
  ['Sugar cloud','cloud','Dialogue','#ffd8e9','#9e4578','#582550','cute pastel pink cloud speech soft',42]
];
const groups = {
  Shapes: [
    ['Circle','ellipse','●'], ['Rectangle','square','■'], ['Rounded rectangle','round','▣'],
    ['Triangle','triangle','▲'], ['Star shape','star','★'], ['Heart shape','heart','♥'],
    ['Arrow','arrow','➜'], ['Divider','line','━'], ['Badge','burst','✹']
  ],
  Effects: [
    ['Retro scanlines','scanlines','▤','#222244'], ['Halftone dots','halftone','⠿','#282852'],
    ['Confetti overlay','particles','✦','#eb48b0'], ['Snow overlay','particles','❄','#ffffff'],
    ['Embers','particles','✶','#ff6600'], ['Fog overlay','fog','☁','#c7e5ff'],
    ['Light leak','glow','☀','#ff7744'], ['Speed lines','speed','≋','#eeeeff'],
    ['Rain overlay','rain','☂','#a6c8ff'], ['Comic action rays','rays','✴','#ffdf72'],
    ['Newsprint texture','paper','▦','#71505f'], ['Retro grid','grid','▦','#a5b4ff'],
    ['Bottom fade','fade','▂','#25203b'], ['Top fade','fade-up','▔','#463359']
  ],
  Privacy: [['Censor bar','bar','▬','#111111'], ['Pixelate region','pixel','▩'], ['Blur region','blur','░']],
};

const kinds = { Shapes: 'shape', Effects: 'effect', Privacy: 'privacy' };
const artwork = Object.entries(groups).flatMap(([category, definitions]) => definitions.map(([name, variant, glyph, fill]) => ({
  id: name.toLowerCase().replaceAll(' ', '-'), name, category, subcategory: kinds[category],
  tags: [name, variant, category], glyph, format: 'procedural canvas', license: 'Original WZXU artwork',
  props: {kind: kinds[category], variant, ...(fill && {fill}),
    ...(category === 'Effects' && {opacity: .55, fullCanvas: true}),
    ...(category === 'Privacy' && {w: 200, h: 80})}
})));
const bubbles = bubbleStyles.map(([name,variant,subcategory,fill,stroke,ink,keywords,size]) => ({
  id:name.toLowerCase().replaceAll(' ','-'),name,category:'Bubbles',subcategory,
  tags:keywords.split(' '),format:'procedural canvas',license:'Original WZXU artwork',
  props:{kind:'bubble',variant,text:variant === 'burst' ? 'HEY!' : 'Say something!',fill,stroke,ink,size,
    weight:variant === 'whisper' ? 4 : 6,bold:true,font:variant === 'pixel' ? 'mono' : variant === 'burst' ? 'condensed' : 'comic',
    shadow:true,w:340,h:212}
}));
const graphics = graphicDesigns.map(([name,variant,category,subcategory,keywords,fill,stroke,ink]) => ({
  id:'graphic-'+variant,name,category,subcategory,tags:keywords.split(' '),format:'procedural canvas',license:'Original WZXU artwork',
  props:{kind:'shape',variant:'graphic-'+variant,fill,stroke,ink,weight:5,w:190,h:190}
}));
const comics = ['BOOM!', 'POW!', 'BAM!', 'CRASH!', 'ZAP!', 'WOW!', 'BANG!'].map((text, i) => ({
  id: 'comic-' + i, name: text, category: 'Comics', subcategory: 'Action text', tags: ['comic', 'burst', text],
  glyph: '💥', license: 'Original WZXU artwork', format: 'procedural canvas',
  props: {kind: 'bubble', variant: 'burst', text, fill: '#ffdc43', bold: true, font: 'condensed', size: 62}
}));
const hud = ['Health', 'Mana', 'Energy', 'Stamina', 'Experience', 'Level', 'Quest', 'Achievement', 'Rank', 'Loot', 'Victory'].flatMap((name, i) =>
  [['Arcade','#27143d','#ff72c7'], ['Sci-fi','#071c35','#5df7ff'], ['Fantasy','#30211c','#ffd581']].map(([theme,fill,stroke]) => ({
    id: 'hud-' + theme + '-' + i, name: theme + ' ' + name, category: 'Gaming', subcategory: theme,
    tags: [theme, name, 'HUD', 'bar', 'status'], glyph: '▰', license: 'Original WZXU artwork', format: 'procedural canvas',
    props: {kind: 'hud', text: name + '  75/100', fill, stroke, ink: '#ffffff', value: 75, size: 28, h: 76}
  })));
const frames = frameStyles.map(([name, variant, fill, stroke, subcategory, weight]) => ({
  id:name.toLowerCase().replaceAll(' ','-'),name,category:'Frames',subcategory,
  style:subcategory === 'Comic Frames' ? 'Comic ink' : subcategory === 'Decorative' || subcategory === 'Print & Film' ? 'Vintage' : variant === 'pixel' ? 'Pixel' : 'Studio',
  tags:[name,subcategory,variant,'frame','border'],format:'procedural canvas',license:'Original WZXU artwork',
  props:{kind:'frame',variant,fill,stroke,weight,fullCanvas:true}
}));
export default [...bubbles, ...graphics, ...artwork, ...frames, ...comics, ...hud];
