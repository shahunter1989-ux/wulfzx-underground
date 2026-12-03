const pick = items => items[Math.floor(Math.random() * items.length)];
const words = text => text.split(' ');
const onset = words('b br c ch d dr f fl g gr h j k l m n p pr r s sh st t th v w y z');
const vowel = words('a ae ai e ea ei i ia io o oa oi u ui y');
const coda = words('n r s th l m nd nt x rn sh k');
const blocked = /fuck|shit|cunt|bitch|whore|slut|nigg|fagg|kike|chink|spic|retard|asshole|piss|dick|cock/i;
const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);
const syllable = () => pick(onset) + pick(vowel) + (Math.random() < .6 ? pick(coda) : '');
const invented = count => capitalize(Array.from({length:count},syllable).join(''));

export function characterName(kind = 'full', filtered = true) {
  for (let i = 0; i < 30; i++) {
    const first = invented(pick([2,2,3])), last = invented(pick([2,3,3]));
    const result = kind === 'first' ? first : kind === 'last' ? last : first + ' ' + last;
    if (!filtered || !blocked.test(result.replace(/\W/g,''))) return result;
  }
  return kind === 'first' ? 'Alera' : kind === 'last' ? 'Veloran' : 'Alera Veloran';
}

export const styles = {
  Clean: ['Amber Ivory Nova Slate Silver River Quiet Clear Bright True Wild Swift','Echo Drift Bloom Signal Crest Trail Finch Orbit Harbor Grove Vale Peak'],
  Funny: ['Pickled Sleepy Wobbly Crunchy Toasted Dizzy Grumpy Tiny Sneaky Bouncy Crispy Spicy','Waffle Ferret Noodle Turnip Biscuit Pigeon Hamster Pickle Pancake Gopher Crouton Socks'],
  Competitive: ['Swift Apex Elite Prime Strike Volt Rift Viper Razor Savage Sharp Rapid','Vector Edge Shift Aim Pulse Rush Saber Dash Ace Surge Flare Clutch'],
  Fantasy: ['Rune Iron Moon Thorn Star Dusk Ash Dawn Ember Fable Storm Elder','Warden Knight Mage Forge Rider Reach Vow Heart Blade Crown Sage Oath'],
  'Sci-fi': ['Ion Plasma Quantum Lunar Solar Astro Vector Zero Neon Nova Delta Orbital','Relay Nexus Pilot Drive Beam Sector Beacon Grid Core Frame Synth Rig'],
  Retro: ['Pixel Turbo Tape Ultra Analog Laser CRT Voxel Glitch Byte Mega Stereo','Kid Arcade Cassette Runner Blaster Bit Wave Sprite Circuit Track Deck Joy']
};
function tokens(style) {
  return (Object.hasOwn(styles,style) ? styles[style] : styles.Clean).map(words).map(pick);
}

export function gamertag({style,prefix = '',suffix = '',numbers = false} = {}) {
  const [first,last] = tokens(style);
  return prefix + first + last + suffix + (numbers ? String(10 + Math.floor(Math.random()*990)) : '');
}

export function guildName({style,kind = 'Guild',prefix = '',suffix = ''} = {}) {
  const [first,last] = tokens(style);
  return [prefix,pick([first+' '+last,first+' '+kind+' of '+last,last+' '+kind,kind+' of the '+first+' '+last]),suffix]
    .filter(Boolean).join(' ');
}

export function funnyHeadline(filtered = true) {
  const subject = pick(['Neighborhood Cat','Local Gamer','Mysterious Raccoon','Retired Wizard','Town Librarian','Mayor’s Goldfish','School Mascot','Grandma’s Book Club','Confused Robot','Bakery Staff']);
  const object = pick(['Missing Pizza Slice','World’s Smallest Parade','Record-Breaking Nap','Unscheduled Dance Battle','Suspiciously Polite Ghost','Emergency Snack Reserve','Lifetime Supply of Croutons','City’s Last Working Fax Machine']);
  const structures = [
    () => subject+' Takes Credit for '+object,
    () => subject+' Calls Press Conference About '+object,
    () => subject+' Announces New Plan to Protect '+object,
    () => subject+' Wins Dispute Over '+object,
    () => subject+' Blames Committee for '+object
  ];
  if (!filtered) structures.push(
    () => subject+' Tells City Council to “Get Stuffed” Over '+object,
    () => subject+' Opens Investigation Into One Hell of a '+object,
    () => subject+' Accuses '+object+' of Being a Complete Pain in the Butt'
  );
  return pick(structures)();
}
