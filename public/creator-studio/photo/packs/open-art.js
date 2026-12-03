import artwork from './open-art-data.js';

const packs = {
  Fluent: ['Fluent Emoji', 'MIT'],
  Peeps: ['Open Peeps', 'CC0-1.0'],
  Pixel: ['Kenney Pixel UI', 'CC0-1.0'],
  SciFi: ['Kenney Sci-Fi UI', 'CC0-1.0'],
  Cards: ['Kenney Playing Cards', 'CC0-1.0'],
  Animals: ['Kenney Animals', 'CC0-1.0']
};

const imported = artwork.map(([id, name, category, style, pack, file, keywords]) => {
  const [subcategory, license] = packs[pack];
  const source = './open-art/' + file;
  return { id: 'open-' + id, name, category, subcategory, style, license,
    tags: [subcategory, ...keywords.split(' ')], source, thumbnail: source, props: { kind: 'image' } };
});

const native = (id, name, category, subcategory, style, tags, props) => ({
  id: 'studio-open-' + id, name, category, subcategory, style, tags, props,
  format: 'procedural canvas', license: 'Original WZXU artwork'
});

export default [...imported,
  native('ink-note','Newsprint caption','Comics','Editable captions','Comic ink',['speech','narration','comic','box'],
    {kind:'bubble',variant:'caption',text:'LATER THAT NIGHT…',fill:'#ffe9a3',stroke:'#222238',ink:'#222238',weight:5,w:380,h:94,size:30,bold:true}),
  native('arcade-dialog','Arcade dialogue','Bubbles','Game dialogue','Pixel',['text','chat','game','speech'],
    {kind:'bubble',variant:'pixel',text:'PLAYER READY',fill:'#281e4b',stroke:'#70f3d7',ink:'#ffffff',weight:7,w:340,h:105,size:28,bold:true}),
  native('press-reply','Press box reply','Bubbles','Editorial','Vintage',['speech','caption','retro'],
    {kind:'bubble',variant:'box',text:'EXTRA EDITION',fill:'#fff1cd',stroke:'#51341f',ink:'#51341f',weight:5,w:320,h:104,size:28,bold:true}),
  native('lower-third','Broadcast redaction','Privacy','Area masks','Flat',['cover','hide','redact','privacy'],
    {kind:'privacy',variant:'bar',fill:'#17182a',w:430,h:100,weight:0}),
  native('spotlight-corners','Cinema view corners','Frames','Print & Film','Vintage',['cinema','viewfinder','border','film'],
    {kind:'frame',variant:'viewfinder',fill:'#edc990',stroke:'#b45840',weight:35,fullCanvas:true})
];
