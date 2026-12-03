const groups = [
  ['Reactions', 'Happy 😀|Sad 😢|Angry 😡|Laughing 😂|Surprised 😮|Silly 🤪|Cool 😎|Thinking 🤔|Skull 💀|Thumbs up 👍|Peace ✌️|Applause 👏|Wave 👋|Fire 🔥|Heart ❤️|Star ⭐|Crown 👑|Sparkles ✨'],
  ['Accessories', 'Sunglasses 🕶️|Glasses 👓|Baseball cap 🧢|Top hat 🎩|Cowboy hat 🤠|Helmet ⛑️|Eyes 👀|Lips 👄|Headphones 🎧|Ring 💍|Bow 🎀|Wings 🪽|Halo 😇|Mask 🎭|Pirate flag 🏴‍☠️'],
  ['Pets & Animals', 'Dog 🐶|Cat 🐱|Wolf 🐺|Bear 🐻|Fox 🦊|Rabbit 🐰|Bird 🐦|Owl 🦉|Snake 🐍|Lizard 🦎|Horse 🐴|Cow 🐮|Pig 🐷|Lion 🦁|Paw prints 🐾|Bone 🦴|Turtle 🐢'],
  ['Fantasy', 'Sword 🗡️|Shield 🛡️|Potion 🧪|Spell book 📖|Dragon 🐉|Gem 💎|Coin 🪙|Treasure 🧰|Wand 🪄|Crystal ball 🔮|Castle 🏰|Unicorn 🦄'],
  ['Science Fiction', 'Robot 🤖|Computer 💻|Satellite 🛰️|Spaceship 🚀|Planet 🪐|Alien 👽|UFO 🛸|Antenna 📡|Battery 🔋|Magnet 🧲|Microscope 🔬|Atom ⚛️'],
  ['Retro', 'Cassette 📼|Television 📺|Joystick 🕹️|Floppy disk 💾|Disc 💿|Radio 📻|Pager 📟|Camera 📷|Telephone ☎️|Boombox 🎶'],
  ['Celebrations', 'Birthday cake 🎂|Balloons 🎈|Confetti 🎊|Party popper 🎉|Gift 🎁|Christmas tree 🎄|Pumpkin 🎃|Valentine 💌|Fireworks 🎆|Graduation 🎓|Wedding 💒|Autumn 🍂|Snowflake ❄️|Spring 🌸'],
  ['Everyday', 'Pizza 🍕|Coffee ☕|Basketball 🏀|Soccer ⚽|Guitar 🎸|Music 🎵|Airplane ✈️|Car 🚗|Mountain 🏔️|Sun ☀️|Moon 🌙|Lightning ⚡|Flower 🌻|Rainbow 🌈|Book 📚|Briefcase 💼']
];

export default groups.flatMap(([category, entries]) => entries.split('|').map(entry => {
  const split = entry.lastIndexOf(' ');
  const name = entry.slice(0, split), glyph = entry.slice(split + 1);
  return { id: 'glyph-' + name.toLowerCase().replaceAll(' ', '-'), name, category, subcategory: 'Emoji',
    tags: [name, category, 'sticker', 'emoji'], glyph, format: 'native emoji',
    license: 'Unicode character rendered by device fonts', props: { kind: 'sticker', text: glyph, size: 118, w: 150, h: 150 } };
}));
