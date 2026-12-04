const freshSamples={
 live:'Earbuds Live Demo',
 restock:'Pocket Earbuds Restock',
 'amazon-features':'Pocket Earbuds Feature Highlights',
 'market-bundle':'Game Night Audio Bundle'
};

export function mountProductAdGallery(launcher, templatePicker, groups) {
 const dialog=document.createElement('dialog');
 dialog.className='ad-gallery';
 dialog.setAttribute('aria-labelledby','ad-gallery-heading');
 dialog.innerHTML=`
  <header><h2 id="ad-gallery-heading">Sample ads</h2><button type="button" data-close>Close</button></header>
  <label>Platform <select autofocus></select></label>
  <figure>
   <img alt="">
   <figcaption aria-live="polite"></figcaption>
  </figure>
  <footer>
   <button type="button" data-previous aria-label="Previous sample">Previous</button>
   <button type="button" data-next aria-label="Next sample">Next</button>
   <button type="button" data-use>Use this template</button>
  </footer>`;
 templatePicker.closest('.qr-workspace').after(dialog);
 const platform=dialog.querySelector('select');
 const image=dialog.querySelector('img');
 const caption=dialog.querySelector('figcaption');
 const samples=groups.map(([label,templates],index)=>{
  platform.add(new Option(label,String(index)));
  const entries=Object.entries(templates);
  const featured=entries.filter(([key])=>Object.hasOwn(freshSamples,key))
   .map(([key,preset])=>[key,preset,freshSamples[key]]);
  return [...featured,...entries];
 });
 let index=0;
 const currentGroup=()=>samples[platform.selectedIndex];
 function render() {
  const group=currentGroup();
  const [key,preset,title]=group[index];
  const label=title ? `${title} · ${preset.label}` : preset.label;
  image.alt=`${label} example for ${groups[platform.selectedIndex][0]}`;
  image.src=new URL(`./product-ad-samples/${key}${title ? '-example' : ''}.webp`,import.meta.url).href;
  caption.textContent=`${label} · ${index+1} of ${group.length}`;
 }
 function move(step) {
  const length=currentGroup().length;
  index=(index+step+length)%length;
  render();
 }
 launcher.addEventListener('click',()=>{
  const groupIndex=samples.findIndex(group=>group.some(([key])=>key===templatePicker.value));
  if(groupIndex>=0){
   platform.selectedIndex=groupIndex;
   index=currentGroup().findIndex(([key])=>key===templatePicker.value);
  }
  render();
  dialog.showModal();
 });
 platform.addEventListener('change',()=>{index=0;render();});
 dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
 dialog.querySelector('[data-previous]').addEventListener('click',()=>move(-1));
 dialog.querySelector('[data-next]').addEventListener('click',()=>move(1));
 dialog.querySelector('[data-use]').addEventListener('click',()=>{
  templatePicker.value=currentGroup()[index][0];
  templatePicker.dispatchEvent(new Event('input',{bubbles:true}));
  dialog.close();
  templatePicker.focus();
 });
 dialog.addEventListener('keydown',event=>{
  if(event.target===platform || (event.key!=='ArrowLeft' && event.key!=='ArrowRight'))return;
  event.preventDefault();
  move(event.key==='ArrowLeft'?-1:1);
 });
}
