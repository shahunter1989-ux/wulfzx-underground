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
  ['linkedin','LinkedIn','Professional','linkedin in work business professional networking','https://brand.linkedin.com/in-logo'],
  ['kick','KICK','Video & Streaming','kick livestream live stream channel gaming creator','https://about.kick.com/brand'],
  ['mastodon','Mastodon','Social Networks','mastodon fediverse activitypub decentralized social profile','https://joinmastodon.org/branding'],
  ['pinterest','Pinterest','Social Networks','pinterest pin pinboard save boards visual discovery profile','https://business.pinterest.com/en-us/brand-guidelines/'],
  ['telegram','Telegram','Communities & Messaging','telegram messaging chat channel group paper plane t.me','https://telegram.org/tour/screenshots'],
  ['github-black','GitHub · Black','Professional','github developer code repository invertocat github black','https://brand.github.com/foundations/logo'],
  ['github-white','GitHub · White','Professional','github developer code repository invertocat github white','https://brand.github.com/foundations/logo',true],
  ['ko-fi','Ko-fi','Creator Support','ko-fi kofi coffee tip donation membership creator support','https://more.ko-fi.com/brand-assets'],
  ['patreon','Patreon','Creator Support','patreon membership supporter patron subscription creator','https://www.patreon.com/en-GB/brand'],
  ['substack','Substack','Publishing & Podcasts','substack newsletter writer publishing podcast subscription','https://substack.com/brand'],
  ['spotify','Spotify','Publishing & Podcasts','spotify podcast audio music listen streaming playlist','https://developer.spotify.com/documentation/design'],
  ['onlyfans','OnlyFans','Creator Subscriptions','onlyfans only fans of creator subscription membership paid profile','https://onlyfans.com/brand'],
  ['fansly','Fansly · Blue','Creator Subscriptions','fansly fans creator subscription membership paid profile blue','https://creatorhub.fansly.com/fansly-posts-48/'],
  ['fansly-white','Fansly · White','Creator Subscriptions','fansly fans creator subscription membership paid profile white','https://creatorhub.fansly.com/fansly-posts-48/',true],
  ['loyalfans','LoyalFans · Red','Creator Subscriptions','loyalfans loyal fans creator subscription membership profile red','https://www.loyalfans.com/media-kit'],
  ['loyalfans-white','LoyalFans · White','Creator Subscriptions','loyalfans loyal fans creator subscription membership profile white','https://www.loyalfans.com/media-kit',true],
  ['mym','MYM','Creator Subscriptions','mym mym fans creator subscription membership profile','https://corporate.mym.com/en/nos-actualites/press-kit-2025',true]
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
