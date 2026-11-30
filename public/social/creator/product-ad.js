import {fonts,mountFontPicker} from './font-picker.js';

const formatSizes = {square:[1080,1080],portrait:[1080,1350],story:[1080,1920]};
const themes = {
 midnight:{label:'Midnight',colors:['#15131e','#ffffff','#56e5e4'],font:'sans'},
 cream:{label:'Warm Editorial',colors:['#f7eddd','#251b16','#ff926b'],font:'serif'},
 berry:{label:'Berry Boutique',colors:['#31213b','#fff5fc','#ff9acb'],font:'classicSerif'},
 luxe:{label:'Black & Gold',colors:['#16130f','#fff8e8','#dfb85f'],font:'book'},
 fresh:{label:'Fresh Market',colors:['#eaf4eb','#153424','#79c391'],font:'humanist'},
 sale:{label:'Bold Sale',colors:['#fff3e8','#271512','#e44731'],font:'condensed'},
 studio:{label:'Studio Blue',colors:['#eaf1ff','#102246','#4169e1'],font:'gothic'},
};

const shopChannels = {
 tiktok:'TikTok Shop',
 instagram:'Instagram Shop',
 facebook:'Facebook Shop',
 youtube:'YouTube Shopping',
};

export function mountProductAd(panel) {
 panel.innerHTML = `<div class="intro"><h1>Product Ad Maker</h1><p>Make a product promo for your next post or story.</p></div>
 <div class="qr-workspace product-ad">
  <section class="controls" aria-label="Ad settings">
   <label>Add product photos (up to 2)<input id="ad-photos" type="file" accept="image/png,image/jpeg,image/webp" multiple></label>
   <p id="ad-photo-status" class="hint" role="status">Add photos one at a time or together.</p>
   <div id="ad-framing" hidden>
    <label>Photo to adjust<select id="ad-photo"></select></label>
    <label>Photo fit<select id="ad-fit"><option value="fill">Fill frame</option><option value="fit">Fit whole photo</option></select></label>
    <label>Zoom<input id="ad-zoom" type="range" min="100" max="250" value="100"></label>
    <div class="watermark-actions"><button id="ad-lead" type="button" class="text-button">Make first photo</button><button id="ad-remove" type="button" class="text-button">Remove photo</button></div>
   </div>
   <fieldset class="collage-layout-picker"><legend>Shop badge (optional)</legend><div id="ad-shops">
    <label><input type="radio" name="ad-shop" value="" checked><span aria-hidden="true">—</span><strong>None</strong></label>
    ${Object.entries(shopChannels).map(([key,label])=>`<label><input type="radio" name="ad-shop" value="${key}"><img src="./qr-logos/${key}.svg" alt=""><strong>${label}</strong></label>`).join('')}
   </div></fieldset>
   <label>Post size<select id="ad-format"><option value="square">Square · 1080 × 1080</option><option value="portrait">Portrait · 1080 × 1350</option><option value="story">Story · 1080 × 1920</option></select></label>
   <label>Product name<input id="ad-title" maxlength="60" placeholder="Daily cologne"></label>
   <label>Brand or shop<input id="ad-brand" maxlength="45" placeholder="Your brand"></label>
   <label>Price<input id="ad-price" maxlength="20" placeholder="$29.00"></label>
   <label>Description<textarea id="ad-description" maxlength="120" rows="2" placeholder="A fresh everyday fragrance."></textarea></label>
   <label>Call to action<input id="ad-cta" maxlength="30" placeholder="Shop now"></label>
   <fieldset class="collage-layout-picker"><legend>Color theme</legend><div id="ad-themes">
    ${Object.entries(themes).map(([key,theme])=>`<label><input type="radio" name="ad-theme" value="${key}" ${key==='midnight'?'checked':''}><span class="ad-swatches" aria-hidden="true">${theme.colors.map(color=>`<i style="background:${color}"></i>`).join('')}</span><strong>${theme.label}</strong></label>`).join('')}
   </div></fieldset>
   <details class="crop-advanced"><summary>Customize colors &amp; typography</summary>
    <div class="qr-colors"><label>Background <input id="ad-bg" type="color" value="#15131e"></label><label>Text <input id="ad-ink" type="color" value="#ffffff"></label><label>Accent <input id="ad-accent" type="color" value="#56e5e4"></label></div>
    <div id="ad-font"></div>
   </details>
  </section>
  <section class="workspace qr-live-preview" aria-label="Live ad preview">
   <h2>Live preview</h2><canvas aria-label="Product ad preview"></canvas>
   <p id="ad-status" role="status"></p><button id="ad-download" type="button" class="primary" disabled>Download PNG</button>
  </section>
 </div>`;
 const get=id=>panel.querySelector('#ad-'+id);
 const canvas=panel.querySelector('canvas'), download=get('download');
 const photos=[];
 let selected=0, font='sans', busy=false;
 const shopImages=new Map();
 for (const key of Object.keys(shopChannels)) {
  const image=panel.querySelector(`[name=ad-shop][value=${key}]`).nextElementSibling;
  shopImages.set(key,image);
  image.addEventListener('load',render);
  image.addEventListener('error',render);
 }
 const selectedShop=()=>panel.querySelector('[name=ad-shop]:checked').value;
 const fontPicker=mountFontPicker(get('font'),'Headline font',key=>{font=key;render();});
 const value=key=>get(key).value.trim();
 function syncPhotos() {
  get('framing').hidden=!photos.length;
  get('photos').disabled=busy||photos.length>=2;
  get('photo').replaceChildren(...photos.map((_,i)=>new Option('Photo '+(i+1),i)));
  get('photo').value=String(selected);
  if(!photos.length)return;
  get('fit').value=photos[selected].fit;
  get('zoom').value=photos[selected].zoom;
  get('lead').disabled=selected===0;
 }
 function render() {
  const [width,height]=formatSizes[value('format')];
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');
  const bg=value('bg'),ink=value('ink'),accent=value('accent');
  const photoHeight=height-520;
  const rows=tiles(photos.length,960,photoHeight);
  ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
  ctx.fillStyle=accent;ctx.fillRect(60,46,88,6);
  const shop=selectedShop();
  const badge=shopImages.get(shop);
  const badgeReady=!shop||Boolean(badge?.complete&&badge.naturalWidth>0);
  text(ctx,value('brand'),60,73,31,shop?595:960,ink,'Arial, sans-serif');
  if(shop&&badgeReady)drawShopBadge(ctx,badge,shopChannels[shop],width);
  const photoTop=128;
  rows.forEach((tile,i)=>drawPhoto(ctx,photos[i],tile,60,photoTop,ink));
  const copyY=photoTop+photoHeight+40;
  text(ctx,value('title')||'Your product',60,copyY,67,960,ink,fonts[font].family);
  const price=value('price');
  if(price){
   ctx.font='700 37px Arial, sans-serif';
   const tagWidth=Math.min(440,ctx.measureText(price).width+42);
   ctx.fillStyle=accent;ctx.fillRect(60,copyY+82,tagWidth,55);
   text(ctx,price,81,copyY+89,37,tagWidth-42,contrast(accent),'Arial, sans-serif');
  }
  ctx.font='400 32px Arial, sans-serif';
  ctx.fillStyle=ink;ctx.textBaseline='top';
  const lines=wrap(ctx,value('description'),960);
  lines.forEach((line,i)=>ctx.fillText(line,60,copyY+(price?151:88)+i*38,960));
  if(value('cta')){
   const ctaY=height-100;
   ctx.fillStyle=accent;ctx.fillRect(60,ctaY,385,58);
   text(ctx,value('cta'),78,ctaY+13,27,349,contrast(accent),'Arial, sans-serif');
  }
  const ready=!busy&&badgeReady&&photos.length>=rows.length&&Boolean(value('title'));
  download.disabled=!ready;
  get('status').textContent=busy?'Opening photos…':!badgeReady?(badge?.complete?'Shop badge could not load. Pick another badge or None.':'Loading shop badge…'):photos.length<rows.length
   ? `Add ${rows.length-photos.length} more ${rows.length-photos.length===1?'photo':'photos'} for this template.`
   : !value('title')?'Enter a product name to download.':`${width} × ${height} PNG · Ready to download`;
 }
 get('photos').addEventListener('change',async event=>{
  const files=[...event.target.files];
  event.target.value='';
  if(!files.length||busy)return;
  if(files.length>2-photos.length||files.some(file=>!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>25*1024*1024)){
   get('photo-status').textContent='Choose up to two PNG, JPG, or WebP photos total, each under 25 MB.';
   return;
  }
  busy=true;syncPhotos();render();
  const results=await Promise.allSettled(files.map(loadPhoto));
  const added=results.filter(result=>result.status==='fulfilled').map(result=>({image:result.value,fit:'fill',zoom:100}));
  if(added.length){
   selected=photos.length;
   photos.push(...added);

  }
  busy=false;
  get('photo-status').textContent=added.length===files.length?`${photos.length} of 2 photos added.`:'Some images could not be opened. Try another PNG, JPG, or WebP.';
  syncPhotos();render();
 });
 get('photo').addEventListener('change',()=>{selected=Number(value('photo'));syncPhotos();});
 for(const key of ['fit','zoom'])get(key).addEventListener('input',()=>{
  if(photos[selected])photos[selected][key]=key==='zoom'?Number(value(key)):value(key);
 });
 get('lead').addEventListener('click',()=>{
  photos.unshift(...photos.splice(selected,1));selected=0;syncPhotos();render();
 });
 get('remove').addEventListener('click',()=>{
  photos.splice(selected,1);selected=Math.max(0,Math.min(selected,photos.length-1));
  get('photo-status').textContent=`${photos.length} of 2 photos added.`;
  syncPhotos();render();
 });
 panel.querySelector('.controls').addEventListener('input',event=>{
  if(event.target.name==='ad-theme'){
   const theme=themes[event.target.value];
   ['bg','ink','accent'].forEach((key,index)=>{get(key).value=theme.colors[index];});
   font=theme.font;
   fontPicker.select(font);
  }
  if(event.target!==get('photos'))render();
 });
 download.addEventListener('click',()=>{
  if(download.disabled)return;
  const link=document.createElement('a');
  link.href=canvas.toDataURL('image/png');link.download='WZXU-product-ad.png';link.click();
 });
 syncPhotos();render();
}

