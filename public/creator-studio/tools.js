import {fonts,mountFontPicker} from './font-picker.js';
const themeButton = document.querySelector('#studio-theme');
const themeStorageKey = 'wzxu.creator-studio.appearance';
function applyTheme(light) {
 document.documentElement.dataset.theme = light ? 'light' : 'dark';
 themeButton.setAttribute('aria-pressed',String(light));
 document.querySelector('meta[name="theme-color"]').content = light ? '#f5f7fa' : '#101114';
}
try { applyTheme(localStorage.getItem(themeStorageKey)==='light'); }
catch { applyTheme(false); }
themeButton.addEventListener('click',()=>{
 const light=document.documentElement.dataset.theme!=='light';
 applyTheme(light);
 try { localStorage.setItem(themeStorageKey,light?'light':'dark'); } catch {}
});

const printArtworkKey = 'wzxu.creator-studio.print-artwork';
const requestedTool = new URLSearchParams(location.search).get('tool');
const tool = requestedTool === 'cleanup' ? 'resize' : requestedTool;
const imageTools = ['resize','thumbnail','collage','convert','watermark'];
if (tool !== 'photo' && tool !== 'stickers' && tool !== 'qr' && tool !== 'product-ad' && !imageTools.includes(tool)) {
 document.querySelector('.studio-nav a[href="./"]').setAttribute('aria-current','page');
 await import('./studio.js');
} else {
 document.querySelector('#card-editor').remove();
 const panel = document.querySelector('#studio-tool');
 panel.hidden = false;
 document.querySelector('[href="./?tool='+tool+'"]').setAttribute('aria-current','page');
 if (tool === 'photo') await (await import('./photo/editor.js')).mountPhotoStudio(panel);
 else if (tool === 'stickers') stickers(panel);
 else if (tool === 'qr') await qr(panel);
 else if (tool === 'product-ad') (await import('./product-ad.js')).mountProductAd(panel);
 else (await import('./image-tools.js')).mountImageTool(panel,tool);
}

