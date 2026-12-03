import { blank, layer } from './project.js';
import { posterDesigns } from './poster-designs.js';

export const posterFamilies = {
  'Trading card': ['Fantasy','Sci-fi','Retro','Sports','Gaming','Pets','Superhero','Minimalist','Legendary','Holographic'],
  'Wanted poster': ['Western','Futuristic','Retro','Humorous','Fantasy'],
  'Comic cover': ['Classic','Manga','Action'],
  'Movie poster': ['Action','Horror','Comedy','Science fiction','Fantasy','Adventure','Romance'],
  'Magazine cover': ['Fashion','Technology','Gaming','Pets','Lifestyle','Humor'],
  'Gaming profile': ['Arcade','Sci-fi','Fantasy']
};
const caption = (name, text, y, size, extra = {}) => layer('text', name, {
  x: 36, y, w: 828, h: 100, text, size, ink: '#ffffff', bold: true, ...extra
});

export function makeTemplate(name, theme, input = {}) {
  const project = { ...blank(), width: 900, height: 1200 };
  const photo = (y,h) => layer('image','Template photo',{x:56,y,w:788,h,fill:'#29364c',ink:'#ffffff',fit:'contain',padPhoto:true});
  if (name === 'meme') {
    project.height = 900;
    project.layers = [layer('image','Meme photo',{x:0,y:0,w:900,h:900,fill:'#29364c',ink:'#ffffff',fit:'contain',padPhoto:true}),
      caption('Top caption','TOP TEXT',24,86,{outline:true,weight:10,font:'condensed'}),
      caption('Bottom caption','BOTTOM TEXT',776,86,{outline:true,weight:10,font:'condensed'})];
    return project;
  }
  if (name === 'achievement') {
    project.height = 500;
    const ranks = ['Common','Uncommon','Rare','Epic','Legendary'];
    const colors = ['#d4dce8','#74ed92','#70d2ff','#d7a7ff','#ffdb71'];
    const rank = ranks.includes(theme) ? theme : 'Rare';
    const ink = colors[ranks.indexOf(rank)];
    project.background = '#172134';
    project.layers = [
      layer('frame','Achievement border',{x:12,y:12,w:876,h:476,fill:ink,stroke:'#fff1d1',
        variant:['classic','mat','circuit','pixel','deco'][ranks.indexOf(rank)],weight:21}),
      layer('sticker','Achievement icon',{x:340,y:18,w:220,h:185,text:input.icon || '🏆',size:130}),
      caption('Rarity',rank.toUpperCase(),185,33,{ink}),
      caption('Achievement title',input.title || 'Achievement unlocked',269,70),
      caption('Description',input.description || 'You did the thing!',370,42)
    ];
    return project;
  }
  if (name === 'headline') {
    project.satire = true;
    const styles = { Retro: ['#ebdbb5','#321707','serif'], Tabloid: ['#ffe345','#451424','condensed'],
      'Breaking news': ['#f2f6ff','#17438e','sans'], Futuristic: ['#151934','#84dcff','mono'] };
    const [background,ink,font] = Object.hasOwn(styles, theme) ? styles[theme] : styles.Retro;
    project.background = background;
    const variants = {
      Retro: ['paper','classic'], Tabloid: ['halftone','comic'], 'Breaking news': ['scanlines','classic'], Futuristic: ['grid','circuit']
    };
    const [texture,border] = Object.hasOwn(variants,theme) ? variants[theme] : variants.Retro;
    project.layers = [layer('effect','Newsprint texture',{x:0,y:0,w:900,h:1200,variant:texture,fill:ink,opacity:.17}),
      photo(390,580),
      caption('Publication',input.publication || 'THE DAILY WZXU',26,67,{ink,font}),
      caption('Headline',input.title || 'Local Cat Elected Mayor',136,77,{ink,font}),
      caption('Subheadline',input.description || 'Residents approve of the new nap policy.',244,36,{ink,font}),
      layer('frame','Newspaper border',{x:10,y:10,w:880,h:1180,fill:ink,stroke:background,variant:border,weight:20})];
    return project;
  }
  if (!Object.hasOwn(posterDesigns, name)) return project;
  const themes = posterFamilies[name];
  return { ...project, ...posterDesigns[name](themes.includes(theme) ? theme : themes[0], themes) };
}
