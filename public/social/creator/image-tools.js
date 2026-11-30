import {fonts,mountFontPicker} from './font-picker.js';
const resizeTransferKey = 'wzxu.creator-studio.resize-artwork';
const definitions = {
 resize:['Resize, Crop & Cleanup','Trim, rotate, resize, and compress an image in one place.'],
 thumbnail:['Thumbnail Maker','Make a wide thumbnail with a photo and a headline.'],
 collage:['Photo Collage','Arrange two to four photos in one shareable image.'],
 convert:['Format Converter','Convert your image to PNG, JPG, or WebP.'],
 watermark:['Watermark Maker','Add a translucent name, handle, or copyright line to your image.'],
};
const fileTypes = {png:'image/png',jpg:'image/jpeg',webp:'image/webp'};
const uploadLimit = 25 * 1024 * 1024;
const slider = (id,label,min,max,value) => `<label>${label}<input id="${id}" type="range" min="${min}" max="${max}" value="${value}"></label>`;
const cropControls = slider('zoom','Zoom',100,250,100)+slider('x','Horizontal position',-100,100,0)+slider('y','Vertical position',-100,100,0);

export function mountImageTool(panel,mode) {
 const [title,description] = definitions[mode];
 const isResize = mode==='resize';
 const canFrame = isResize||mode==='thumbnail';
 const formatPicker = mode==='convert'||isResize;
 const sharedQuality = slider('quality','Compression quality',25,100,85);
 const settings = {
  resize:`<fieldset class="crop-presets"><legend>Crop size</legend><div id="crop-options">
   ${[
    ['original','Freeform','Any size','free'],
    ['1080,1080','Square','1080 × 1080','square'],
    ['1080,1920','Story','1080 × 1920','tall'],
    ['1280,720','Wide','1280 × 720','wide'],
   ].map(([value,label,size,shape])=>`<label><input type="radio" name="crop-preset" value="${value}" ${shape==='free'?'checked':''}><span class="crop-sample ${shape}" aria-hidden="true"></span><strong>${label}</strong><small>${size}</small></label>`).join('')}
  </div></fieldset>
  <div id="resize-framing" hidden>${slider('zoom','Zoom',100,250,100)}<p class="hint">Drag the preview to reposition your image.</p></div>
  <div id="crop-source" hidden><p class="hint">Drag a box over the area to keep.</p><canvas aria-label="Source image for freeform cropping"></canvas></div>
  <button type="button" class="secondary" id="rotate">Rotate 90°</button>
  <button type="button" class="text-button" id="crop-reset" disabled>Reset crop</button>
  <details class="crop-advanced"><summary>Advanced crop</summary>
   <div id="crop-fields" class="crop-fields">${[['x','Left'],['y','Top'],['w','Width'],['h','Height']].map(([id,label])=>`<label>${label} (px)<input id="crop-${id}" type="number" min="${id==='w'||id==='h'?1:0}" step="1" disabled></label>`).join('')}</div>
   <div id="advanced-position" hidden>${slider('x','Horizontal position',-100,100,0)+slider('y','Vertical position',-100,100,0)}</div>
  </details>`,
  thumbnail:`<fieldset class="thumbnail-presets"><legend>Template</legend><div id="thumbnail-options">
   ${[['classic','Classic'],['split','Split'],['spotlight','Spotlight']].map(([value,label])=>`<label><input type="radio" name="thumbnail-template" value="${value}" ${value==='classic'?'checked':''}><span class="thumbnail-sample ${value}" aria-hidden="true"><i></i></span><strong>${label}</strong></label>`).join('')}
  </div></fieldset>
  <label>Headline<input id="headline" maxlength="65" placeholder="Your video title"></label>
  <div id="headline-font"></div>
  <label>Headline color <input id="headline-color" type="color" value="#ffffff"></label>
  <label>Photo fit<select id="thumbnail-fit"><option value="fill">Fill frame</option><option value="fit">Fit whole photo</option></select></label>
  ${slider('zoom','Zoom',100,250,100)}
  <p class="hint">Drag the preview to reposition your photo.</p>
  <button type="button" class="text-button" id="thumbnail-center">Center photo</button>
  <details class="crop-advanced"><summary>Precise positioning</summary>${slider('x','Horizontal position',-100,100,0)+slider('y','Vertical position',-100,100,0)}</details>`,
  collage:`<div id="collage-layout"><fieldset class="collage-layout-picker"><legend>Arrangement</legend><div id="arrangement">
   ${[['grid','Grid',4],['strip','Side by side',3],['stack','Stacked',3],['feature','Feature left',3],['hero','Feature top',3]].map(([value,label,tiles])=>`<label><input type="radio" name="collage-layout" value="${value}" ${value==='grid'?'checked':''}><span class="layout-sample ${value}" aria-hidden="true">${'<i></i>'.repeat(tiles)}</span><strong>${label}</strong></label>`).join('')}
   </div></fieldset>
   ${slider('gap','Space between photos',0,40,12)}
   <label>Background <input id="collage-color" type="color" value="#ffffff"></label></div>
   <fieldset id="collage-framing" class="crop-presets" hidden><legend>Photo framing</legend>
    <label>Photo to adjust<select id="collage-photo"></select></label><p class="hint">Double-click on desktop or tap on a phone to select a photo, then drag to reposition.</p>
    <label>Photo fit<select id="collage-fit"><option value="fill">Fill frame</option><option value="fit">Fit whole photo</option></select></label>
    ${slider('collage-zoom','Zoom',100,250,100)}
    <details class="crop-advanced"><summary>Fine position</summary>${slider('collage-x','Horizontal position',-100,100,0)}
    ${slider('collage-y','Vertical position',-100,100,0)}</details>
    <button type="button" class="text-button" id="collage-center">Center photo</button>
   </fieldset>`,
  convert:'',
  watermark:`<label>Watermark to edit<select id="watermark-layer"></select></label>
   <div class="watermark-actions"><button type="button" class="secondary" id="watermark-add">Add watermark</button><button type="button" class="text-button" id="watermark-remove">Remove selected</button></div>
   <label>Watermark type<select id="watermark-type"><option value="text">Text</option><option value="logo">Logo image</option></select></label>
   <label id="watermark-logo-row" hidden>Upload logo<input id="watermark-logo" type="file" accept="image/png,image/jpeg,image/webp"></label>
   <div id="watermark-text-settings"><label>Watermark text<input id="watermark-text" maxlength="100" placeholder="@yourhandle"></label>
   <div id="watermark-font"></div>
   <label>Text color <input id="watermark-color" type="color" value="#ffffff"></label></div>
   <label>Placement<select id="watermark-position"><option value="bottom-right">Bottom right</option><option value="bottom-left">Bottom left</option><option value="top-right">Top right</option><option value="top-left">Top left</option><option value="center">Center</option><option value="custom">Custom position</option></select></label>
   ${slider('watermark-size','Size',2,35,6)}
   ${slider('watermark-opacity','Opacity',5,100,45)}
   <p class="hint">Drag a watermark on the preview to position it.</p>
   <div class="watermark-actions"><button type="button" class="secondary" id="watermark-save">Save preset</button><button type="button" class="text-button" id="watermark-load">Load preset</button></div>
   <p id="watermark-note" class="hint" role="status"></p>`,
 }[mode];
 panel.innerHTML = `<div class="intro"><h1>${title}</h1><p>${description}</p></div>
 <div class="qr-workspace image-workspace">
  <section class="controls" aria-label="Image settings">
   <label>${mode==='collage'?'Add photos (up to 4 total)':'Choose an image'}<input type="file" id="image-files" accept="image/*" ${mode==='collage'?'multiple':''}></label>
   ${settings}
   ${formatPicker?`<label>Format<select id="format"><option value="png">PNG</option><option value="jpg">JPG</option><option value="webp">WebP</option></select></label><div id="quality-wrap">${sharedQuality}</div>`:''}
   ${mode==='convert'?`<dl class="format-guide">
    <div><dt>PNG</dt><dd>Keeps sharp detail and transparent backgrounds. Good for logos, graphics, and screenshots.</dd></div>
    <div><dt>JPG (JPEG)</dt><dd>Good for photos and widely supported. Smaller files can lose some detail. Transparent areas become white here.</dd></div>
    <div><dt>WebP</dt><dd>A web image format that often makes files smaller. It supports transparency and works well for websites.</dd></div>
   </dl>`:''}
  </section>
  <section class="workspace qr-live-preview" aria-labelledby="image-preview-title">
   <h2 id="image-preview-title">Live preview</h2>
   <canvas hidden aria-label="Edited image preview"></canvas>
   <p id="image-status" role="status">Choose an image to get started.</p>
   <button type="button" class="primary" id="image-download" disabled>Download image</button>
   ${mode==='thumbnail'?'<button type="button" class="secondary" id="send-to-resize" disabled>Open in Resize &amp; Crop</button>':''}
  </section>
 </div>`;
 const get=id=>panel.querySelector('#'+id);
 const canvas=panel.querySelector('.qr-live-preview canvas');
 const status=get('image-status');
 const download=get('image-download');
 const sendToResize=get('send-to-resize');
 let images=[], rotation=0, generation=0, upload=0, result=null, drag=null, loading=false;
 const number=id=>Number(get(id).value);
 const arrangement=()=>get('arrangement').querySelector(':checked').value;
 const defaultFrame=()=>({fit:'fill',zoom:100,x:0,y:0});
 let collageFrames=[];
 const selectedFrame=()=>collageFrames[number('collage-photo')];
 function syncCollageFrame() {
  const frame=selectedFrame();
  for (const key of ['fit','zoom','x','y']) get('collage-'+key).value=frame[key];
 }
 let showCollageStep=()=>{};
 if (mode==='collage') {
  const workspace=panel.querySelector('.image-workspace');
  const controls=workspace.querySelector('.controls');
  workspace.classList.add('guided-collage');
  controls.classList.add('collage-step-content');
  const steps=document.createElement('div');
  steps.className='collage-steps';
  steps.setAttribute('role','group');
  steps.setAttribute('aria-label','Collage steps');
  const icons=[
   '<path d="M12 16V4m-4 4 4-4 4 4M5 15v5h14v-5"/>',
   '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14"/>',
   '<path d="M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4"/>',
  ];
  const picker=get('image-files');
  const uploadLabel=picker.closest('label');
  const countNote=document.createElement('p');
  countNote.className='hint';
  countNote.id='collage-count';
  countNote.setAttribute('aria-live','polite');
  picker.setAttribute('aria-describedby',countNote.id);
  uploadLabel.after(countNote);
  const panes=[get('collage-layout'),get('collage-framing')];
  const buttons=['Add photos','Choose layout','Adjust photo'].map((name,index)=>{
   const button=document.createElement('button');
   button.type='button';
   button.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[index]}</svg><span>${name}</span>`;
   button.addEventListener('click',()=>showCollageStep(index));
   steps.append(button);
   return button;
  });
  workspace.prepend(steps);
  workspace.append(download);
  showCollageStep=index=>{
   panes.forEach((pane,i)=>{pane.hidden=i+1!==index;});
   picker.disabled=images.length>=4;
   countNote.textContent=images.length<2
    ? `${images.length} of 4 photos added. Add at least 2 to download.`
    : `${images.length} of 4 photos added.`;
   buttons.forEach((button,i)=>{
    button.disabled=i>0&&!images.length;
    button.setAttribute('aria-pressed',String(i===index));
   });
  };
  showCollageStep(0);
  canvas.classList.add('collage-drag');
  let photoDrag=null;
  const tiles=()=>collageTiles(images.length,canvas.width,canvas.height,arrangement(),number('gap'));
  function photoAt(event) {
   const rect=canvas.getBoundingClientRect();
   const x=(event.clientX-rect.left)*canvas.width/rect.width;
   const y=(event.clientY-rect.top)*canvas.height/rect.height;
   return tiles().findIndex(tile=>x>=tile.left&&x<tile.left+tile.width&&y>=tile.top&&y<tile.top+tile.height);
  }
  canvas.addEventListener('dblclick',event=>{
   const index=photoAt(event);
   if(index<0)return;
   get('collage-photo').value=String(index);
   syncCollageFrame();
   showCollageStep(2);
  });
  canvas.addEventListener('pointerdown',event=>{
   if(event.button!==0||!images.length)return;
   const index=photoAt(event);
   if(index<0)return;
   if(event.pointerType==='touch') {
    get('collage-photo').value=String(index);
    syncCollageFrame();
    showCollageStep(2);
   }
   if(get('collage-framing').hidden||index!==number('collage-photo'))return;
   photoDrag={id:event.pointerId,index,x:event.clientX,y:event.clientY};
   canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
   if(photoDrag?.id!==event.pointerId)return;
   const {index}=photoDrag;
   const frame=collageFrames[index], image=images[index], tile=tiles()[index];
   const rect=canvas.getBoundingClientRect();
   const fit=frame.fit==='fit'?Math.min:Math.max;
   const scale=fit(tile.width/image.width,tile.height/image.height)*frame.zoom/100;
   const axes=[
    ['x',(event.clientX-photoDrag.x)*canvas.width/rect.width,Math.abs(image.width*scale-tile.width)/2],
    ['y',(event.clientY-photoDrag.y)*canvas.height/rect.height,Math.abs(image.height*scale-tile.height)/2],
   ];
   for(const [axis,delta,range] of axes) {
    if(range>0)frame[axis]=Math.max(-100,Math.min(100,frame[axis]+delta/range*100));
   }
   photoDrag.x=event.clientX;photoDrag.y=event.clientY;
   syncCollageFrame();render();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']) {
   canvas.addEventListener(event,()=>{photoDrag=null;});
  }
  get('collage-photo').addEventListener('input',syncCollageFrame);
  for (const key of ['fit','zoom','x','y']) get('collage-'+key).addEventListener('input',()=>{
   const frame=selectedFrame();
   if (frame) frame[key]=key==='fit'?get('collage-fit').value:number('collage-'+key);
  });
  get('collage-center').addEventListener('click',()=>{
   Object.assign(selectedFrame(),{zoom:100,x:0,y:0});
   syncCollageFrame();
   render();
  });
 }
 const transformed=document.createElement('canvas');
 const selectedPreset=()=>get('crop-options').querySelector(':checked').value;
 const thumbnailTemplate=()=>get('thumbnail-options').querySelector(':checked').value;
 const framingActive=()=>mode==='thumbnail'||(isResize&&selectedPreset()!=='original');
 let frameSource=null, transformKey='';
 function trimmedAndRotated(image) {
  const {x,y,w,h}=cropRegion(image);
  const key=[x,y,w,h,rotation].join(',');
  if (key===transformKey) return transformed;
  transformKey=key;
  transformed.width=rotation%2?h:w;
  transformed.height=rotation%2?w:h;
  const ctx=transformed.getContext('2d');
  ctx.translate(transformed.width/2,transformed.height/2);
  ctx.rotate(rotation*Math.PI/2);
  ctx.drawImage(image,x,y,w,h,-w/2,-h/2,w,h);
  return transformed;
 }
 let thumbnailFont='sans';
 if(mode==='thumbnail') mountFontPicker(get('headline-font'),'Headline font',key=>{
  thumbnailFont=key;
  render();
 });
 const watermarkFields=['type','text','color','position','size','opacity'];
 const newWatermark=position=>({type:'text',text:'',font:'sans',color:'#ffffff',position,size:'6',opacity:'45'});
 const watermarks=[newWatermark('bottom-right')];
 let activeWatermark=0;
 if(mode==='watermark') {
  const layerPicker=get('watermark-layer');
  const picker=mountFontPicker(get('watermark-font'),'Font',key=>{
   watermarks[activeWatermark].font=key;
   render();
  });
  function syncWatermarkList() {
   layerPicker.replaceChildren(...watermarks.map((mark,index)=>new Option(
    `${index+1}. ${mark.text.trim().slice(0,30)||'Untitled watermark'}`,index
   )));
   layerPicker.value=String(activeWatermark);
   get('watermark-remove').disabled=watermarks.length===1;
   get('watermark-add').disabled=watermarks.length===5;
  }
  function loadWatermark() {
   for(const field of watermarkFields) get('watermark-'+field).value=watermarks[activeWatermark][field];
   syncWatermarkList();
   syncWatermarkType();
   picker.select(watermarks[activeWatermark].font);
  }
  function syncWatermarkType() {
   const logo=watermarks[activeWatermark].type==='logo';
   get('watermark-logo-row').hidden=!logo;
   get('watermark-text-settings').hidden=logo;
  }
  const presetKey='wzxu.creator-studio.watermark-preset';
  const note=get('watermark-note');
  let logoRevision=0;
  get('watermark-logo').addEventListener('change',async event=>{
   const file=event.target.files[0];
   event.target.value='';
   if(!file)return;
   const mark=watermarks[activeWatermark], version=++logoRevision;
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>uploadLimit) {
    note.textContent='Choose a PNG, JPG, or WebP under 25 MB.';
    return;
   }
   try {
    const bitmap=await readImage(file);
    if(version!==logoRevision||!watermarks.includes(mark)){bitmap.close();return;}
    const compact=document.createElement('canvas');
    const scale=Math.min(1,512/Math.max(bitmap.width,bitmap.height));
    compact.width=Math.max(1,Math.round(bitmap.width*scale));
    compact.height=Math.max(1,Math.round(bitmap.height*scale));
    compact.getContext('2d').drawImage(bitmap,0,0,compact.width,compact.height);
    bitmap.close();
    mark.logo=compact;
    note.textContent='Logo ready.';
    render();
   } catch {if(version===logoRevision)note.textContent='Could not open this logo.';}
  });
  get('watermark-save').addEventListener('click',()=>{
   const mark=watermarks[activeWatermark];
   if(mark.type==='logo'?!mark.logo:!mark.text.trim()){
    note.textContent='Add watermark text or a logo before saving.';
    return;
   }
   try {
    const {logo,bounds,...settings}=mark;
    localStorage.setItem(presetKey,JSON.stringify({...settings,logo:logo?.toDataURL('image/png')}));
    note.textContent='Preset saved on this device.';
   } catch {note.textContent='Could not save the preset in this browser.';}
  });
  get('watermark-load').addEventListener('click',async()=>{
   const index=activeWatermark, mark=watermarks[index], version=++logoRevision;
   try {
    const data=localStorage.getItem(presetKey);
    if(!data){note.textContent='Save a watermark preset first.';return;}
    const {logo,...settings}=JSON.parse(data);
    const image=logo?new Image():null;
    if(image){image.src=logo;await image.decode();}
    if(version!==logoRevision||watermarks[index]!==mark)return;
    watermarks[index]={...newWatermark('bottom-right'),...settings,logo:image};
    if(activeWatermark===index)loadWatermark();
    note.textContent='Preset loaded into the selected watermark.';
    render();
   } catch {note.textContent='Could not load the saved preset.';}
  });
  canvas.classList.add('frame-drag');
  let watermarkDrag=null;
  function point(event) {
   const rect=canvas.getBoundingClientRect();
   return [(event.clientX-rect.left)*canvas.width/rect.width,(event.clientY-rect.top)*canvas.height/rect.height];
  }
  canvas.addEventListener('pointerdown',event=>{
   if(event.button!==0)return;
   const [x,y]=point(event);
   const index=watermarks.findLastIndex(mark=>{
    const b=mark.bounds;
    return b&&x>=b.x-b.w/2-8&&x<=b.x+b.w/2+8&&y>=b.y-b.h/2-8&&y<=b.y+b.h/2+8;
   });
   if(index<0)return;
   activeWatermark=index;loadWatermark();
   const bounds=watermarks[index].bounds;
   watermarkDrag={id:event.pointerId,index,dx:x-bounds.x,dy:y-bounds.y};
   canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
   if(watermarkDrag?.id!==event.pointerId)return;
   const [x,y]=point(event);
   const {index,dx,dy}=watermarkDrag;
   Object.assign(watermarks[index],{position:'custom',x:(x-dx)/canvas.width,y:(y-dy)/canvas.height});
   get('watermark-position').value='custom';
   render();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{watermarkDrag=null;});
  for(const field of watermarkFields) get('watermark-'+field).addEventListener('input',event=>{
   watermarks[activeWatermark][field]=event.target.value;
   if(field==='text') syncWatermarkList();
   if(field==='type') syncWatermarkType();
  });
  layerPicker.addEventListener('input',()=>{
   activeWatermark=Number(layerPicker.value);
   loadWatermark();
  });
  get('watermark-add').addEventListener('click',()=>{
   const positions=['center','top-left','top-right','bottom-left','bottom-right'];
   const placement=positions.find(position=>!watermarks.some(mark=>mark.position===position))||'center';
   watermarks.push(newWatermark(placement));
   activeWatermark=watermarks.length-1;
   loadWatermark();
   get('watermark-text').focus();
  });
  get('watermark-remove').addEventListener('click',()=>{
   watermarks.splice(activeWatermark,1);
   activeWatermark=Math.min(activeWatermark,watermarks.length-1);
   loadWatermark();
   render();
  });
  loadWatermark();
 }
 function render(message = '') {
  const current=++generation;
  drawCrop();
  const framed=framingActive();
  if (isResize) {
   get('resize-framing').hidden=!framed;
   get('advanced-position').hidden=!framed;
  }
  canvas.classList.toggle('frame-drag',framed||mode==='watermark');
  result=null;
  download.disabled=true;
  if (sendToResize) sendToResize.disabled=true;
  const format=get('format')?.value||'png';
  if (formatPicker) get('quality-wrap').hidden=format==='png';
  if (!images.length || loading) {if(message) status.textContent=message; return;}
  const source=isResize?trimmedAndRotated(images[0]):images[0];
  frameSource=source;
  const [w,h] = isResize && framed ? selectedPreset().split(',').map(Number)
   : mode==='thumbnail' ? [1280,720]
   : mode==='collage' ? [1200,({strip:600,stack:1500}[arrangement()]||1200)]
   : [source.width,source.height];
  canvas.width=w;
  canvas.height=h;
  const ctx=canvas.getContext('2d');
  if (format==='jpg') {ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);}
  if (mode==='thumbnail') {
   renderThumbnail(ctx,source,w,h,thumbnailTemplate(),get('thumbnail-fit').value,number('zoom')/100,
    number('x')/100,number('y')/100,get('headline').value.trim(),get('headline-color').value,fonts[thumbnailFont].family);
  } else if (framed) {
   cover(ctx,source,0,0,w,h,number('zoom')/100,number('x')/100,number('y')/100);
  } else if (mode==='collage') {
   collage(ctx,images,w,h,arrangement(),number('gap'),get('collage-color').value,collageFrames);
  } else ctx.drawImage(source,0,0,w,h);
  if (mode==='watermark') {
   for(const mark of watermarks) mark.bounds=null;
   const visibleMarks=watermarks.filter(mark=>mark.type==='logo'?mark.logo:mark.text.trim());
   for(const mark of visibleMarks) drawWatermark(ctx,w,h,mark);
   if (!visibleMarks.length) {
    canvas.hidden=false;
    status.textContent='Add watermark text or a logo to download your image.';
    return;
   }
  }
  canvas.hidden=false;
  if (mode==='collage'  && images.length===1) {
   status.textContent=message||'Add one more photo to download your collage.';
   return;
  }
  status.textContent=message||'Preparing download…';
  const finishExport=blob=>{
   if (current!==generation) return;
   if (!blob || blob.type!==fileTypes[format]) {
    status.textContent='This browser could not export that format. Try PNG or JPG.';
    return;
   }
   result={blob,format};
   download.disabled=false;
   if (sendToResize) sendToResize.disabled=false;
   status.textContent=message||`${w} × ${h} px · ${(blob.size/1024).toFixed(1)} KB`;
  };
  if (mode==='thumbnail'||mode==='collage') {
   // Encode the fixed-size frame before another edit can repaint it.
   const data=canvas.toDataURL('image/png');
   fetch(data).then(response=>response.blob()).then(finishExport,()=>finishExport(null));
  } else canvas.toBlob(finishExport,fileTypes[format],formatPicker?number('quality')/100:undefined);
 }
 function cropRegion(image) {
  const bound=(value,min,max)=>Math.max(min,Math.min(max,Math.round(value)));
  const x=bound(number('crop-x'),0,image.width-1), y=bound(number('crop-y'),0,image.height-1);
  return {x,y,w:bound(number('crop-w')||image.width,1,image.width-x),h:bound(number('crop-h')||image.height,1,image.height-y)};
 }
 function setCrop({x,y,w,h}) {
  for (const [id,value] of Object.entries({x,y,w,h})) get('crop-'+id).value=value;
 }
 function resetCrop() {
  const image=images[0];
  if (image) setCrop({x:0,y:0,w:image.width,h:image.height});
 }
 let drawCrop=()=>{};
 if (isResize) {
  const source=get('crop-source').querySelector('canvas');
  let selection=null;
  drawCrop=()=>{
   const image=images[0];
   const freeform=selectedPreset()==='original';
   get('crop-source').hidden=!freeform||!image;
   if (!freeform||!image) return;
   const scale=Math.min(1,660/Math.max(image.width,image.height));
   source.width=Math.max(1,Math.round(image.width*scale));
   source.height=Math.max(1,Math.round(image.height*scale));
   const ctx=source.getContext('2d');
   ctx.drawImage(image,0,0,source.width,source.height);
   const crop=selection?.box||cropRegion(image);
   const sx=source.width/image.width, sy=source.height/image.height;
   const x=crop.x*sx,y=crop.y*sy,w=crop.w*sx,h=crop.h*sy;
   ctx.fillStyle='#0008';
   ctx.fillRect(0,0,source.width,y);ctx.fillRect(0,y+h,source.width,source.height-y-h);
   ctx.fillRect(0,y,x,h);ctx.fillRect(x+w,y,source.width-x-w,h);
   ctx.strokeStyle='#56e5e4';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
  };
  function point(event) {
   const rect=source.getBoundingClientRect(), image=images[0];
   const clamp=value=>Math.max(0,Math.min(1,value));
   return {x:Math.round(clamp((event.clientX-rect.left)/rect.width)*image.width),y:Math.round(clamp((event.clientY-rect.top)/rect.height)*image.height)};
  }
  source.addEventListener('pointerdown',event=>{
   if(event.button!==0||!images.length) return;
   selection={id:event.pointerId,start:point(event)};
   source.setPointerCapture(event.pointerId);
  });
  function updateBox(event) {
   const end=point(event), start=selection.start;
   selection.box={x:Math.min(start.x,end.x),y:Math.min(start.y,end.y),w:Math.abs(start.x-end.x),h:Math.abs(start.y-end.y)};
  }
  source.addEventListener('pointermove',event=>{
   if(selection?.id!==event.pointerId)return;
   updateBox(event);drawCrop();
  });
  source.addEventListener('pointerup',event=>{
   if(selection?.id!==event.pointerId)return;
   updateBox(event);
   const box=selection.box;
   selection=null;
   if(box.w>0&&box.h>0)setCrop(box);
   render();
  });
  for(const type of ['pointercancel','lostpointercapture'])source.addEventListener(type,()=>{
   if(selection){selection=null;drawCrop();}
  });
  get('crop-reset').addEventListener('click',()=>{resetCrop();render();});
  for(const field of get('crop-fields').querySelectorAll('input'))field.addEventListener('change',()=>{
   if(images.length){setCrop(cropRegion(images[0]));render();}
  });
 }
 async function loadImages(files,message='') {
  if (!files.length) return;
  const current=++upload;

  const validCount=mode==='collage'?files.length<=4-images.length:files.length===1;
  if (!validCount||files.some(file=>file.size>uploadLimit||!file.type.startsWith('image/'))) {
   loading=false;
   render(mode==='collage'?'Add up to four photos total, each under 25 MB.':'Choose an image under 25 MB.');
   return;
  }
  loading=true;
  ++generation;
  download.disabled=true;
  if (sendToResize) sendToResize.disabled=true;
  status.textContent='Opening image…';
  const loaded=await Promise.allSettled(files.map(readImage));
  const next=loaded.filter(item=>item.status==='fulfilled').map(item=>item.value);
  if (current!==upload||next.length!==files.length) {
   next.forEach(image=>image.close());
   if (current===upload) {
    loading=false;
    render('Could not open one of the images. Try PNG, JPG, or WebP.');
   }
   return;
  }
  if (mode==='collage') {
   const selectedIndex=number('collage-photo');
   images.push(...next);
   collageFrames.push(...next.map(defaultFrame));
   get('collage-photo').replaceChildren(...images.map((_,index)=>new Option('Photo '+(index+1),index)));
   get('collage-photo').value=String(selectedIndex);
   syncCollageFrame();
   showCollageStep(images.length>=2?1:0);
  } else {
   images.forEach(image=>image.close());
   images=next;
  }
  rotation=0;
  transformKey='';
  loading=false;
  if (canFrame) {get('zoom').value=100;get('x').value=get('y').value=0;}
  if (isResize) {
   resetCrop();
   get('crop-reset').disabled=false;
   for(const field of get('crop-fields').querySelectorAll('input')) field.disabled=false;
  }
  render(message);
 }
 get('image-files').addEventListener('change',event=>{
  const files=Array.from(event.target.files);
  event.target.value='';
  void loadImages(files);
 });
 panel.querySelector('.controls').addEventListener('input',event=>{if(event.target!==get('image-files')&&event.target!==get('collage-photo')&&event.target!==get('watermark-layer'))render();});
 get('thumbnail-center')?.addEventListener('click',()=>{
  get('zoom').value=100;get('x').value=get('y').value=0;
  render();
 });
 get('rotate')?.addEventListener('click',()=>{rotation=(rotation+1)%4;render();});
 sendToResize?.addEventListener('click',()=>{
  if (!result) return;
  try {
   sessionStorage.setItem(resizeTransferKey,canvas.toDataURL('image/png'));
  } catch {
   status.textContent='Could not move this image. Download it and open it in Resize & Crop.';
   return;
  }
  location.assign('./?tool=resize&from=thumbnail');
 });
 download.addEventListener('click',()=>{
  if (!result) return;
  const url=URL.createObjectURL(result.blob), link=document.createElement('a');
  link.href=url;
  link.download='WZXU-'+mode+'.'+result.format;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 });
 if (canFrame) {
  canvas.addEventListener('pointerdown',event=>{
   if (event.button!==0||!framingActive()) return;
   drag={id:event.pointerId,x:event.clientX,y:event.clientY};
   canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
   if (!drag||drag.id!==event.pointerId) return;
   const bounds=canvas.getBoundingClientRect(), photo=frameSource;
   if (!photo) return;
   const [frameWidth,frameHeight]=mode==='thumbnail'?thumbnailFrame(canvas.width,canvas.height,thumbnailTemplate()):[canvas.width,canvas.height];
   const fit=mode==='thumbnail'&&get('thumbnail-fit').value==='fit'?Math.min:Math.max;
   const scale=fit(frameWidth/photo.width,frameHeight/photo.height)*number('zoom')/100;
   for (const [axis,delta,range] of [
    ['x',(event.clientX-drag.x)*canvas.width/bounds.width,Math.abs(photo.width*scale-frameWidth)/2],
    ['y',(event.clientY-drag.y)*canvas.height/bounds.height,Math.abs(photo.height*scale-frameHeight)/2],
   ]) {
    if (range>0) get(axis).value=Math.max(-100,Math.min(100,number(axis)+delta/range*100));
   }
   drag.x=event.clientX;drag.y=event.clientY;
   render();
  });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(name,()=>{drag=null;});
 }
 render();
 if (isResize && new URLSearchParams(location.search).get('from')==='thumbnail') {
  void importThumbnail();
 }
 async function importThumbnail() {
  const current=upload;
  try {
   const data=sessionStorage.getItem(resizeTransferKey);
   if (!data?.startsWith('data:image/png;base64,')) return;
   sessionStorage.removeItem(resizeTransferKey);
   const blob=await (await fetch(data)).blob();
   if (current===upload) await loadImages([blob],'Thumbnail loaded. Choose a crop size to get started.');
  } catch {
   if (current===upload) status.textContent='Could not load the thumbnail. Choose an image to get started.';
  }
 }
}

async function readImage(file) {
 const url=URL.createObjectURL(file);
 try {
  const image=new Image();
  image.src=url;
  await image.decode();
  const scale=Math.min(1,4096/Math.max(image.naturalWidth,image.naturalHeight));
  return await createImageBitmap(image,{resizeWidth:Math.max(1,Math.round(image.naturalWidth*scale)),resizeHeight:Math.max(1,Math.round(image.naturalHeight*scale)),resizeQuality:'high'});
 } finally {URL.revokeObjectURL(url);}
}
function cover(ctx,image,x,y,w,h,zoom=1,panX=0,panY=0) {
 const scale=Math.max(w/image.width,h/image.height)*zoom;
 const sw=Math.min(image.width,w/scale), sh=Math.min(image.height,h/scale);
 ctx.drawImage(image,(image.width-sw)*(1-panX)/2,(image.height-sh)*(1-panY)/2,sw,sh,x,y,w,h);
}
function thumbnailFrame(w,h,template) {
 return [template==='split'?Math.round(w*.57):w,h];
}

function renderThumbnail(ctx,image,w,h,template,fit,zoom,panX,panY,text,color,font) {
 const [fw,fh]=thumbnailFrame(w,h,template);
 ctx.fillStyle=template==='split'?'#172237':'#101114';
 ctx.fillRect(0,0,w,h);
 if(fit==='fill') cover(ctx,image,0,0,fw,fh,zoom,panX,panY);
 else {
  const scale=Math.min(fw/image.width,fh/image.height)*zoom;
  const dw=image.width*scale,dh=image.height*scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0,0,fw,fh);
  ctx.clip();
  ctx.drawImage(image,(fw-dw)/2+panX*Math.abs(fw-dw)/2,(fh-dh)/2+panY*Math.abs(fh-dh)/2,dw,dh);
  ctx.restore();
 }
 if(!text) return;
 ctx.fillStyle=color;
 ctx.textBaseline='middle';
 if(template==='split') {
  ctx.fillStyle='#56e5e4';ctx.fillRect(fw,0,5,h);
  ctx.fillStyle=color;
  ctx.font='900 66px '+font;
  drawHeadlineLines(ctx,text,fw+42,h/2,w-fw-84,76);
 }else if(template==='spotlight') {
  ctx.fillStyle='#101114cc';
  ctx.fillRect(48,h*.29,w-96,h*.42);
  ctx.fillStyle=color;
  ctx.font='900 82px '+font;
  ctx.textAlign='center';
  drawHeadlineLines(ctx,text,w/2,h/2,w-176,94);
 }else {
  const gradient=ctx.createLinearGradient(0,h*.42,0,h);
  gradient.addColorStop(0,'#0000');gradient.addColorStop(1,'#000e');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,h*.42,w,h*.58);
  ctx.fillStyle=color;
  ctx.font='900 84px '+font;
  ctx.textBaseline='bottom';
  ctx.fillText(text,64,h-52,w-128);
 }
}

function drawHeadlineLines(ctx,text,x,centerY,width,lineHeight) {
 const lines=[];
 for(const word of text.split(/\s+/)) {
  const last=lines.length-1;
  if(last>=0&&(lines.length>=3||ctx.measureText(lines[last]+' '+word).width<=width)) lines[last]+=' '+word;
  else lines.push(word);
 }
 lines.forEach((line,i)=>ctx.fillText(line,x,centerY+(i-(lines.length-1)/2)*lineHeight,width));
}
function contain(ctx,image,x,y,w,h,zoom,panX,panY) {
 const scale=Math.min(w/image.width,h/image.height)*zoom;
 const dw=image.width*scale, dh=image.height*scale;
 ctx.save();
 ctx.beginPath();
 ctx.rect(x,y,w,h);
 ctx.clip();
 ctx.drawImage(image,x+(w-dw)/2+panX*Math.abs(w-dw)/2,y+(h-dh)/2+panY*Math.abs(h-dh)/2,dw,dh);
 ctx.restore();
}

function collage(ctx,images,w,h,arrangement,gap,color,frames) {
 ctx.fillStyle=color;ctx.fillRect(0,0,w,h);
 const tiles=collageTiles(images.length,w,h,arrangement,gap);
 tiles.forEach(({left,top,width,height},index)=>{
  const {fit,zoom,x,y}=frames[index];
  const draw=fit==='fit'?contain:cover;
  draw(ctx,images[index],left,top,width,height,zoom/100,x/100,y/100);
 });
}

function collageTiles(count,w,h,arrangement,gap) {
 const area={left:gap,top:gap,width:w-2*gap,height:h-2*gap};
 const split=(box,total,vertical)=>{
  const dimension=vertical?'height':'width', offset=vertical?'top':'left';
  const length=(box[dimension]-gap*(total-1))/total;
  return Array.from({length:total},(_,i)=>({...box,[dimension]:length,[offset]:box[offset]+i*(length+gap)}));
 };
 if(count===1)return [area];
 if(arrangement==='stack'||arrangement==='strip')return split(area,count,arrangement==='stack');
 if(arrangement==='feature'||arrangement==='hero') {
  const top=arrangement==='hero';
  const dimension=top?'height':'width',offset=top?'top':'left';
  const lead=Math.round((area[dimension]-gap)*.62);
  const primary={...area,[dimension]:lead};
  const rest={...area,[dimension]:area[dimension]-lead-gap,[offset]:area[offset]+lead+gap};
  return [primary,...split(rest,count-1,!top)];
 }
 const rows=split(area,Math.ceil(count/2),true);
 return rows.flatMap((row,index)=>split(row,Math.min(2,count-index*2),false));
}

function drawWatermark(ctx,w,h,mark) {
 const shortEdge=Math.min(w,h), margin=shortEdge*.045;
 const size=shortEdge*Number(mark.size)/100;
 const {position}=mark;
 const text=mark.text.trim();
 ctx.save();
 ctx.globalAlpha=Number(mark.opacity)/100;
 ctx.fillStyle=mark.color;
 ctx.font='700 '+size+'px '+fonts[mark.font].family;
 ctx.textAlign='center';
 ctx.textBaseline='middle';
 const logo=mark.type==='logo'?mark.logo:null;
 const ratio=logo?size/Math.max(logo.width,logo.height):0;
 const width=logo?logo.width*ratio:Math.min(w-2*margin,ctx.measureText(text).width);
 const height=logo?logo.height*ratio:size;
 const clamp=(value,edge,extent)=>Math.max(extent/2,Math.min(edge-extent/2,value));
 const x=clamp(position==='custom'?(mark.x??.5)*w:position.endsWith('right')?w-margin-width/2:position.endsWith('left')?margin+width/2:w/2,w,width);
 const y=clamp(position==='custom'?(mark.y??.5)*h:position.startsWith('top')?margin+height/2:position.startsWith('bottom')?h-margin-height/2:h/2,h,height);
 if(logo)ctx.drawImage(logo,x-width/2,y-height/2,width,height);
 else ctx.fillText(text,x,y,w-2*margin);
 ctx.restore();
 mark.bounds={x,y,w:width,h:height};
}