async function loadPhoto(file) {
 const url=URL.createObjectURL(file);
 try {
  const image=new Image();image.src=url;await image.decode();
  const scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight));
  const normalized=document.createElement('canvas');
  normalized.width=Math.max(1,Math.round(image.naturalWidth*scale));
  normalized.height=Math.max(1,Math.round(image.naturalHeight*scale));
  normalized.getContext('2d').drawImage(image,0,0,normalized.width,normalized.height);
  return normalized;
 } finally {URL.revokeObjectURL(url);}
}
function tiles(count,width,height) {
 if(count<2)return [[0,0,width,height]];
 const half=(width-12)/2;
 return [[0,0,half,height],[half+12,0,half,height]];
}
function drawShopBadge(ctx,image,label,width) {
 const x=width-380,y=46,w=320,h=56;
 ctx.fillStyle='#ffffff';
 ctx.beginPath();ctx.roundRect(x,y,w,h,12);ctx.fill();
 const ratio=28/Math.max(image.naturalWidth,image.naturalHeight);
 const dw=image.naturalWidth*ratio,dh=image.naturalHeight*ratio;
 ctx.drawImage(image,x+15+(28-dw)/2,y+(h-dh)/2,dw,dh);
 text(ctx,label,x+55,y+15,24,w-70,'#171719','Arial, sans-serif');
}
function drawPhoto(ctx,photo,[x,y,w,h],left,top,ink) {
 x+=left;y+=top;
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,16);ctx.clip();
 ctx.fillStyle=ink;ctx.globalAlpha=.1;ctx.fillRect(x,y,w,h);ctx.globalAlpha=1;
 if(photo){
  const image=photo.image;
  const ratio=(photo.fit==='fit'?Math.min:Math.max)(w/image.width,h/image.height)*photo.zoom/100;
  const dw=image.width*ratio,dh=image.height*ratio;
  ctx.drawImage(image,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
 } else text(ctx,'Product photo',x+20,y+20,23,w-40,ink,'Arial, sans-serif');
 ctx.restore();
}
function text(ctx,value,x,y,size,width,color,font) {
 if(!value)return;
 ctx.font=`700 ${size}px ${font}`;ctx.fillStyle=color;ctx.textBaseline='top';
 ctx.fillText(value,x,y,width);
}
function wrap(ctx,value,width) {
 const lines=[];
 for(const word of value.split(/\s+/)){
  const i=lines.length-1;
  if(i>=0&&(lines.length===2||ctx.measureText(lines[i]+' '+word).width<=width))lines[i]+=' '+word;
  else lines.push(word);
 }
 return lines;
}
function contrast(hex) {
 const rgb=[1,3,5].map(index=>parseInt(hex.slice(index,index+2),16));
 return rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>145?'#171719':'#ffffff';
}
