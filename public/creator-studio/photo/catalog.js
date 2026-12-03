export const packs = [
  { categories: ['Social Media'], load: () => import('./packs/social.js') },
  { categories: ['Bubbles', 'Illustrations', 'Labels & Badges', 'Shapes', 'Frames', 'Effects', 'Privacy', 'Comics', 'Gaming'], featured: true, load: () => import('./packs/drawn.js') },
  { categories: ['Reactions', 'Accessories', 'Pets & Animals', 'Fantasy', 'Science Fiction', 'Retro', 'Celebrations', 'Everyday'], load: () => import('./packs/emoji.js') },
  { categories: ['Comics','Gaming','Reactions','Accessories','Pets & Animals','Fantasy','Science Fiction','Retro','Celebrations',
    'Everyday','Illustrations','Labels & Badges','Shapes','Effects','Privacy'], featured: true, load: () => import('./packs/collection-art.js') },
  { categories: ['Reactions','Gaming','Illustrations','Comics','Frames','Bubbles','Accessories','Pets & Animals','Fantasy',
    'Science Fiction','Retro','Celebrations','Everyday','Labels & Badges','Shapes','Effects','Privacy'],
    featured: true, load: () => import('./packs/open-art.js') },
  { categories: ['Comics','Business'], featured: true, load: () => import('./packs/comics-business.js') }
];
export const categories = [...new Set(packs.flatMap(pack => pack.categories))];
export async function findAssets(category, query, favorites, recent, {scope = 'all'} = {}) {
  const words = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const filter = words.length > 0;
  const globalSearch = filter && scope === 'all';
  const loaded = await Promise.all(packs.filter(pack => globalSearch || (category === 'Featured' ? pack.featured :
    !categories.includes(category) || pack.categories.includes(category)))
    .map(async pack => (await pack.load()).default));
  function inCollection(item) {
    if (category === 'Favorites') return favorites.includes(item.id);
    if (category === 'Recent') return recent.includes(item.id);
    if (category === 'Featured') return [
      'Manga speech','Golden Age triptych','Manga diagonal spread overlay','Ink lightning','Player status card',
      'Mana crystals','Comic gasp','Arcade heart eyes','Rose aviators','Streamer headset','Fox scout','Potion of sparks',
      'Mixtape cassette','Prismatic lens rings','Star-struck · 3D','Cobalt pixel tile',
      'Portrait 12','Speedline cover overlay','Arcade dialogue','Pop-art POW','Open house ribbon','Front door badge'
    ].includes(item.name);
    return item.category === category;
  }
  return loaded.flat().filter(item => {
    if (!globalSearch && !inCollection(item)) return false;
    return !filter || words.every(word => [item.name,item.category,item.subcategory,item.style,...item.tags].join(' ').toLowerCase().includes(word));
  }).sort((a, b) => category === 'Recent' ? recent.indexOf(a.id) - recent.indexOf(b.id) :
    Number(b.id.startsWith('studio-')) - Number(a.id.startsWith('studio-')));
}
