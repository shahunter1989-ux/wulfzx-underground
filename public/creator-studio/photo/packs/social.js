const facebook = 'https://www.meta.com/brand/resources/facebook/logo/';
const instagram = 'https://www.meta.com/fr-fr/brand/resources/instagram/instagram-brand/';
const x = 'https://about.x.com/en/who-we-are/brand-toolkit';
const logos = [
  ['youtube','YouTube','Video & Streaming','youtube video channel play subscribe yt','https://brand.youtube/'],
  ['twitch','Twitch','Video & Streaming','twitch livestream stream channel streamer glitch','https://brand.twitch.com/'],
  ['instagram-gradient','Instagram · Gradient','Social Networks','instagram ig reels camera gradient colorful',instagram],
  ['instagram-black','Instagram · Black','Social Networks','instagram ig reels camera monochrome black',instagram],
  ['facebook','Facebook','Social Networks','facebook fb meta page community blue',facebook],
  ['x-black','X · Black','Social Networks','x twitter formerly profile monochrome black',x],
  ['x-white','X · White','Social Networks','x twitter formerly profile monochrome white',x,true],
  ['bluesky','Bluesky','Social Networks','bluesky blue sky bsky butterfly atproto','https://bsky.social/about/support/icons'],
  ['discord','Discord','Communities & Messaging','discord clyde community server invite gaming blurple','https://discord.com/branding'],
  ['reddit','Reddit','Communities & Messaging','reddit snoo subreddit discussion community','https://redditinc.com/brand'],
  ['whatsapp','WhatsApp','Communities & Messaging','whatsapp chat message phone green','https://www.meta.com/brand/resources/whatsapp/whatsapp-brand/'],
  ['linkedin','LinkedIn','Professional','linkedin in work business professional networking','https://brand.linkedin.com/in-logo']
];

const entries = logos.map(([key,name,subcategory,search,guidelines,light=false]) => ({
  id:'social-'+key,name,subcategory,category:'Social Media',
  tags:['social media','official logo','official icon',...search.split(' ')],
  source:'../social-logos/'+key+'.png',
  thumbnail:'../social-logos/'+key+'.webp',
  guidelines, light, format:'official brand mark',
  props:{kind:'image',brandMark:'social-'+key}
}));
const byId = new Map(entries.map(entry=>[entry.id,entry]));
export const socialMark = id => byId.get(id);
export default entries;
