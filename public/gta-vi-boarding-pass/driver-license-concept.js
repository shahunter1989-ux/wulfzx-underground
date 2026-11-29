(() => {
  const css = document.createElement('style');
  css.textContent = `
    .dl-concept{margin:48px 0 24px;padding:30px 20px;border:1px solid #ffb3cf80;border-radius:18px;background:#241530c9}
    .dl-concept h2{font:900 clamp(30px,5vw,54px)/1 Impact,'Arial Black',sans-serif;text-align:center;text-transform:uppercase;margin:0 0 12px}
    .dl-concept>p{text-align:center;color:#f2d9e6;max-width:720px;margin:0 auto 24px}
    .dl-grid{display:grid;grid-template-columns:1fr;gap:24px;align-items:start}
    .dl-source{margin:0;text-align:center}.dl-source img{display:block;width:100%;height:auto;border-radius:8px}.dl-source figcaption{font-size:12px;margin-top:8px;color:#f2d9e6}
    .dl-editor{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    .dl-editor label{margin:0}.dl-editor .wide{grid-column:1/-1}.dl-editor input{margin-top:7px}.dl-editor input[type=file]{font-size:13px}
    .dl-preview{grid-column:1/-1;padding:10px;background:#120e1d;border:1px solid #ffb3cf80;border-radius:12px}.dl-preview canvas{width:100%;height:auto;aspect-ratio:1252/804;border-radius:6px}
    .dl-actions{grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap}.dl-actions button:first-child{background:linear-gradient(120deg,#ffd0a0,#ff4fa3)}.dl-actions button:last-child{background:linear-gradient(120deg,#6ce6df,#bca2ff)}
    .dl-concept small{grid-column:1/-1;color:#f2d9e6}.dl-concept [role=status]{grid-column:1/-1;font-size:13px;min-height:1.5em}
    @media(max-width:700px){.dl-grid{grid-template-columns:1fr}.dl-source{max-width:300px;margin:auto}.dl-editor{grid-template-columns:1fr}}
  `;
  document.head.append(css);
  const section = document.createElement('section');
  section.className = 'dl-concept';
  section.innerHTML = `<h2>Leonida Driver Card Generator</h2><p>Your next stop: Leonida. Add your photo and name to create your own collectible driver card.</p>
    <div class="dl-grid">
    <div class="dl-editor"><label>Portrait photo<input type="file" accept="image/*" data-field="photo"></label><label>Name<input maxlength="28" data-field="name" placeholder="Your name"></label>
    <label class="wide">City or district<input maxlength="30" data-field="city" value="VICE CITY"></label><label>Class<input maxlength="3" data-field="class" value="D"></label><label>Card number<input maxlength="22" data-field="number" placeholder="LND-000000"></label>
    <label>Date of birth<input type="date" data-field="dob"></label><label>Sex<input maxlength="1" data-field="sex" placeholder="X"></label><label>Height<input maxlength="8" data-field="height" placeholder="5 ft 8 in"></label><label>Expiration date<input type="date" data-field="expiry"></label><div class="dl-preview"><canvas width="1252" height="804" aria-label="Personalized Leonida fan driver card"></canvas></div>
    <div class="dl-actions"><button type="button" data-action="generate">Generate Card</button><button type="button" data-action="share" disabled>Save / Share Card</button><button type="button" data-action="download" disabled>Download Card PNG</button></div>
    <div role="status" aria-live="polite">Enter a name to create your card.</div><small>Unofficial fan artwork. Fictional collectible, not valid identification. Your photo is processed on this device.</small></div></div>`;
  document.querySelector('.vc-plate').after(section);
  const canvas = section.querySelector('canvas'); const ctx = canvas.getContext('2d');
  const fields = Object.fromEntries(['photo','name','city','class','number','dob','sex','height','expiry'].map(key => [key,section.querySelector(`[data-field=${key}]`)]));
  const share = section.querySelector('[data-action=share]'); const download = section.querySelector('[data-action=download]');
  const status = section.querySelector('[role=status]'); const artwork = new Image(); artwork.src = './leonida-license-template.png';
  let portrait = null, file = null, revision = 0;
  let zoom = 1, panX = 0, panY = 0, drag = null;
  const controls = document.createElement('div');
  controls.className = 'wide';
  controls.innerHTML = '<label>Photo zoom <output>100%</output><input type="range" min="1" max="3" step="0.01" value="1" disabled aria-label="Photo zoom"></label><button type="button" disabled>Reset photo position</button><p>Drag your photo inside the large portrait frame to position it. You can also focus the frame and use arrow keys.</p>';
  section.querySelector('.dl-preview').before(controls);
  const slider = controls.querySelector('input'), reset = controls.querySelector('button'), percentage = controls.querySelector('output');
  const preview = section.querySelector('.dl-preview');
  preview.style.padding = '0'; preview.style.position = 'relative';
  const handle = document.createElement('button');
  handle.type = 'button'; handle.disabled = true;
  handle.setAttribute('aria-label', 'Move portrait photo. Use arrow keys to adjust position.');
  handle.style.cssText = 'position:absolute;left:4.233%;top:19.279%;width:28.035%;height:61.07%;background:transparent;border:0;border-radius:0;padding:0;min-width:0;touch-action:none;cursor:grab;transform:none;filter:none';
  preview.append(handle);
  function crop() {
    const scale = Math.max(351 / portrait.width, 491 / portrait.height) * zoom;
    const width = 351 / scale, height = 491 / scale;
    panX = Math.max(-(portrait.width-width)/2,Math.min((portrait.width-width)/2,panX));
    panY = Math.max(-(portrait.height-height)/2,Math.min((portrait.height-height)/2,panY));
    return { x:(portrait.width-width)/2-panX, y:(portrait.height-height)/2-panY, width, height, scale };
  }
  function resetPhoto() { zoom=1;panX=0;panY=0;slider.value='1';percentage.textContent='100%';draw(); }
  slider.addEventListener('input',()=>{zoom=Number(slider.value);percentage.textContent=Math.round(zoom*100)+'%';draw()});
  reset.addEventListener('click',resetPhoto);
  handle.addEventListener('pointerdown',event=>{if(!portrait)return;drag={id:event.pointerId,x:event.clientX,y:event.clientY};handle.setPointerCapture(event.pointerId);handle.style.cursor='grabbing'});
  handle.addEventListener('pointermove',event=>{if(!drag||drag.id!==event.pointerId)return;const scale=crop().scale;const ratio=1252/canvas.getBoundingClientRect().width;panX+=(event.clientX-drag.x)*ratio/scale;panY+=(event.clientY-drag.y)*ratio/scale;drag.x=event.clientX;drag.y=event.clientY;draw()});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(type,()=>{drag=null;handle.style.cursor='grab'});
  handle.addEventListener('keydown',event=>{if(!portrait)return;const step=(event.shiftKey?30:8)/crop().scale;const delta={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[event.key];if(!delta)return;event.preventDefault();panX+=delta[0];panY+=delta[1];draw()});
  const drawText = (str,x,y,size,max) => {ctx.font=`700 ${size}px Arial,sans-serif`;ctx.fillText(str,x,y,max)};
  function draw() {
    ctx.clearRect(0,0,1252,804);
    if(!artwork.complete || !artwork.naturalWidth)return;
    ctx.drawImage(artwork,0,0,1252,804);ctx.save();
    const photo=(x,y,w,h,ghost=false)=>{
      ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
      if(ghost)ctx.globalAlpha=.65;
      if(portrait){const c=crop();ctx.drawImage(portrait,c.x,c.y,c.width,c.height,x,y,w,h)}
      else {ctx.fillStyle='#cdd0cc';ctx.fillRect(x,y,w,h);ctx.fillStyle='#929993';ctx.beginPath();ctx.ellipse(x+w/2,y+h*.32,w*.22,h*.21,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(x+w/2,y+h*.94,w*.46,h*.42,0,0,7);ctx.fill()}
      ctx.restore();
    };
    photo(53,155,351,491);photo(1070,560,106,105,true);
    const name=fields.name.value.trim().toUpperCase();
    const value=(key,fallback)=>fields[key].value.trim().toUpperCase()||fallback;
    const date=key=>fields[key].value?fields[key].value.split('-').slice(1).concat(fields[key].value.split('-')[0]).join('/'):'MM/DD/YYYY';
    const line=(label,value,x,y,size=37,max=650)=>{ctx.fillStyle='#777b72';ctx.font='18px Arial';ctx.fillText(label,x,y);ctx.fillStyle='#343c35';drawText(value,x+48,y,size,max)};
    line('DLN',value('number','LND-000000'),470,187,34,560);
    line('NAME',name||'YOUR NAME',470,238,41,650);
    line('CITY',value('city','VICE CITY'),470,292,36,650);
    ctx.fillStyle='#343c35';drawText('LEONIDA',518,337,36,450);
    line('DOB',date('dob'),470,389,31,280);line('SEX',value('sex','X'),825,389,31,100);
    line('EXP',date('expiry'),470,432,31,280);line('HT',value('height','—'),825,432,31,220);
    line('REST','NONE',470,475,31,260);line('END','NONE',825,475,31,180);
    ctx.fillStyle='#a2535f';drawText('SAFE DRIVER',470,537,42,550);
    line('CLASS',value('class','D'),470,580,30,240);
    ctx.fillStyle='#77776f';ctx.font='22px Arial';ctx.fillText('LEONIDA MOTOR CLUB',470,625);
    ctx.fillStyle='#4d5350';ctx.font='italic 47px "Segoe Script",cursive';ctx.fillText(fields.name.value.trim()||'Your signature',55,710,370);
    ctx.font='18px Arial';ctx.fillText('Unofficial fan collectible.',470,701);ctx.fillText('Not valid identification or permission to drive.',470,727);
    ctx.restore();
    canvas.setAttribute('aria-label',`Leonida fan driver card for ${name||'a visitor'}`);
    const current=++revision;file=null;share.disabled=true;download.disabled=true;
    if (!name) {status.textContent='Enter a name to create your card.';return;}
    canvas.toBlob(blob=>{if(current!==revision)return;if(!blob){status.textContent='Image export failed.';return}file=new File([blob],`Leonida-Fan-Card-${name.replace(/[^A-Z0-9_-]/g,'_')}.png`,{type:'image/png'});share.disabled=false;download.disabled=false;status.textContent='Card ready · 1252 × 804 PNG';},'image/png');
  }
  artwork.addEventListener('load',draw);
  artwork.addEventListener('error',()=>{status.textContent='Unable to load card artwork.'});
  section.querySelector('[data-action=generate]').addEventListener('click',()=>{fields.number.value='LND-'+String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0');draw()});
  draw();
  for(const key of ['name','city','class','number','dob','sex','height','expiry'])fields[key].addEventListener('input',draw);
  fields.photo.addEventListener('change',()=>{const uploaded=fields.photo.files?.[0];if(!uploaded)return;const url=URL.createObjectURL(uploaded);const img=new Image();img.onload=()=>{portrait=img;URL.revokeObjectURL(url);slider.disabled=false;reset.disabled=false;handle.disabled=false;resetPhoto()};img.onerror=()=>{URL.revokeObjectURL(url);status.textContent='Could not open that image.'};img.src=url});
  download.addEventListener('click',()=>{if(!file)return;const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)});
  const dialog=document.createElement('dialog');
  dialog.className='dl-save-dialog';
  dialog.setAttribute('aria-label','Save driver card image');
  dialog.innerHTML='<p>Touch and hold the image to save it to Photos, or use Download Card PNG.</p><img alt="Your Leonida driver card"><button type="button">Close</button>';
  document.body.append(dialog);
  css.textContent += `.dl-save-dialog{max-width:min(94vw,900px);max-height:90vh;overflow:auto;background:#21132f;color:#fff;border:1px solid #ff4fa3;border-radius:16px;padding:20px}.dl-save-dialog::backdrop{background:#000b}.dl-save-dialog img{display:block;width:100%;height:auto;margin-bottom:16px}`;
  let previewUrl=null,sharing=false;
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;dialog.querySelector('img').removeAttribute('src');share.focus()});
  function showSaveImage(imageFile){if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(imageFile);dialog.querySelector('img').src=previewUrl;if(!dialog.open)dialog.showModal()}
  share.addEventListener('click',async()=>{if(!file||sharing)return;const imageFile=file;sharing=true;try{if(typeof navigator.share==='function'&&navigator.canShare?.({files:[imageFile]})){await navigator.share({files:[imageFile]});status.textContent='Card sent to the share sheet.'}else showSaveImage(imageFile)}catch(error){if(error.name==='AbortError')status.textContent='Sharing canceled. Your card is still ready.';else showSaveImage(imageFile)}finally{sharing=false}});
})();
