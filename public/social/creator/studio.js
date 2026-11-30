import {mountFontPicker} from './font-picker.js';
import{themeFor}from'./themes.js';
import{templates,platformTemplates,templateAllowed}from'./templates.js';
import{drawCard,photoFrame,photoCrop,formats}from'./render.js';
const $=id=>document.getElementById(id);
const canvas=$('preview'),status=$('status');
const state={name:$('name').value,handle:$('handle').value,platform:$('platform').value,bio:$('bio').value,format:'card',style:'signal',zoom:1,panX:0,panY:0};
let portrait=null,exportFile=null,revision=0,uploadRevision=0,drag=null,sharing=false,dialogUrl=null;
state.layout='photo';
state.template='creator';state.templateValues=Object.fromEntries(Object.entries(templates).map(([key,value])=>[key,{title:value.title,detail:value.detail,cta:value.cta}]));
const selectedTemplates={TikTok:'creator',Instagram:'creator'};
function syncTemplate(){
 const options=platformTemplates[state.platform]||[];
 $('platform-templates').hidden=!options.length;
 $('template-legend').textContent=state.platform+' template';
 if(state.template!=='creator'&&!templateAllowed(state.platform,state.template))state.template='creator';
 const active=templateAllowed(state.platform,state.template);
 $('template-fields').hidden=!active;$('bio').closest('label').hidden=active;
 const choices=document.querySelector('.template-options');choices.replaceChildren();
 for(const key of ['creator',...options]){const button=document.createElement('button');button.type='button';button.dataset.template=key;button.textContent=key==='creator'?'Creator':key.includes('live')?'LIVE':key.includes('shop')?'Shop':'Gaming';button.setAttribute('aria-pressed',String(key===state.template));choices.append(button)}
 choices.style.gridTemplateColumns=`repeat(${options.length+1},1fr)`;
 if(active)for(const [i,key]of ['title','detail','cta'].entries()){$('template-'+key).value=state.templateValues[state.template][key];$('template-'+key+'-label').textContent=templates[state.template].labels[i]}
 $('template-note').textContent=state.platform==='Instagram'&&state.template==='instagram-shop'?'A shop promo for eligible Instagram businesses. Shop availability depends on your account and region.':'A promotional image for your profile or posts. Add your own details before sharing.';
}
document.querySelector('.template-options').addEventListener('click',event=>{const button=event.target.closest('[data-template]');if(!button)return;state.template=button.dataset.template;selectedTemplates[state.platform]=state.template;syncTemplate();render();document.querySelector(`[data-template="${state.template}"]`).focus()});
for(const key of ['title','detail','cta'])$('template-'+key).addEventListener('input',()=>{state.templateValues[state.template][key]=$('template-'+key).value;render()});
$('platform').addEventListener('change',()=>{state.platform=$('platform').value;state.template=selectedTemplates[state.platform]||'creator';syncTemplate();render()});
syncTemplate();
document.querySelectorAll('[data-layout]').forEach(button=>button.addEventListener('click',()=>{state.layout=button.dataset.layout;drag=null;render()}));
const branding = $('show-branding');
state.showBranding = branding.checked;
branding.addEventListener('change', () => {
 state.showBranding = branding.checked;
 render();
});
const backgroundPicker = $('background');
const backgroundStatus = $('background-status');
let backgroundRevision = 0;
let backgrounds = [];
let backgroundIndex = 0;
const exportCanvas = document.createElement('canvas');
function syncBackgroundSelection() {
 const picker = $('background-image');
 picker.replaceChildren(...backgrounds.map((_, i) => new Option('Image ' + (i + 1), i)));
 picker.value = String(backgroundIndex);
 const frame = backgrounds[backgroundIndex]?.frame;
 if (frame) [frame.fit,frame.zoom*100,frame.x*100,frame.y*100].forEach((value,i) => { $(framingIds[i]).value = value; });
}
$('background-image').addEventListener('change', event => {
 backgroundIndex = Number(event.target.value);
 syncBackgroundSelection();
});
$('background-remove').addEventListener('click', () => {
 ++backgroundRevision;
 backgrounds.splice(backgroundIndex,1);
 backgroundIndex = Math.max(0, Math.min(backgroundIndex, backgrounds.length-1));
 syncBackgroundSelection();
 backgroundStatus.textContent = backgrounds.length ? 'Background updated.' : 'Upload up to three background images.';
 render();
});
$('background-dim').addEventListener('change', render);
const framingIds = ['background-fit','background-zoom','background-x','background-y'];
function updateBackgroundFrame() {
 const [fit,zoom,x,y] = framingIds.map(id => $(id).value);
 backgrounds[backgroundIndex].frame = {fit,zoom:Number(zoom)/100,x:Number(x)/100,y:Number(y)/100};
 render();
}
function resetBackgroundFrame() {
 ['fill','100','0','0'].forEach((value,i) => { $(framingIds[i]).value = value; });
 updateBackgroundFrame();
}
framingIds.forEach(id => $(id).addEventListener('input', updateBackgroundFrame));
$('background-reset').addEventListener('click', resetBackgroundFrame);
state.background = backgroundPicker.value;
state.fontStyle='sans';
mountFontPicker($('font-style'),'Font style',key=>{
 state.fontStyle=key;
 render();
});
backgroundPicker.addEventListener('change', () => {
 state.background = backgroundPicker.value;
 $('background-upload').hidden = state.background !== 'custom';
 backgroundStatus.hidden = state.background !== 'custom';
 render();
});
$('background-file').addEventListener('change', async () => {
 const input = $('background-file');
 const files = [...input.files];
 input.value = '';
 if (!files.length) return;
 const revision = ++backgroundRevision;
 if (files.length > 3 - backgrounds.length) {
  backgroundStatus.textContent = 'You can have up to three backgrounds. Remove an image to make room.';
  return;
 }
 if (files.some(file => !file.type.startsWith('image/') || file.size > 25 * 1024 * 1024)) {
  backgroundStatus.textContent = 'Choose up to three images, each under 25 MB.';
  return;
 }
 backgroundStatus.textContent = 'Opening backgrounds…';
 try {
  const loaded = await Promise.all(files.map(async file => {
   const url = URL.createObjectURL(file);
   try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return {image,frame:{fit:'fill',zoom:1,x:0,y:0}};
   } finally {
    URL.revokeObjectURL(url);
   }
  }));
  if (revision !== backgroundRevision) return;
  backgroundIndex = backgrounds.length;
  backgrounds.push(...loaded);
  syncBackgroundSelection();
  backgroundStatus.textContent = 'Custom background ready.';
  render();
 } catch {
  if (revision === backgroundRevision) backgroundStatus.textContent = 'Could not open one of these images. Try PNG, JPG, or WebP.';
 }
});
function render(){
 $('background-framing').hidden = state.background !== 'custom' || !backgrounds.length;
 const textOnly=state.layout==='text';
 document.querySelectorAll('[data-layout]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.layout===state.layout)));
 document.querySelector('.upload').hidden=textOnly;$('photo-controls').hidden=textOnly;
 canvas.style.cursor=textOnly?'default':'grab';

 const theme=themeFor(state.platform),palette=$('platform-palette');
 palette.replaceChildren();const swatches=document.createElement('span');swatches.className='palette-swatches';swatches.setAttribute('aria-hidden','true');
 for(const color of theme.colors){const dot=document.createElement('i');dot.style.background=color;swatches.append(dot)}
 palette.append(swatches,document.createTextNode(theme.description));
 const dim = state.background === 'custom' && backgrounds.length > 0 && $('background-dim').checked;
 drawCard(canvas,state,portrait,backgrounds,dim);canvas.setAttribute('aria-label',`${state.format==='card'?'Creator card':'Creator banner'} for ${state.name.trim()||'your name'}${textOnly?' — text only.':'. Use arrow keys to position the photo.'}`);
 const version=++revision;exportFile=null;$('download').disabled=true;$('share').disabled=true;
 if(!portrait&&!textOnly){status.textContent='Upload a photo to start.';return}
 status.textContent='Preparing image…';
 if (dim) drawCard(exportCanvas,state,portrait,backgrounds);
 (dim ? exportCanvas : canvas).toBlob(blob=>{if(version!==revision)return;if(!blob){status.textContent='Could not prepare the image. Try changing a field.';return}
 const name=(state.handle||state.name||'creator').replace(/[^a-z0-9_-]/gi,'').slice(0,45)||'creator';
 const variant=templateAllowed(state.platform,state.template)?`-${state.template}`:'';
 exportFile=new File([blob],`WZXU-${name}${variant}${textOnly?'-text':''}-${state.format}.png`,{type:'image/png'});$('download').disabled=false;$('share').disabled=false;
 const size=formats[state.format];status.textContent=`${size.width} × ${size.height} PNG · Ready to save`;
 },'image/png');
}
function resetPosition(){state.zoom=1;state.panX=state.panY=0;$('zoom').value='1';$('zoom-value').textContent='100%';render()}
function setImage(image){portrait=image;$('zoom').disabled=false;$('reset').disabled=false;resetPosition()}
async function sample(){const version=++uploadRevision;const img=new Image();img.onload=()=>{if(version!==uploadRevision)return;setImage(img)};img.onerror=()=>{if(version===uploadRevision&&state.layout!=='text')status.textContent='Sample unavailable. Upload your own photo to start.'};img.src='./sample-portrait.png'}
for(const id of ['name','handle','platform','bio'])$(id).addEventListener('input',()=>{state[id]=$(id).value;render()});
for(const field of ['format','style'])document.querySelectorAll(`[data-${field}]`).forEach(button=>button.addEventListener('click',()=>{state[field]=button.dataset[field];document.querySelectorAll(`[data-${field}]`).forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render()}));
$('zoom').addEventListener('input',()=>{state.zoom=Number($('zoom').value);$('zoom-value').textContent=`${Math.round(state.zoom*100)}%`;render()});$('reset').addEventListener('click',resetPosition);
$('sample').addEventListener('click',()=>{for(const[id,value]of Object.entries({name:'Alex Morgan',handle:'@alexcreates',platform:'TikTok',bio:'Creating my own corner of the internet.'})){state[id]=value;$(id).value=value}$('photo').value='';state.layout='photo';state.template='creator';selectedTemplates.TikTok='creator';syncTemplate();sample()});
$('photo').addEventListener('change',()=>{
 const file=$('photo').files?.[0];if(!file)return;const version=++uploadRevision;
 if(!file.type.startsWith('image/')){status.textContent='Please choose an image file.';return}
 if(file.size>25*1024*1024){status.textContent='Choose an image smaller than 25 MB.';return}
 status.textContent='Opening your photo…';const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{URL.revokeObjectURL(url);if(version!==uploadRevision)return;if(!img.width||!img.height){status.textContent='This image could not be opened.';return}setImage(img)};
 img.onerror=()=>{URL.revokeObjectURL(url);if(version===uploadRevision)status.textContent='This image could not be opened. Try a JPG, PNG, or WebP photo.'};img.src=url;
});
canvas.addEventListener('pointerdown',event=>{if(state.layout==='text'||!portrait||event.button!==0)return;const box=canvas.getBoundingClientRect(),ratio=canvas.width/box.width;const x=(event.clientX-box.left)*ratio,y=(event.clientY-box.top)*ratio,r=photoFrame(state.format);if(x<r.x||x>r.x+r.w||y<r.y||y>r.y+r.h)return;event.preventDefault();canvas.focus({preventScroll:true});drag={id:event.pointerId,x:event.clientX,y:event.clientY};canvas.setPointerCapture(event.pointerId)});
canvas.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.id)return;const scale=photoCrop(portrait,state,photoFrame(state.format)).scale;const ratio=canvas.width/canvas.getBoundingClientRect().width;state.panX+=(event.clientX-drag.x)*ratio/scale;state.panY+=(event.clientY-drag.y)*ratio/scale;drag.x=event.clientX;drag.y=event.clientY;render()});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>{drag=null});
canvas.addEventListener('keydown',event=>{if(state.layout==='text'||!portrait||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();const step=(event.shiftKey?40:10)/photoCrop(portrait,state,photoFrame(state.format)).scale;state.panX+=event.key==='ArrowLeft'?-step:event.key==='ArrowRight'?step:0;state.panY+=event.key==='ArrowUp'?-step:event.key==='ArrowDown'?step:0;render()});
$('download').addEventListener('click',()=>{if(!exportFile)return;const url=URL.createObjectURL(exportFile),a=document.createElement('a');a.href=url;a.download=exportFile.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)});
function showImage(file){if(dialogUrl)URL.revokeObjectURL(dialogUrl);dialogUrl=URL.createObjectURL(file);$('save-dialog').querySelector('img').src=dialogUrl;if(!$('save-dialog').open)$('save-dialog').showModal()}
$('share').addEventListener('click',async()=>{if(!exportFile||sharing)return;const file=exportFile;sharing=true;try{if(typeof navigator.share==='function'&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});status.textContent='Image sent to the share sheet.'}else showImage(file)}catch(error){if(error.name==='AbortError')status.textContent='Sharing canceled. Your image is still ready.';else showImage(file)}finally{sharing=false}});
$('close-dialog').addEventListener('click',()=>$('save-dialog').close());$('save-dialog').addEventListener('close',()=>{if(dialogUrl)URL.revokeObjectURL(dialogUrl);dialogUrl=null;$('save-dialog').querySelector('img').removeAttribute('src');$('share').focus()});
render();sample();