async function qr(panel) {
 panel.innerHTML = `
  <div class="intro"><h1>QR Maker</h1><p>Turn a link or short message into a scannable image.</p></div>
  <form class="qr-workspace">
  <section class="controls" aria-label="QR settings">
   <label>Link or text<textarea id="qr-value" rows="3" maxlength="500" placeholder="https://example.com" disabled></textarea></label>
   <fieldset class="qr-styles"><legend>QR style</legend><div class="qr-style-options"></div></fieldset>
   <label>QR corners<select id="qr-corners"><option value="square">Square</option><option value="rounded">Rounded</option><option value="soft">Soft square</option></select></label>
   <div class="qr-colors"><label>QR color <input type="color" id="qr-ink" value="#000000"></label><label>Background color <input type="color" id="qr-paper" value="#ffffff"></label></div>
   <label>Caption (optional)<input id="qr-caption" maxlength="65" placeholder="Scan to follow"></label>
   <label>Caption size<select id="qr-caption-size"><option value="28">Small</option><option value="38" selected>Medium</option><option value="50">Large</option></select></label>
   <div id="qr-caption-font"></div>
   <label>Caption color <input type="color" id="qr-caption-color" value="#000000"></label>
   <label>Center icon or image<select id="qr-icon"><option value="">None</option><option>TikTok</option><option>Instagram</option><option>YouTube</option><option>Twitch</option><option>X</option><option value="custom">Upload an image</option></select></label>
   <label id="qr-upload" hidden>Choose center image<input type="file" id="qr-logo" accept="image/png,image/jpeg,image/webp"></label>
   <button type="button" class="secondary qr-reset" id="qr-reset">Reset QR Maker</button>
  </section>
  <section class="workspace qr-live-preview" aria-labelledby="qr-preview-title">
   <h2 id="qr-preview-title">Live preview</h2>
   <p id="qr-empty">Enter a link or text to see your QR code.</p>
   <canvas id="qr-preview" hidden aria-label="QR code preview"></canvas>
   <p role="status" id="qr-status"></p>
   <button type="button" class="secondary" id="qr-test" disabled>Test QR code</button>
   <button type="button" class="primary" id="qr-download" disabled>Download PNG</button>
   <button type="button" class="secondary" id="qr-print" hidden disabled>Send to Sticker Maker</button>
  </section>
  </form>`;
 const [{default:encoder},{paintQr}] = await Promise.all([import('./qr-engine.js'),import('./qr-design.js')]);
 const get = id => panel.querySelector('#qr-'+id);
 const input=get('value'), canvas=get('preview'), status=get('status');
 const test=get('test'), download=get('download'), icon=get('icon'), print=get('print');
 const styles=panel.querySelector('.qr-style-options');
 const example=encoder.create('QR style preview',{errorCorrectionLevel:'M'}).modules;
 for (const [value,label] of [['square','Classic'],['rounded','Rounded'],['dots','Dots']]) {
  const option=document.createElement('label');
  const radio=document.createElement('input');
  radio.type='radio';radio.name='qr-style';radio.value=value;radio.defaultChecked=value==='square';
  const preview=document.createElement('canvas');
  preview.setAttribute('aria-hidden','true');
  paintQr(preview,example,value);
  option.append(radio,preview,document.createTextNode(label));
  styles.append(option);
 }
 // Brand glyphs sourced from Simple Icons and served locally with the editor.
 const platformLogos=new Map();
 const loadLogo = platform => {
  if (!platformLogos.has(platform)) {
   const image=new Image();
   image.src='./qr-logos/'+platform.toLowerCase()+'.svg';
   platformLogos.set(platform,image.decode().then(()=>image).catch(error=>{
    platformLogos.delete(platform);
    throw error;
   }));
  }
  return platformLogos.get(platform);
 };
 let captionFont='sans';
 const fontPicker=mountFontPicker(get('caption-font'),'Caption font',key=>{
  captionFont=key;
  generate();
 });
 let logo=null, revision=0, uploadRevision=0, testedPng='';
 async function generate() {
  const current=++revision;
  testedPng='';
  print.hidden=print.disabled=true;
  test.disabled=download.disabled=true;
  canvas.hidden=true;
  get('empty').hidden=false;
  get('upload').hidden=icon.value!=='custom';
  status.textContent='';
  const value=input.value.trim();
  if (!value) return;
  if (/^https?:/i.test(value)) {
   try { if (!/^https?:[/][/]/i.test(value) || !new URL(value).hostname) throw new Error(); }
   catch { status.textContent='Enter a complete website link, such as https://example.com.'; return; }
  }
  if (icon.value==='custom' && !logo) {
   status.textContent='Choose a center image first.';
   return;
  }
  try {
   const {modules}=encoder.create(value,{errorCorrectionLevel:icon.value?'H':'M'});
   const centerImage=icon.value==='custom'?logo:icon.value?await loadLogo(icon.value):null;
   if (current!==revision) return;
   paintQr(canvas,modules,styles.querySelector(':checked').value,centerImage,{
    corners:get('corners').value,ink:get('ink').value,paper:get('paper').value,
    caption:get('caption').value.trim(),captionSize:Number(get('caption-size').value),captionColor:get('caption-color').value,captionFont:fonts[captionFont].family,
   });
   canvas.hidden=false;
   get('empty').hidden=true;
   test.disabled=false;
   status.textContent='Test this design to unlock Download PNG.';
  } catch {
   if (current===revision) status.textContent='Could not generate the QR code. Try shorter text or a simpler design.';
  }
 }
  for (const control of [icon,styles,get('corners'),get('caption-size')]) control.addEventListener('change',generate);
 for (const control of [input,get('ink'),get('paper'),get('caption'),get('caption-color')]) control.addEventListener('input',generate);
 get('logo').addEventListener('change',async event => {
  const file=event.target.files[0];
  event.target.value='';
  if (!file) return;
  const current=++uploadRevision;
  logo=null;
  generate();
  if (file.size>10_000_000 || !['image/png','image/jpeg','image/webp'].includes(file.type)) {
   status.textContent='Choose a PNG, JPG, or WebP image under 10 MB.';
   return;
  }
  status.textContent='Opening center image…';
  const url=URL.createObjectURL(file);
  try {
   const image=new Image();
   image.src=url;
   await image.decode();
   if (current===uploadRevision) {logo=image;generate();}
  } catch {
   if (current===uploadRevision && icon.value==='custom') status.textContent='Could not open this image. Try another file.';
  } finally {URL.revokeObjectURL(url);}
 });
 test.addEventListener('click',async () => {
  const current=revision;
  test.disabled=download.disabled=true;
  testedPng='';
  print.hidden=print.disabled=true;
  status.textContent='Testing QR code…';
  try {
   const {default:decode}=await import('./qr-decoder.js');
   if (current!==revision) return;
   const {width,height}=canvas;
   const pixels=canvas.getContext('2d').getImageData(0,0,width,height);
   if (decode(pixels.data,width,height)?.data===input.value.trim()) {
    testedPng=canvas.toDataURL('image/png');
    download.disabled=false;
    print.hidden=print.disabled=false;
    status.textContent='Test passed. The QR code reads back your exact input.';
   } else status.textContent='Test failed. Try Classic square, remove the center image, or shorten the content.';
  } catch {
   if (current===revision) status.textContent='Could not run the scan test. Try again.';
  } finally {
   if (current===revision) test.disabled=false;
  }
 });
 print.addEventListener('click',() => {
  if (!testedPng) return;
  try {
   sessionStorage.setItem(printArtworkKey,testedPng);
  } catch {
   status.textContent='Could not transfer the image. Download the PNG and upload it in Print.';
   return;
  }
  location.assign('./?tool=stickers');
 });
 download.addEventListener('click',() => {
  if (!testedPng) return;
  const link=document.createElement('a');
  link.download='WZXU-QR.png';
  link.href=testedPng;
  link.click();
 });
 const form=panel.querySelector('.qr-workspace');
 form.addEventListener('submit',event=>event.preventDefault());
 get('reset').addEventListener('click',() => {
  ++uploadRevision;
  logo=null;
  form.reset();
  captionFont='sans';
  fontPicker.select(captionFont);
  generate();
  input.focus();
 });
 input.disabled=false;
}

