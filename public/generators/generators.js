import { characterName, gamertag, guildName, styles } from './procedural.js';

try {
  document.documentElement.dataset.theme = localStorage.getItem('wzxu.creator-studio.appearance') || 'dark';
} catch {}

const titles = {character:'Character Name Generator',gamertag:'Gamertag Generator',guild:'Guild Name Generator'};
const requested = new URLSearchParams(location.search).get('tool');
const tool = Object.hasOwn(titles,requested) ? requested : 'character';
document.querySelector('a[href="?tool=' + tool + '"]').setAttribute('aria-current','page');
const panel = document.querySelector('#generator');
const label = (name, content) => '<label>' + name + content + '</label>';
const select = (id, name, options) => label(name,'<select id="' + id + '">' + options.map(value => '<option>' + value + '</option>').join('') + '</select>');
const input = (id, name, limit = 50) => label(name,'<input id="' + id + '" maxlength="' + limit + '">');
const button = (id, name, type = 'secondary') => '<button class="' + type + '" type="button" id="' + id + '">' + name + '</button>';
const filtered = '<label class="generator-check"><input type="checkbox" id="filtered" checked> Filter strong language</label>';
const generate = button('generate','Generate again','primary');
const textControls = {
  character: select('kind','Name format',['Full name','First name','Last name']) + filtered,
  gamertag: select('style','Style',Object.keys(styles)) + input('prefix','Prefix',24) + input('suffix','Suffix',24) +
    '<label class="generator-check"><input type="checkbox" id="numbers"> Add numbers</label><p class="hint">Check availability on your platform.</p>',
  guild: select('style','Style',Object.keys(styles)) + select('kind','Group type',['Guild','Clan','Team','Faction','Order','Fleet']) +
    input('prefix','Prefix',24) + input('suffix','Suffix',24)
};

panel.innerHTML = '<h2 id="generator-title">' + titles[tool] + '</h2>' + textControls[tool] +
  '<output id="result" aria-live="polite"></output>' + generate + button('copy','Copy') +
  '<p role="status" id="status"></p>';
const get = id => panel.querySelector('#' + id);
const value = id => get(id)?.value.trim() || '';

const generators = {
  character: () => characterName(value('kind').split(' ')[0].toLowerCase(),get('filtered').checked),
  gamertag: () => gamertag({style:value('style'),prefix:value('prefix'),suffix:value('suffix'),numbers:get('numbers').checked}),
  guild: () => guildName({style:value('style'),kind:value('kind'),prefix:value('prefix'),suffix:value('suffix')})
};
const next = () => { get('result').textContent = generators[tool](); get('status').textContent = ''; };
get('generate').addEventListener('click',next);
get('copy').addEventListener('click',async () => {
  try {
    await navigator.clipboard.writeText(get('result').textContent);
    get('status').textContent = 'Copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(get('result'));
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    get('status').textContent = 'Name selected. Use your device’s copy command.';
  }
});
next();
