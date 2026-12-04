import {fonts,mountFontPicker} from './font-picker.js';
import {drawShopTemplate,shopTemplates} from './product-ad-shop.js';
import {amazonImageSize,amazonTemplates,drawAmazonImage} from './product-ad-amazon.js';
import {nudgeProductPhoto,productPhotoPlacement} from './product-ad-photo.js';
import {drawMarketplaceImage,marketplaceSize,marketplaceTemplates} from './product-ad-marketplace.js';
import {download as saveFile} from './photo/project.js';
import {mountProductAdGallery} from './product-ad-gallery.js';

const formatSizes = {square:[1080,1080],portrait:[1080,1350],story:[1080,1920]};
const photoTypes = ['image/png','image/jpeg','image/webp'];
const validImage = file => photoTypes.includes(file.type)&&file.size<=25*1024*1024;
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
   <label>Ad template<select id="ad-template" aria-describedby="ad-template-info"><option value="classic">Classic product ad</option><optgroup id="ad-shop-templates" label="TikTok Shop–style"></optgroup><optgroup id="ad-amazon-templates" label="Amazon listing images"></optgroup><optgroup id="ad-marketplace-templates" label="Facebook Marketplace"></optgroup></select></label>
   <p id="ad-template-info" class="hint">A flexible layout for a product post or story.</p>
   <button type="button" id="ad-browse-samples" aria-haspopup="dialog">Browse sample ads</button>
   <label>Add product photos (up to 2)<input id="ad-photos" type="file" accept="image/png,image/jpeg,image/webp" multiple></label>
   <p id="ad-photo-status" class="hint" role="status">Add photos one at a time or together.</p>
   <div id="ad-framing" hidden>
    <label>Photo to adjust<select id="ad-photo"></select></label>
    <label id="ad-fit-field">Photo fit<select id="ad-fit"><option value="fill">Fill frame</option><option value="fit">Fit whole photo</option></select></label>
    <label>Zoom<input id="ad-zoom" type="range" min="100" max="250" value="100"></label>
    <div class="watermark-actions"><button id="ad-center-photo" type="button" class="text-button">Center photo</button><button id="ad-lead" type="button" class="text-button">Make first photo</button><button id="ad-remove" type="button" class="text-button">Remove photo</button></div>
   </div>
   <fieldset id="ad-shop-badge" class="collage-layout-picker"><legend>Shop badge (optional)</legend><div id="ad-shops">
    <label><input type="radio" name="ad-shop" value="" checked><span aria-hidden="true">—</span><strong>None</strong></label>
    ${Object.entries(shopChannels).map(([key,label])=>`<label><input type="radio" name="ad-shop" value="${key}"><img src="./qr-logos/${key}.svg" alt=""><strong>${label}</strong></label>`).join('')}
   </div></fieldset>
   <label id="ad-format-field">Post size<select id="ad-format"><option value="square">Square · 1080 × 1080</option><option value="portrait">Portrait · 1080 × 1350</option><option value="story">Story · 1080 × 1920</option></select></label>
   <label id="ad-title-field">Product name<input id="ad-title" maxlength="60" placeholder="Daily cologne"></label>
   <label id="ad-headline-field" hidden>Promo headline (optional)<textarea id="ad-headline" maxlength="64" rows="2"></textarea></label>
   <label id="ad-brand-field">Brand or shop<input id="ad-brand" maxlength="45" placeholder="Your brand"></label>
   <label id="ad-price-field">Price<input id="ad-price" maxlength="20" placeholder="$29.00"></label>
   <label id="ad-schedule-field" hidden>Live date and time<input id="ad-schedule" maxlength="50" placeholder="Friday · 7 PM PT"></label>
   <label id="ad-offer-field" hidden>Offer details<input id="ad-offer" maxlength="50" placeholder="Ends Sunday"></label>
   <label id="ad-description-field"><span id="ad-description-label">Description</span><textarea id="ad-description" maxlength="120" rows="2" placeholder="A fresh everyday fragrance."></textarea></label>
   <label id="ad-cta-field">Call to action<input id="ad-cta" maxlength="30" placeholder="Shop now"></label>
   <fieldset id="ad-marketplace-details" hidden><legend>Marketplace details</legend>
    <label>Condition<select id="ad-condition"><option value="">Choose condition</option><option>New</option><option>Used · Like new</option><option>Used · Good</option><option>Used · Fair</option></select></label>
    <label>Pickup area (optional)<input id="ad-pickup" maxlength="48" placeholder="Neighborhood or city"></label>
   </fieldset>
   <fieldset id="ad-measurements" hidden><legend>Product measurements</legend>
    <label>Width<input id="ad-item-width" maxlength="20" placeholder="12 cm"></label>
    <label>Height<input id="ad-item-height" maxlength="20" placeholder="19 cm"></label>
    <label>Depth<input id="ad-item-depth" maxlength="20" placeholder="5 cm"></label>
   </fieldset>
   <p id="ad-amazon-guide" class="hint" hidden><a href="https://sellercentral.amazon.com/gp/help/external/G1881?language=en_US" target="_blank" rel="noopener noreferrer">Amazon product image requirements</a></p>
   <details id="ad-branding" class="crop-advanced" hidden>
    <summary>Branded background and badge</summary>
    <label>Background artwork<input id="ad-backdrop" type="file" accept="image/png,image/jpeg,image/webp"></label>
    <p id="ad-backdrop-status" class="hint" role="status">For a full-bleed backdrop, match the artwork to the post size.</p>
    <button id="ad-remove-backdrop" type="button" disabled>Remove background</button>
    <label>Shop availability badge<input id="ad-badge" type="file" accept="image/png,image/jpeg,image/webp"></label>
    <p id="ad-badge-status" class="hint" role="status">The badge uses its own space above the product photo.</p>
    <label id="ad-badge-panel-field" hidden>Badge background<select id="ad-badge-panel"><option value="#ffffff">White</option><option value="#141421">Dark</option></select></label>
    <button id="ad-remove-badge" type="button" disabled>Remove badge</button>
    <p class="hint"><a href="https://seller-us.tiktok.com/university/essay?knowledge_id=2985859637593869" target="_blank" rel="noopener noreferrer">TikTok Shop badge downloads and usage guidelines</a></p>
   </details>
   <fieldset id="ad-theme-field" class="collage-layout-picker"><legend>Color theme</legend><div id="ad-themes">
    ${Object.entries(themes).map(([key,theme])=>`<label><input type="radio" name="ad-theme" value="${key}" ${key==='midnight'?'checked':''}><span class="ad-swatches" aria-hidden="true">${theme.colors.map(color=>`<i style="background:${color}"></i>`).join('')}</span><strong>${theme.label}</strong></label>`).join('')}
   </div></fieldset>
   <details id="ad-customize" class="crop-advanced"><summary>Customize colors &amp; typography</summary>
    <div class="qr-colors"><label>Background <input id="ad-bg" type="color" value="#15131e"></label><label>Text <input id="ad-ink" type="color" value="#ffffff"></label><label>Accent <input id="ad-accent" type="color" value="#56e5e4"></label></div>
    <div id="ad-font"></div>
   </details>
  </section>
  <section class="workspace qr-live-preview" aria-label="Live ad preview">
   <h2>Live preview</h2><canvas aria-label="Product ad preview" aria-describedby="ad-drag-hint" tabindex="-1"></canvas>
   <p id="ad-drag-hint" class="hint" hidden>Drag a photo to reposition it. You can also use the arrow keys on the preview.</p>
   <p id="ad-status" role="status"></p><button id="ad-download" type="button" class="primary" disabled>Download PNG</button>
  </section>
 </div>`;
 const get=id=>panel.querySelector('#ad-'+id);
 for(const [group,entries] of [['shop',shopTemplates],['amazon',amazonTemplates],['marketplace',marketplaceTemplates]]){
  get(group+'-templates').append(...Object.entries(entries).map(([key,preset])=>new Option(preset.label,key)));
 }
 mountProductAdGallery(get('browse-samples'),get('template'),[
  ['TikTok Shop',shopTemplates],
  ['Amazon',amazonTemplates],
  ['Facebook Marketplace',marketplaceTemplates]
 ]);
 const canvas=panel.querySelector('canvas'), download=get('download');
 const photos=[];
 const photoFrames=[];
 const branding={};
 const loadingBranding=new Set();
 let selected=0, font='sans', busy=false, exporting=false, currentTemplate='classic', classicSettings, drag;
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
 function drawFramePhoto(ctx,photo,[x,y,w,h],left,top,ink,main=false) {
  const frame=[x+left,y+top,w,h];
  const placement=photo?productPhotoPlacement(photo,w,h,main):null;
  if(photo)photoFrames.push({photo,frame,placement});
  drawPhoto(ctx,photo,frame,placement,ink,main);
 }
 function render() {
  const template=value('template');
  const amazon=amazonTemplates[template];
  const marketplace=marketplaceTemplates[template];
  const [width,height]=amazon?[amazonImageSize,amazonImageSize]
   :marketplace?[marketplaceSize,marketplaceSize]:formatSizes[value('format')];
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  photoFrames.length=0;
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,width,height);
  canvas.classList.toggle('ad-draggable',photos.length>0);
  canvas.tabIndex=photos.length?0:-1;
  get('drag-hint').hidden=!photos.length;
  const bg=value('bg'),ink=value('ink'),accent=value('accent');
  if(marketplace){
   const copy=Object.fromEntries(['title','price','condition','pickup','description','cta'].map(key=>[key,value(key)]));
   drawMarketplaceImage(ctx,{template,photos,copy},drawFramePhoto,text,wrap);
   const missing=!photos.length?'Add an item photo to download.'
    :template!=='market-photo'&&!copy.title?'Enter an item name to download.':'';
   download.disabled=busy||exporting||Boolean(missing);
   get('status').textContent=busy?'Opening photos…':missing||width+' × '+height+' PNG · Ready to download';
   return;
  }
  if(amazon){
   const copy={title:value('title'),description:value('description'),itemWidth:value('item-width'),
    itemHeight:value('item-height'),itemDepth:value('item-depth')};
   drawAmazonImage(ctx,{template,photos,copy},drawFramePhoto,text,wrap);
   const missing=!photos.length?'Add a product photo to download.'
    :template==='amazon-features'&&!copy.description?'Add a product feature to download.'
    :template==='amazon-dimensions'&&![copy.itemWidth,copy.itemHeight,copy.itemDepth].some(Boolean)?'Enter a product measurement to download.':'';
   download.disabled=busy||exporting||Boolean(missing);
   get('status').textContent=busy?'Opening photos…':missing||width+' × '+height+' JPG · Ready to download';
   return;
  }
  if(template!=='classic'){
   const preset=shopTemplates[template];
   const copy=Object.fromEntries(['title','headline','brand','price','description','cta'].map(key=>[key,value(key)]));
   if(preset.field)copy[preset.field]=value(preset.field);
   drawShopTemplate(ctx,{width,height,template,colors:{bg,ink,accent},font:fonts[font].family,photos,copy,
    backdrop:branding.backdrop,badgeImage:branding.badge,badgeBackground:value('badge-panel')},drawFramePhoto,text,wrap,contrast);
   const missing=!photos.length?'Add a product photo to download.':!copy.title?'Enter a product name to download.'
    :preset.field==='schedule'&&!copy.schedule?'Enter the live date and time to download.'
    :template==='deal'&&!copy.price?'Enter the deal price to download.':'';
   download.disabled=busy||exporting||loadingBranding.size>0||Boolean(missing);
   get('status').textContent=busy?'Opening photos…':loadingBranding.size?'Opening brand artwork…'
    :missing||width+' × '+height+' PNG · Ready to download';
   return;
  }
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
  rows.forEach((tile,i)=>drawFramePhoto(ctx,photos[i],tile,60,photoTop,ink));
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
  download.disabled=exporting||!ready;
  get('status').textContent=busy?'Opening photos…':!badgeReady?(badge?.complete?'Shop badge could not load. Pick another badge or None.':'Loading shop badge…'):photos.length<rows.length
   ? `Add ${rows.length-photos.length} more ${rows.length-photos.length===1?'photo':'photos'} for this template.`
   : !value('title')?'Enter a product name to download.':`${width} × ${height} PNG · Ready to download`;
 }
 function canvasPoint(event) {
  const bounds=canvas.getBoundingClientRect();
  return [(event.clientX-bounds.left)*canvas.width/bounds.width,(event.clientY-bounds.top)*canvas.height/bounds.height];
 }
 canvas.addEventListener('pointerdown',event=>{
  if(event.button!==0||drag)return;
  const [x,y]=canvasPoint(event);
  const hit=photoFrames.find(({frame:[l,t,w,h]})=>x>=l&&x<=l+w&&y>=t&&y<=t+h);
  if(!hit)return;
  selected=photos.indexOf(hit.photo);
  syncPhotos();
  canvas.focus({preventScroll:true});
  canvas.setPointerCapture(event.pointerId);
  canvas.classList.add('ad-dragging');
  drag={...hit,pointer:event.pointerId,x,y};
 });
 canvas.addEventListener('pointermove',event=>{
  if(drag?.pointer!==event.pointerId)return;
  const [x,y]=canvasPoint(event);
  nudgeProductPhoto(drag.photo,drag.placement,x-drag.x,y-drag.y);
  Object.assign(drag,{x,y});
  render();
 });
 function endDrag(event) {
  if(drag?.pointer!==event.pointerId)return;
  drag=undefined;
  canvas.classList.remove('ad-dragging');
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,endDrag);
 const arrowDeltas={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
 canvas.addEventListener('keydown',event=>{
  const delta=arrowDeltas[event.key];
  const frame=photoFrames.find(({photo})=>photo===photos[selected])??photoFrames[0];
  if(!delta||!frame)return;
  event.preventDefault();
  const step=event.shiftKey?20:5;
  nudgeProductPhoto(frame.photo,frame.placement,delta[0]*step,delta[1]*step);
  render();
 });
 get('center-photo').addEventListener('click',()=>{
  if(!photos[selected])return;
  Object.assign(photos[selected],{panX:0,panY:0});
  render();
 });
 get('photos').addEventListener('change',async event=>{
  const files=[...event.target.files];
  event.target.value='';
  if(!files.length||busy)return;
  if(files.length>2-photos.length||files.some(file=>!validImage(file))){
   get('photo-status').textContent='Choose up to two PNG, JPG, or WebP photos total, each under 25 MB.';
   return;
  }
  busy=true;syncPhotos();render();
  const results=await Promise.allSettled(files.map(file=>loadPhoto(file)));
  const added=results.filter(result=>result.status==='fulfilled').map(result=>({image:result.value,fit:value('template')==='classic'?'fill':'fit',zoom:100}));
  if(added.length){
   selected=photos.length;
   photos.push(...added);

  }
  busy=false;
  get('photo-status').textContent=added.length===files.length?`${photos.length} of 2 photos added.`:'Some images could not be opened. Try another PNG, JPG, or WebP.';
  syncPhotos();render();
 });
 for(const key of ['backdrop','badge']){
  const input=get(key),remove=get('remove-'+key),status=get(key+'-status');
  const helper=status.textContent;
  function syncBranding(){
   const loading=loadingBranding.has(key);
   input.disabled=loading;
   remove.disabled=loading||!branding[key];
   get('badge-panel-field').hidden=!branding.badge;
   render();
  }
  input.addEventListener('change',async ()=>{
   const [file]=input.files;
   input.value='';
   if(!file||loadingBranding.has(key))return;
   if(!validImage(file)){
    status.textContent='Choose a PNG, JPG, or WebP under 25 MB.';
    return;
   }
   loadingBranding.add(key);
   status.textContent='Opening artwork…';
   syncBranding();
   try {
    branding[key]=await loadPhoto(file,key==='backdrop'?2560:1600);
    status.textContent=key==='badge'?'Badge added. The shop name is hidden in this layout while the badge is present.':'Background added.';
   } catch {
    status.textContent='This image could not be opened. Try another file.';
   } finally {
    loadingBranding.delete(key);
    syncBranding();
   }
  });
  remove.addEventListener('click',()=>{
   delete branding[key];
   status.textContent=helper;
   syncBranding();
  });
 }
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
  if(event.target===get('template')){
   const next=value('template');
   const preset=shopTemplates[next];
   const amazon=amazonTemplates[next];
   const marketplace=marketplaceTemplates[next];
   const keys=['format','bg','ink','accent'];
   if(!shopTemplates[currentTemplate]&&preset){
    classicSettings={values:keys.map(value),font,theme:panel.querySelector('[name=ad-theme]:checked')};
    get('format').value='story';
   }
   if(preset){
    ['bg','ink','accent'].forEach((key,index)=>{get(key).value=preset.colors[index];});
    font=preset.font;
    fontPicker.select(font);
    panel.querySelectorAll('[name=ad-theme]').forEach(choice=>{choice.checked=false;});
   }
   else if(shopTemplates[currentTemplate]&&classicSettings){
    keys.forEach((key,i)=>{get(key).value=classicSettings.values[i];});
    font=classicSettings.font;
    fontPicker.select(font);
    panel.querySelectorAll('[name=ad-theme]').forEach(choice=>{choice.checked=choice===classicSettings.theme;});
   }
   currentTemplate=next;
   const main=next==='amazon-main';
   const photoOnly=next==='market-photo';
   get('shop-badge').hidden=Boolean(preset||amazon||marketplace);
   get('branding').hidden=!preset;
   for(const id of ['format-field','brand-field','theme-field','customize'])get(id).hidden=Boolean(amazon||marketplace);
   for(const id of ['price-field','cta-field'])get(id).hidden=Boolean(amazon||photoOnly);
   get('fit-field').hidden=main;
   get('title-field').hidden=main||photoOnly;
   get('description-field').hidden=main||photoOnly||next==='amazon-dimensions';
   get('measurements').hidden=next!=='amazon-dimensions';
   get('marketplace-details').hidden=!marketplace||photoOnly;
   get('amazon-guide').hidden=!amazon;
   get('description-label').textContent=next==='amazon-features'?'Features':'Description';
   download.textContent=amazon?'Download JPG':'Download PNG';
   get('headline-field').hidden=!preset;
   get('headline').placeholder=preset?.headline??'';
   get('schedule-field').hidden=preset?.field!=='schedule';
   get('offer-field').hidden=preset?.field!=='offer';
   get('description').placeholder=['features','amazon-features'].includes(next)?'Add up to three features, one per line.':'A fresh everyday fragrance.';
   get('template-info').textContent=(preset||amazon||marketplace)?.description??'A flexible layout for a product post or story.';
   get('cta').placeholder=marketplace?'Optional, e.g. Message for pickup':preset?.cta??'Shop now';
  }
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
  const template=value('template');
  const amazon=Boolean(amazonTemplates[template]);
  const filename=amazon?'WZXU-'+template+'.jpg':template==='classic'?'WZXU-product-ad.png':'WZXU-'+template+'-product-ad.png';
  exporting=true;
  download.disabled=true;
  canvas.toBlob(blob=>{
   exporting=false;
   render();
   if(blob)saveFile(blob,filename);
   else get('status').textContent='Could not create the image. Try downloading again.';
  },amazon?'image/jpeg':'image/png',.95);
 });
 syncPhotos();render();
}

async function loadPhoto(file,maxSide=1600) {
 const url=URL.createObjectURL(file);
 try {
  const image=new Image();image.src=url;await image.decode();
  const scale=Math.min(1,maxSide/Math.max(image.naturalWidth,image.naturalHeight));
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
function drawPhoto(ctx,photo,[x,y,w,h],placement,ink,main) {
 if(main){
  ctx.drawImage(photo.image,x+placement.x,y+placement.y,placement.width,placement.height);
  return;
 }
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,16);ctx.clip();
 ctx.fillStyle=ink;ctx.globalAlpha=.1;ctx.fillRect(x,y,w,h);ctx.globalAlpha=1;
 if(photo){
  ctx.drawImage(photo.image,x+placement.x,y+placement.y,placement.width,placement.height);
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
