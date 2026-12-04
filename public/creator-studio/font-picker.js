export const fonts = {
 sans:{label:'Bold Sans',family:'Arial, sans-serif'},
 condensed:{label:'Condensed Display',family:'Impact, "Arial Narrow", sans-serif'},
 serif:{label:'Editorial Serif',family:'Georgia, serif'},
 mono:{label:'Monospace',family:'"Courier New", monospace'},
 rounded:{label:'Trebuchet',family:'"Trebuchet MS", sans-serif'},
 wide:{label:'Wide Sans',family:'Verdana, sans-serif'},
 humanist:{label:'Humanist Sans',family:'"Segoe UI", Calibri, sans-serif'},
 modernSerif:{label:'Modern Serif',family:'Cambria, Georgia, serif'},
 classicSerif:{label:'Classic Serif',family:'"Palatino Linotype", Palatino, serif'},
 handwritten:{label:'Handwritten',family:'"Segoe Print", "Bradley Hand", cursive'},
 comic:{label:'Comic Lettering',family:'"Comic Sans MS", "Comic Sans", cursive'},
 terminal:{label:'Terminal',family:'Consolas, Monaco, monospace'},
 slab:{label:'Slab Serif',family:'Rockwell, "Roboto Slab", serif'},
 book:{label:'Book Serif',family:'Garamond, "Hoefler Text", serif'},
 gothic:{label:'Gothic Sans',family:'"Franklin Gothic Medium", "Arial Narrow", sans-serif'},
 clean:{label:'Clean Sans',family:'Tahoma, sans-serif'},
 typewriter:{label:'Typewriter',family:'"Lucida Console", "American Typewriter", monospace'},
 script:{label:'Brush Script',family:'"Brush Script MT", "Segoe Script", cursive'},
};

export function mountFontPicker(container,label,onSelect,initial='sans') {
 const menu=document.createElement('dialog');
 menu.className='studio-font-dialog';
 menu.setAttribute('aria-label',label);
 const trigger=document.createElement('button');
 trigger.type='button';
 trigger.className='studio-font-trigger';
 trigger.setAttribute('aria-haspopup','dialog');
 const current=document.createElement('span');
 trigger.append(label+' ',current);
 const header=document.createElement('header');
 const heading=document.createElement('h2');
 heading.textContent=label;
 const close=document.createElement('button');
 close.type='button';
 close.className='text-button';
 close.textContent='Close';
 header.append(heading,close);
 const choices=document.createElement('div');
 choices.className='studio-font-options';
 choices.setAttribute('role','group');
 choices.setAttribute('aria-label',label+' choices');
 menu.append(header,choices);
 container.replaceChildren(trigger,menu);
 trigger.addEventListener('click',()=>{
  menu.showModal();
  choices.querySelector('[aria-pressed="true"]')?.focus();
 });
 close.addEventListener('click',()=>menu.close());
 menu.addEventListener('close',()=>trigger.focus());
 menu.addEventListener('click',event=>{
  if(event.target!==menu)return;
  const box=menu.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)menu.close();
 });
 const buttons=Object.entries(fonts).map(([key,font])=>{
  const button=document.createElement('button');
  button.type='button';
  const name=document.createElement('span');
  name.className='studio-font-name';
  name.textContent=font.label;
  const sample=document.createElement('span');
  sample.className='studio-font-sample';
  sample.setAttribute('aria-hidden','true');
  sample.textContent='Aa Bb 123';
  sample.style.fontFamily=font.family;
  button.append(name,sample);
  button.addEventListener('click',()=>{
   select(key);
   menu.close();
   onSelect(key);
  });
  choices.append(button);
  return [key,button];
 });
 function select(key) {
  if (!Object.hasOwn(fonts,key)) key='sans';
  const font=fonts[key];
  current.textContent=font.label;
  current.style.fontFamily=font.family;
  for(const [value,button] of buttons) button.setAttribute('aria-pressed',String(value===key));
 }
 select(initial);
 return {select};
}
