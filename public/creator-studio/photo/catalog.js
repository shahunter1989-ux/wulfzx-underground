export const packs = [
  { categories: ['Social Media'], load: () => import('./packs/social.js') },
  { categories: ['Bubbles', 'Illustrations', 'Labels & Badges', 'Shapes', 'Frames', 'Effects', 'Privacy', 'Comics', 'Gaming'], featured: true, load: () => import('./packs/drawn.js') },
  { categories: ['Reactions', 'Accessories', 'Pets & Animals', 'Fantasy', 'Science Fiction', 'Retro', 'Celebrations', 'Everyday'], load: () => import('./packs/emoji.js') },
  { categories: ['Comics','Gaming','Reactions','Accessories','Pets & Animals','Fantasy','Science Fiction','Retro','Celebrations',
    'Everyday','Illustrations','Labels & Badges','Shapes','Effects','Privacy'], featured: true, load: () => import('./packs/collection-art.js') }
];
export const categories = [...new Set(packs.flatMap(pack => pack.categories))];
export async function findAssets(category, query, favorites, recent) {
  const words = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const filter = words.length > 0;
  const loaded = await Promise.all(packs.filter(pack => filter || (category === 'Featured' ? pack.featured :
    !categories.includes(category) || pack.categories.includes(category)))
    .map(async pack => (await pack.load()).default));
  return loaded.flat().filter(item => {
    if (filter) return words.every(word => [item.name,item.category,item.subcategory,...item.tags].join(' ').toLowerCase().includes(word));
    if (category === 'Favorites') return favorites.includes(item.id);
    if (category === 'Recent') return recent.includes(item.id);
    if (category === 'Featured') return [
      'Manga speech','Golden Age triptych','Manga diagonal spread overlay','Ink lightning','Player status card',
      'Mana crystals','Comic gasp','Arcade heart eyes','Rose aviators','Streamer headset','Fox scout','Potion of sparks',
      'Mixtape cassette','Prismatic lens rings'
    ].includes(item.name);
    return item.category === category;
  }).sort((a, b) => category === 'Recent' ? recent.indexOf(a.id) - recent.indexOf(b.id) :
    Number(b.id.startsWith('studio-')) - Number(a.id.startsWith('studio-')));
}