function stickers(panel) {
 panel.innerHTML = '<div class="intro"><h1>Print</h1><p>Turn your artwork or tested QR code into a printable sticker sheet.</p></div><div class="studio sticker-studio"><section class="controls"><h2>Sticker Maker</h2><label>Sticker artwork<input id="sticker-art" type="file" accept="image/*"></label><label>Quantity<select id="sticker-count"><option>4</option><option>6</option><option selected>9</option><option>12</option></select></label><label>Paper<select id="sticker-paper"><option>US Letter</option><option>A4</option></select></label><label>Shape<select id="sticker-shape"><option>Original</option><option>Square</option><option>Circle</option></select></label><label><input id="sticker-guides" type="checkbox" checked> Show cutting outlines</label><p id="sticker-status" role="status"></p><button type="button" class="primary" disabled>Print sticker sheet</button></section><section class="workspace"><canvas aria-label="Printable sticker sheet preview"></canvas></section></div>';
 const get = id => panel.querySelector('#sticker-'+id);
 const canvas = panel.querySelector('canvas');
 const button = panel.querySelector('button');
 const pageStyle = document.createElement('style');
 document.head.append(pageStyle);
 let artwork;
 let revision = 0;
 function render() {
  const a4 = get('paper').value === 'A4';
  canvas.width = a4 ? 840 : 850;
  canvas.height = a4 ? 1188 : 1100;
  document.documentElement.style.setProperty('--sticker-print-width',a4?'210mm':'8.5in');
  pageStyle.textContent = '@page { size: '+(a4?'A4':'letter')+' portrait; margin: 0; }';
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  if (!artwork) return;
  const count = Number(get('count').value);
  const shape = get('shape').value;
  const columns = count < 9 ? 2 : 3;
  const rows = Math.ceil(count/columns);
  const cell = Math.min((canvas.width-70)/columns,(canvas.height-70)/rows);
  const side = cell-18;
  const scale = (shape==='Original'?Math.min:Math.max)(side/artwork.width,side/artwork.height);
  const w = artwork.width*scale, h = artwork.height*scale;
  for (let i=0;i<count;i++) {
   const x = (canvas.width-columns*cell)/2 + (i%columns+.5)*cell;
   const y = (canvas.height-rows*cell)/2 + (Math.floor(i/columns)+.5)*cell;
   const fw = shape==='Original'?w:side, fh = shape==='Original'?h:side;
   ctx.save();
   ctx.beginPath();
   if (shape==='Circle') ctx.arc(x,y,side/2,0,Math.PI*2);
   else ctx.rect(x-fw/2,y-fh/2,fw,fh);
   ctx.clip();
   ctx.drawImage(artwork,x-w/2,y-h/2,w,h);
   ctx.restore();
   if (get('guides').checked) {ctx.strokeStyle='#666';ctx.setLineDash([4,4]);ctx.stroke();}
  }
 }
 get('art').addEventListener('change', async () => {
  const file = get('art').files[0];
  if (!file) return;
  const latest = ++revision;
  if (!file.type.startsWith('image/') || file.size>30*1024*1024) {
   get('status').textContent='Choose an image under 30 MB.';
   return;
  }
  const url = URL.createObjectURL(file);
  try {
   const image = new Image();
   image.src = url;
   await image.decode();
   if (latest !== revision) return;
   artwork = image;
   render();
   button.disabled = false;
   get('status').textContent = 'Ready to print at actual size.';
  } catch {
   if (latest===revision) get('status').textContent = 'Could not open the image.';
  } finally {URL.revokeObjectURL(url);}
 });
 for (const id of ['count','paper','shape','guides']) get(id).addEventListener('change',render);
 button.addEventListener('click',() => window.print());
 render();
 async function importPrintArtwork() {
  let png;
  try {
   png = sessionStorage.getItem(printArtworkKey);
   if (!png) return;
   sessionStorage.removeItem(printArtworkKey);
  } catch { return; }
  const current = ++revision;
  try {
   if (!png.startsWith('data:image/png;base64,')) throw new Error('Invalid print image');
   const image = new Image();
   image.src = png;
   await image.decode();
   if (current !== revision) return;
   artwork = image;
   get('shape').value = 'Original';
   render();
   button.disabled = false;
   get('status').textContent = 'Tested QR code added. Ready to print at actual size.';
  } catch {
   if (current === revision) get('status').textContent = 'Could not load the QR code. You can upload its downloaded PNG.';
  }
 }
 void importPrintArtwork();
}
