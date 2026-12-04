import { mountFontPicker } from '../font-picker.js';
import { blank, clamp, download, history, layer, maxSide, readPhoto, recovery, updateRecovery, validate } from './project.js';
import { angleFromDrag, exportPlacement, localPoint, render, resizeFromCorner, rotationHandle } from './canvas.js';
import { alignLayers, moveLayer, reorderLayer, reusableLayer, snapMovement } from './layers.js';
import { mountLayerStack } from './layer-stack.js';
import { categories, findAssets } from './catalog.js';
import { socialMark } from './packs/social.js';
import { frameStyles } from './frames.js';
import { artFinishes, expressions } from './collection-art.js';
import { localize, photoLanguage, phrase } from './language.js';

const accept = 'image/png,image/jpeg,image/webp,image/gif,image/avif';
const presets = [
  ['Instagram post',1080,1080], ['Instagram Story / TikTok',1080,1920], ['YouTube thumbnail',1280,720],
  ['Facebook post',1200,630], ['X post',1600,900], ['Mobile wallpaper',1440,2560], ['Desktop wallpaper',1920,1080]
];
const exportPresets = presets.map(([name,w,h]) => '<option value="' + w + ',' + h + '">' + name + '</option>').join('');
const field = (label, control) => '<label>' + label + control + '</label>';
const number = (key, label, min, max, step = 1) => field(label,
  '<input data-prop="' + key + '" type="number" min="' + min + '" max="' + max + '" step="' + step + '">');
const swatch = (key, label) => field(label, '<input data-prop="' + key + '" type="color">');
const check = (key, label) => field(label, '<input data-prop="' + key + '" type="checkbox">');
const picker = (key, label, list) => field(label, '<select data-prop="' + key + '">' + list.map(([value,name]) =>
  '<option value="' + value + '">' + name + '</option>').join('') + '</select>');
const input = (id, label, value) => field(label, '<input id="ps-' + id + '" type="number" min="64" max="4096" value="' + value + '">');
const button = (id, label) => '<button id="ps-' + id + '" type="button">' + label + '</button>';
const upload = (id, label) => '<label class="upload">' + label + '<input aria-label="' + label + '" id="ps-' + id + '" type="file" accept="' + accept + '"></label>';
const actions = (items) => '<div class="ps-actions">' + items.join('') + '</div>';
const details = (label, body) => '<details><summary>' + label + '</summary>' + body + '</details>';
const propertyDefaults = {
  fit: 'cover',
  crop: 1, cropX: 50, cropY: 50, brightness: 100, contrast: 100, saturation: 100, gray: 0,
  sepia: 0, vignette: 0, leading: 1.15, spacing: 0, blend: 'source-over', tail: 'left', value: 75, variant: 'classic',
  finish: 'ink', expression: 'grin', mask: 'rect'
};
const photoFits = [['contain','Show full photo'],['cover','Fill frame (centered by default)'],['top','Fill frame from top']];
const bubbleShapes = [['speech','Rounded speech'],['oval','Manga oval'],['thought','Thought cloud'],
  ['cloud','Scalloped cloud'],['whisper','Whisper'],['burst','Shout'],['box','Narration box'],
  ['pixel','Arcade pixels'],['caption','Angular caption'],
  ['plaque','Double-border plaque'],['ticket','Notched ticket'],['lower-third','Accent strip'],
  ['deco-label','Deco lozenge'],['leaf-label','Leaf label'],['slash-banner','Slanted banner']];
const hudStyles = [['panel-status','Status card'],['panel-segments','Segmented meter'],['panel-score','Arcade score'],['panel-banner','Alert banner']];
const drawnAssetKinds = new Set(['bubble','frame','shape','effect','hud']);
const defaultBrand = {wordmark:'WZXU76.PRO',colors:['#192238','#9ff1cb','#b08bf3'],styles:[]};
const libraryKey = 'personal-assets';
const brandKey = 'brand-kit';

function readList(key) {
  try {
    const list = JSON.parse(localStorage.getItem('wzxu.photo.' + key));
    if (Array.isArray(list)) return list.filter(value => typeof value === 'string').slice(0, 250);
  } catch {}
  return [];
}

export async function mountPhotoStudio(panel) {
  const query = new URLSearchParams(location.search);
  if (['meme','achievement','headline'].includes(query.get('design'))) {
    query.delete('design');
    query.delete('fresh');
    window.history.replaceState(null,'',location.pathname + '?' + query);
  }
  const language = photoLanguage();
  const t = value => phrase(value, language);
  const slot = 'photo';
  let recovered = false;
  let startupError = false;
  let project = blank();
  try {
    if (!query.has('fresh')) {
      const saved = await recovery(slot);
      if (saved) { project = validate(saved); recovered = true; }
    }
  } catch { startupError = true; }
  const stack = history(project);
  let selected = project.layers.find(item => item.kind === 'image')?.id;
  let selectionIds = new Set(selected ? [selected] : []);
  let guides;
  let draft, message = '', gesture, browserVersion = 0, assetLimit = 36;
  let favorites = readList('favorites'), recent = readList('recent');
  let personalAssets = [], brand = defaultBrand;
  const images = new Map(), pending = new Map();
  const scratch = document.createElement('canvas');
  panel.innerHTML = `
    <div class="intro"><h1>WZXU Creator Studio<span>.</span></h1><p>Creativity for Everyone.</p><p>No experience required. Just imagination.</p></div>
    <div class="ps-toolbar workspace">
      ${actions([upload('photo','Upload photo'),button('undo','Undo'),button('redo','Redo'),button('reset','Reset canvas'),button('preview','Preview'),button('export','Export image'),button('backup','Save editable project'),
        field('Language','<select id="ps-language"><option value="en">English</option><option value="es">Español</option></select>'),button('contrast','High contrast')])}
      ${details('Project options',
        actions([button('new','New project'),button('checkpoint','Save locally'),button('restore','Restore saved project'),
          field('Open project backup','<input id="ps-open" type="file" accept=".json,application/json">')]) +
        '<div class="ps-fields">' +
        field('Saved project','<select id="ps-saved-slot"><option value="1">Slot 1</option><option value="2">Slot 2</option><option value="3">Slot 3</option></select>') +
        field('Canvas preset','<select id="ps-canvas-preset"><option value="">Custom</option>' + exportPresets + '</select>') +
        input('width','Canvas width',1080) + input('height','Canvas height',1080) +
        field('Canvas color','<input type="color" id="ps-background">') + button('dimensions','Apply canvas size') + '</div>')}
    </div>
    <dialog id="ps-export-dialog" class="ps-export-dialog" aria-labelledby="ps-export-title">
      <h2 id="ps-export-title">Export image</h2>
      <div class="ps-fields">
        ${field('File type','<select id="ps-format"><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></select>') +
        field('Quality (%)','<input id="ps-quality" type="number" min="1" max="100" value="92">') +
        field('Output size','<select id="ps-output"><option value="">Canvas size</option><option value="original">Original photo resolution</option><option value="custom">Custom dimensions</option>' + exportPresets + '</select>') +
        '<div id="ps-custom-output" class="ps-fields" hidden>' + input('export-w','Output width',1080) + input('export-h','Output height',1080) + '</div>' +
        field('Image fit','<select id="ps-export-fit"><option value="fit">Fit entire design</option><option value="crop">Crop to fill</option></select>') +
        field('Transparent background','<input type="checkbox" id="ps-transparent">')}
      </div>
      <p class="hint" id="ps-export-size" aria-live="polite"></p>
      <canvas id="ps-export-preview" role="img" aria-label="Export preview"></canvas>
      ${actions([button('save','Download image'),button('close-export','Close')])}
    </dialog>
    <div class="ps-layout">
      <section class="controls ps-library" aria-label="Creative library">
        <details id="ps-library" open><summary>Add to your photo</summary>
          ${actions([button('text','Add text'),upload('custom','Add image layer')])}
          ${field('Search assets','<input id="ps-search" type="search" placeholder="Try stars or speech">')}
          ${field('Search scope','<select id="ps-search-scope"><option value="collection">This collection</option><option value="all">All collections</option></select>')}
          ${field('Collection','<select id="ps-category">' + ['Featured','My assets','Favorites','Recent',...categories].map(item => '<option>' + item + '</option>').join('') + '</select>')}
          ${field('Preview size','<select id="ps-preview-size"><option value="grid">Grid</option><option value="large">Large previews</option></select>')}
          <div id="ps-subcategory-wrap" hidden>${field('Subcategory','<select id="ps-subcategory"></select>')}</div>
          ${field('Asset style','<select id="ps-asset-style"></select>')}
          <p class="hint ps-asset-count" id="ps-asset-count"></p>
          <div class="ps-assets" id="ps-assets"></div>${button('more-assets','Show more')}
          <p class="hint"><a href="./photo/open-art/credits.html">Open artwork credits</a></p>
        </details>
        ${details('Brand kit',
          '<div class="ps-brand">' +
          '<img id="ps-brand-avatar-preview" alt="" hidden>' + upload('brand-avatar','Save brand avatar') +
          actions([button('add-brand-avatar','Add avatar'),button('remove-brand-avatar','Remove avatar')]) +
          field('Brand wordmark','<input id="ps-brand-wordmark" maxlength="80">') +
          button('add-wordmark','Add wordmark') +
          '<div class="ps-fields">' + ['Primary','Accent','Highlight'].map((name,index)=>field(name,
            '<input type="color" id="ps-brand-color-'+index+'">')).join('') + '</div>' +
          actions([button('save-brand','Save brand kit')]) +
          field('Brand color','<select id="ps-apply-color"><option value="0">Primary</option><option value="1">Accent</option><option value="2">Highlight</option></select>') +
          button('brand-color','Apply color to layer') +
          field('Saved text style','<select id="ps-brand-styles"></select>') +
          actions([button('save-brand-style','Save selected text style'),button('add-brand-style','Add text with style'),
            button('remove-brand-style','Remove style')]) + '</div>')}
      </section>
      <section class="workspace ps-stage" aria-label="Photo workspace">
        <div class="ps-actions ps-canvas-tools">
          ${field('Snap to guides','<input id="ps-snap" type="checkbox" checked>')}
          ${field('Align','<select id="ps-align"><option value="">Choose alignment</option><option value="left">Left</option><option value="cx">Horizontal center</option><option value="right">Right</option><option value="top">Top</option><option value="cy">Vertical center</option><option value="bottom">Bottom</option></select>')}
        </div>
        <div class="ps-canvas"><canvas tabindex="0" aria-label="Photo canvas. Use arrow keys to move the selected layer. Use Alt and arrow keys to resize."></canvas></div>
        <p class="hint" id="ps-hint">Upload a photo or add something to the blank canvas.</p>
        <p class="hint" id="ps-status" role="status"></p>
      </section>
      <section class="controls ps-inspector" aria-label="Selected layer">
        <h2>Layers</h2>
        <div id="ps-layers"></div>
        ${actions([button('rename','Rename'),button('group','Group'),button('ungroup','Ungroup'),button('layer-up','Move up'),button('layer-down','Move down')])}
        <h2>Edit selection</h2>
        ${button('save-asset','Save as reusable asset')}
        <div id="ps-properties"></div>
      </section>
    </div>
    <dialog id="ps-name-dialog" class="ps-name-dialog" aria-labelledby="ps-name-title">
      <form method="dialog">
        <h2 id="ps-name-title"></h2>
        ${field('Name','<input id="ps-name-input" required maxlength="100" autofocus>')}
        <div class="ps-actions">
          <button type="submit" value="cancel" formnovalidate>Cancel</button>
          <button type="submit" value="save" class="primary">Save</button>
        </div>
      </form>
    </dialog>`;
  const get = id => panel.querySelector('#ps-' + id);
  const on = (id, event, handler) => get(id).addEventListener(event, handler);
  const canvas = panel.querySelector('.ps-canvas canvas');
  localize(panel,language);
  panel.lang = language;
  get('language').value = language;
  on('language','change',event => {
    try { localStorage.setItem('wzxu.photo.language',event.target.value); }
    catch { announce('Language preference could not be saved.'); return; }
    recovery(slot,active()).then(() => location.reload()).catch(() => announce('Save a project backup before switching languages.'));
  });
  get('contrast').setAttribute('aria-pressed','false');
  on('contrast','click',() => {
    const active = panel.classList.toggle('ps-high-contrast');
    get('contrast').setAttribute('aria-pressed',String(active));
  });
  const active = () => draft || stack.current;
  const selection = () => active().layers.find(item => item.id === selected);
  const selectedLayers = () => active().layers.filter(item => selectionIds.has(item.id));
  const movableLayers = () => selectedLayers().filter(item => !item.hidden && !item.locked);
  const announce = text => { message = text; get('status').textContent = t(text); };
  const run = operation => async (...args) => {
    try { await operation(...args); }
    catch (error) { announce(error.message || 'Something went wrong.'); }
  };
  function askName(title,value,maxLength=100) {
    const dialog=get('name-dialog'), input=get('name-input');
    get('name-title').textContent=t(title);
    dialog.returnValue='';
    input.maxLength=maxLength;
    input.value=value.slice(0,maxLength);
    const answer=new Promise(resolve=>dialog.addEventListener('close',()=>{
      resolve(dialog.returnValue==='save' ? input.value.trim().slice(0,maxLength) : '');
    },{once:true}));
    dialog.showModal();
    input.select();
    return answer;
  }
  const replace = (fields) => ({
    ...active(), layers: active().layers.map(item => item.id === selected ? { ...item, ...fields } : item)
  });
  const paintStack = mountLayerStack(get('layers'),{
    select,
    flag(id,key) {
      const state=stack.current;
      commit({...state,layers:state.layers.map(item => item.id===id ? {...item,[key]:!item[key]} : item)});
    },
    group(id) {
      setSelection(stack.current.layers.filter(item=>item.groupId===id).map(item=>item.id));
    },
    reorder(id,target,above) {
      const state=stack.current;
      if (state.layers.find(item=>item.id===id)?.locked) return;
      const layers=reorderLayer(state.layers,id,target,above);
      if (layers!==state.layers) commit({...state,layers});
    }
  });

  function layerControls() {
    const state=active();
    const layerIds=new Set(state.layers.map(item=>item.id));
    selectionIds=new Set([...selectionIds].filter(id=>layerIds.has(id)));
    if (!selectionIds.has(selected)) selected=[...selectionIds].at(-1);
    const items=selectedLayers(), item=selection();
    const position=state.layers.findIndex(value=>value.id===selected);
    const editable=items.length===1 && !item?.locked;
    get('rename').disabled=!editable;
    get('group').disabled=items.length<2 || items.some(value=>value.locked);
    get('ungroup').disabled=!items.some(value=>value.groupId && !value.locked);
    get('layer-up').disabled=!editable || position>=state.layers.length-1;
    get('layer-down').disabled=!editable || position<1;
    get('align').disabled=!movableLayers().length;
    get('save-asset').disabled=items.length!==1 || !item || (item.kind==='image' && !item.src);
    get('brand-color').disabled=!editable || item.kind==='image';
    get('save-brand-style').disabled=!editable || item.kind!=='text';
    paintStack(state.layers,selectionIds);
  }

  function decode(src) {
    if (images.has(src)) return Promise.resolve(images.get(src));
    if (!pending.has(src)) {
      const image = new Image();
      image.src = src;
      pending.set(src, image.decode().then(() => {
        images.set(src, image);
        return image;
      }).finally(() => pending.delete(src)));
    }
    return pending.get(src);
  }

  async function prepare(state) {
    const sources = new Set(state.layers.filter(item => item.kind === 'image' && item.src).map(item => item.src));
    await Promise.all([...sources].map(decode));
    return sources;
  }

  let frame;
  function paint() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const state = active();
      const scale = Math.min(1, 960 / Math.max(state.width, state.height));
      const preview = get('preview').getAttribute('aria-pressed') === 'true';
      render(canvas, state, images, {
        width: Math.max(1, Math.round(state.width * scale)), height: Math.max(1, Math.round(state.height * scale)),
        selected: preview ? undefined : selected, selectionIds: preview ? undefined : selectionIds,
        guides: preview ? undefined : guides, scratch
      });
      canvas.style.setProperty('--photo-aspect', state.width / state.height);
      canvas.style.setProperty('--photo-ratio', state.width + ' / ' + state.height);
    });
  }

  let paintRevision = 0;
  function refresh() {
    const revision = ++paintRevision;
    const state = active();
    get('undo').disabled = !stack.canUndo;
    get('redo').disabled = !stack.canRedo;
    for (const key of ['width','height','background']) get(key).value = state[key];
    layerControls();
    get('hint').textContent = t(state.layers.length ? 'Drag the layer to move it, the blue corner to resize, or the round handle to rotate.' :
      'Upload a photo or add something to the blank canvas.');
    inspector();
    paint();
    prepare(state).then(sources => {
      if (revision !== paintRevision) return;
      for (const src of images.keys()) if (!sources.has(src)) images.delete(src);
      paint();
    }).catch(() => { if (revision === paintRevision) announce('One or more project photos could not be opened.'); });
  }

  function persist() {
    return recovery(slot, stack.current).catch(() => {
      if (!message) announce('Local recovery is unavailable. Download a project backup to keep your work.');
    });
  }

  function commit(state, updateControls = true) {
    validate(state);
    draft = undefined;
    stack.commit(state);
    const saved = persist();
    if (updateControls) refresh();
    else {
      get('undo').disabled = !stack.canUndo;
      get('redo').disabled = !stack.canRedo;
      paint();
    }
    return saved;
  }

  function setSelection(ids) {
    selectionIds = new Set(ids);
    selected = ids.at(-1);
    layerControls();
    inspector();
    paint();
  }

  function select(id, extend = false) {
    if (!id) return setSelection([]);
    if (!extend) return setSelection([id]);
    const ids = [...selectionIds];
    setSelection(selectionIds.has(id) ? ids.filter(value=>value!==id) : [...ids,id]);
  }

  function insert(kind, name, properties = {}) {
    const state = stack.current;
    const {fullCanvas,...props} = reusableLayer(properties);
    const w = fullCanvas ? state.width : Math.min(props.w || 300, state.width);
    const h = fullCanvas ? state.height : Math.min(props.h || 200, state.height);
    const item = layer(kind, name, {...props,w,h,x:(state.width-w)/2,y:(state.height-h)/2});
    const saved = commit({...state,layers:[...state.layers,item]});
    select(item.id);
    return saved;
  }

  function inspector() {
    const item = selection();
    const container = get('properties');
    if (!item) { container.innerHTML = '<p class="hint">' + t('Select a layer to edit it.') + '</p>'; return; }
    if (selectionIds.size > 1 || item.locked) {
      container.textContent = t(item.locked && selectionIds.size === 1 ? 'Unlock this layer to edit it.' :
        'Multiple layers selected. Move, align, or group them together.');
      return;
    }
    const text = ['text','sticker','bubble','hud'].includes(item.kind);
    const mark = socialMark(item.brandMark);
    const originalArt = item.kind === 'shape' && typeof item.variant === 'string' && item.variant.startsWith('collection-');
    const graphic = originalArt || (item.kind === 'shape' && typeof item.variant === 'string' && item.variant.startsWith('graphic-'));
    const privacy = item.kind === 'privacy';
    const colorable = !['image','text','sticker'].includes(item.kind) && (!privacy || item.variant === 'bar');
    const photoControls = upload('replace','Replace photo') + picker('fit','Photo fit',photoFits) +
      actions([button('flip-x','Flip horizontal'),button('flip-y','Flip vertical')]) +
      field('Photo look','<select id="ps-filter"><option value="">Choose a look</option><option>Original</option><option>Mono</option><option>Vintage</option><option>Vivid</option></select>') +
      details('Photo adjustments', '<div class="ps-fields">' +
        number('crop','Crop zoom',1,4,.05) + number('cropX','Crop position X (%)',0,100) + number('cropY','Crop position Y (%)',0,100) +
        number('brightness','Brightness (%)',0,300) + number('contrast','Contrast (%)',0,300) +
        number('saturation','Saturation (%)',0,300) + number('gray','Grayscale (%)',0,100) +
        number('sepia','Sepia (%)',0,100) + number('vignette','Vignette (%)',0,100) + '</div>');
    container.innerHTML = (text ? field(item.kind === 'sticker' ? 'Symbol' : 'Text','<textarea data-prop="text" maxlength="2000" rows="2"></textarea>') +
      (item.kind === 'sticker' ? '' : '<div class="ps-fields">' + number('size','Text size',6,500) + swatch('ink','Text color') + '</div>') +
      '<div id="ps-layer-font"></div>' : '') +
      (item.kind === 'image' && !mark ? photoControls : '') +
      (mark ? '<p class="hint"><a class="ps-brand-guide" target="_blank" rel="noopener noreferrer"></a></p>' : '') +
      (colorable ? swatch('fill',item.kind === 'frame' ? 'Frame color' : 'Fill color') : '') +
      (graphic ? swatch('ink','Detail color') : '') +
      (originalArt ? picker('finish','Art finish',artFinishes) : '') +
      (originalArt && item.variant.endsWith('face') ? picker('expression','Expression',expressions) : '') +
      (item.kind === 'bubble' ? picker('variant','Bubble shape',bubbleShapes) +
        '<div class="ps-fields">' + number('weight','Border thickness',0,100) + swatch('stroke','Border color') + '</div>' +
        picker('tail','Tail',[['left','Left'],['right','Right'],['none','None']]) : '') +
      (item.kind === 'frame'
        ? picker('variant','Frame style',frameStyles.filter(([name]) => name !== 'Minimal frame').map(([name,id]) => [id,name])) +
          swatch('stroke','Detail color') + number('weight','Frame thickness',0,100)
        : '') +
      (item.kind === 'hud' ? number('value','Meter or score value',0,100) + swatch('stroke','Accent color') +
        (item.variant?.startsWith('panel-') ? picker('variant','Overlay style',hudStyles) : '') : '') +
      (item.kind === 'effect' ? swatch('stroke','Detail color') + number('opacity','Opacity',0,1,.05) : '') +
      (privacy ? picker('mask','Mask shape',[['rect','Rectangle'],['ellipse','Oval']]) : '') +
      '<div class="ps-fields">' + number('w','Width',1,8192) + number('h','Height',1,8192) + number('angle','Rotation (°)',-360,360) + '</div>' +
      actions([button('duplicate','Duplicate'),button('delete','Delete')]) +
      details('More options', '<div class="ps-fields">' +
        number('x','Position X',-8192,8192) + number('y','Position Y',-8192,8192) +
        (privacy ? '' : (item.kind === 'effect' ? '' : number('opacity','Opacity',0,1,.05)) +
          picker('blend','Blend mode',[['source-over','Normal'],['multiply','Multiply'],['screen','Screen'],['overlay','Overlay']])) +
        (['shape','hud','text'].includes(item.kind) ? number('weight','Border / outline width',0,100) +
          (item.kind === 'hud' ? '' : swatch('stroke','Outline color')) : '') +
        (text ? picker('align','Alignment',[['left','Left'],['center','Center'],['right','Right']]) +
          number('spacing','Letter spacing',-5,40,.5) + number('leading','Line spacing',.7,3,.05) +
          check('bold','Bold') + check('italic','Italic') + check('outline','Text outline') + check('shadow','Shadow') : '') +
        '</div>' + actions([button('lower','Move back'),button('raise','Move forward')]));
    localize(container,language);
    if (text) {
      mountFontPicker(get('layer-font'),t('Font'),run(key => {
        if (selection()?.font !== key) commit(replace({font:key}),false);
      }),item.font ?? 'sans');
    }
    if (mark) {
      const link=container.querySelector('.ps-brand-guide');
      link.href=mark.guidelines;
      link.textContent=t('Official brand guidelines');
    }
    for (const element of container.querySelectorAll('[data-prop]')) {
      const value = item[element.dataset.prop] ?? propertyDefaults[element.dataset.prop];
      if (element.type === 'checkbox') element.checked = Boolean(value);
      else element.value = value ?? '';
    }
    const syncPhotoCrop = () => {
      const fit = selection()?.fit ?? 'cover';
      for (const element of container.querySelectorAll('[data-prop="crop"],[data-prop="cropX"],[data-prop="cropY"]')) {
        element.disabled = fit === 'contain' || (fit === 'top' && element.dataset.prop === 'cropY');
      }
    };
    if (item.kind === 'image' && !mark) {
      syncPhotoCrop();
      container.querySelector('[data-prop="fit"]').addEventListener('change',syncPhotoCrop);
    }
    on('duplicate','click',run(() => {
      const state = stack.current;
      const copy = {...reusableLayer(selection()), name:item.name,id: crypto.randomUUID(), x: Math.min(8192,item.x+18), y: Math.min(8192,item.y+18)};
      commit({...state,layers:[...state.layers,copy]});
      select(copy.id);
    }));
    on('delete','click',remove);
    for (const [id, offset] of [['lower',-1],['raise',1]]) {
      on(id,'click',() => {
        const layers = [...stack.current.layers];
        const index = layers.findIndex(value => value.id === selected), next = index + offset;
        if (next < 0 || next >= layers.length) return;
        [layers[index],layers[next]] = [layers[next],layers[index]];
        commit({...stack.current,layers});
        get(id).closest('details').open = true;
        get(id).focus();
      });
    }
    if (item.kind === 'image' && !mark) {
      on('replace','change',run(event => usePhoto(event.target.files[0], 'replace', item.id)));
      on('flip-x','click',() => commit(replace({flipX:!selection().flipX}),false));
      on('flip-y','click',() => commit(replace({flipY:!selection().flipY}),false));
      on('filter','change',event => {
        const looks = {Original:{}, Mono:{gray:100}, Vintage:{sepia:70,contrast:90,vignette:40}, Vivid:{saturation:155,contrast:115}};
        if (Object.hasOwn(looks,event.target.value)) {
          commit(replace({gray:0,sepia:0,brightness:100,contrast:100,saturation:100,vignette:0,...looks[event.target.value]}));
        }
      });
    }
  }

  function readProperty(element) {
    if (!element.dataset.prop || !element.validity.valid || (element.type === 'number' && !element.value)) return;
    const value = element.type === 'checkbox' ? element.checked : element.type === 'number' ? Number(element.value) : element.value;
    if (selection()?.[element.dataset.prop] === value) return;
    draft = replace({[element.dataset.prop]:value});
    paint();
  }
  get('properties').addEventListener('input',event => {
    readProperty(event.target);
  });
  get('properties').addEventListener('change', run(event => {
    if (!event.target.dataset.prop || gesture) return;
    readProperty(event.target);
    if (draft) commit(draft,false);
  }));
  get('properties').addEventListener('focusout',run(event => {
    const element=event.target;
    if (!element.dataset.prop || gesture) return;
    if (!element.validity.valid || (element.type==='number' && !element.value)) {
      element.value=selection()?.[element.dataset.prop] ?? propertyDefaults[element.dataset.prop] ?? '';
      return;
    }
    readProperty(element);
    if (draft) commit(draft,false);
  }));

  function remove() {
    if (!selection()) return;
    commit({...stack.current,layers:stack.current.layers.filter(item => !selectionIds.has(item.id) || item.locked)});
  }

  async function usePhoto(file, mode, targetId) {
    if (!file) return;
    announce('Opening photo…');
    const photo = await readPhoto(file);
    await decode(photo.src);
    const state = stack.current;
    const target = state.layers.find(item => item.id === targetId) ||
      (mode === 'primary' ? state.layers.find(item => item.kind === 'image' && !item.src) : null);
    if (target) {
      if (target.locked) throw new Error('Unlock this layer to edit it.');
      await commit({...state,layers:state.layers.map(item => item.id === target.id ? {...item, src:photo.src} : item)});
      select(target.id);
    } else if (mode === 'replace') {
      throw new Error('That layer is no longer in this project.');
    } else if (!state.layers.length && mode === 'primary') {
      const item = layer('image','Photo',{...photo,x:0,y:0,fit:'contain'});
      await commit({...state,width:Math.max(64,photo.w),height:Math.max(64,photo.h),layers:[item]});
      select(item.id);
    } else {
      const scale = Math.min(1,state.width / photo.w,state.height / photo.h);
      await insert('image','Photo',{...photo,w:photo.w*scale,h:photo.h*scale,fit:'contain'});
    }
    announce('Photo added.');
  }

  const saveList = (key,list) => {
    try { localStorage.setItem('wzxu.photo.' + key,JSON.stringify(list)); } catch {}
  };
  async function updateAssets(reset = false) {
    if (reset) assetLimit = 36;
    const version = ++browserVersion;
    const category = get('category').value;
    const query = get('search').value;
    const scope = get('search-scope').value;
    const words = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
    const own = personalAssets
      .filter(asset=>words.every(word=>asset.name.toLowerCase().includes(word)))
      .map(asset=>({...asset,subcategory:'Saved assets',personal:true}));
    const globalSearch = words.length > 0 && scope === 'all';
    let list = category === 'My assets' && !globalSearch ? own : await findAssets(category,query,favorites,recent,{scope});
    if (globalSearch) list = [...own,...list];
    if (version !== browserVersion) return;
    get('assets').classList.toggle('ps-assets-business',category === 'Business' && !words.length);
    const subcategories = [...new Set(list.map(item => item.subcategory).filter(Boolean))];
    const subcategory = get('subcategory');
    const previous = reset ? '' : subcategory.value;
    get('subcategory-wrap').hidden = subcategories.length < 2 || !categories.includes(get('category').value) || Boolean(get('search').value);
    subcategory.replaceChildren(new Option(t('All subcategories'),''),...subcategories.map(name => new Option(t(name),name)));
    subcategory.value = subcategories.includes(previous) ? previous : '';
    if (!get('subcategory-wrap').hidden && subcategory.value) list = list.filter(item => item.subcategory === subcategory.value);
    const style = get('asset-style');
    const previousStyle = style.value;
    const styles = [...new Set(list.map(item => item.style).filter(Boolean))].sort();
    style.replaceChildren(new Option(t('All styles'),''),...styles.map(name => new Option(t(name),name)));
    style.value = styles.includes(previousStyle) ? previousStyle : '';
    style.disabled = !styles.length;
    if (style.value) list = list.filter(item => item.style === style.value);
    get('asset-count').textContent = list.length ? list.length + ' ' + t(list.length === 1 ? 'asset' : 'assets') : '';
    get('more-assets').hidden = list.length <= assetLimit;
    get('assets').replaceChildren();
    if (!list.length) {
      get('assets').textContent = t('No assets found.');
      return;
    }
    for (const asset of list.slice(0,assetLimit)) {
      const tile = document.createElement('div'), add = document.createElement('button'), star = document.createElement('button');
      const mark = socialMark(asset.props?.brandMark);
      const photoThumb = asset.personal && asset.props.kind==='image' ? asset.props.src : undefined;
      const drawn = !asset.thumbnail && !photoThumb && (drawnAssetKinds.has(asset.props?.kind) || asset.personal);
      const icon = document.createElement(drawn ? 'canvas' : asset.thumbnail || photoThumb ? 'img' : 'span');
      if (drawn) {
        const {kind,w=300,h=200,size=48,weight=3,...props} = asset.props;
        const full = ['frame','effect'].includes(kind);
        const scale = Math.min(164/w,104/h);
        const width = full ? 170 : w*scale, height = full ? 108 : h*scale;
        const sample = layer(kind,asset.name,{...props,w:width,h:height,x:(180-width)/2,y:(118-height)/2,
          size:Math.max(8,size*scale),weight:weight*scale});
        render(icon,{width:180,height:118,background:kind === 'effect' ? '#444d67' : '#606b80',layers:[sample]},
          images,{width:180,height:118,scratch});
        icon.setAttribute('aria-hidden','true');
      } else if (asset.thumbnail || photoThumb) {
        icon.src = photoThumb || new URL(asset.thumbnail,import.meta.url).href;
        icon.alt = '';
        icon.loading = 'lazy';
        icon.decoding = 'async';
        if (mark) {
          icon.classList.add('ps-social-thumbnail');
          icon.classList.toggle('is-light',mark.light);
        }
      } else {
        icon.textContent = asset.glyph;
        icon.setAttribute('aria-hidden','true');
      }
      add.append(icon,document.createTextNode(asset.name));
      add.addEventListener('click',run(async () => {
        if (asset.source) {
          const url = new URL(asset.source,import.meta.url);
          if (url.origin !== location.origin) throw new Error('This asset is unavailable.');
          const response = await fetch(url);
          if (!response.ok) throw new Error('This asset is unavailable.');
          if (mark) {
            const png=await response.blob();
            if (png.type!=='image/png') throw new Error('This logo is unavailable.');
            const src=await new Promise((resolve,reject)=>{
              const reader=new FileReader();
              reader.onload=()=>resolve(reader.result);
              reader.onerror=()=>reject(reader.error);
              reader.readAsDataURL(png);
            });
            const image=await decode(src);
            const scale=Math.min(1,200/Math.max(image.width,image.height));
            insert('image',asset.name,{src,w:image.width*scale,h:image.height*scale,fit:'contain',brandMark:mark.id});
          } else {
            const photo = await readPhoto(await response.blob());
            await decode(photo.src);
            const scale = Math.min(1,320/Math.max(photo.w,photo.h));
            insert('image',asset.name,{...photo,w:photo.w*scale,h:photo.h*scale});
          }
        } else {
          const {kind,...props} = asset.props;
          insert(kind,asset.name,props);
        }
        if (!asset.personal) {
          recent = [asset.id,...recent.filter(id => id !== asset.id)].slice(0,30);
          saveList('recent',recent);
        }
        announce(asset.name + ' added.');
      }));
      const syncStar = () => {
        const favorite = favorites.includes(asset.id);
        star.textContent = favorite ? '★' : '☆';
        star.setAttribute('aria-pressed',String(favorite));
      };
      if (asset.personal) {
        star.textContent='×';
        star.setAttribute('aria-label','Remove saved asset '+asset.name);
        star.addEventListener('click',run(async ()=>{
          if (!confirm(t('Remove this reusable asset?'))) return;
          personalAssets=await updateRecovery(libraryKey,stored=>(stored ?? []).filter(item=>item.id!==asset.id));
          await updateAssets();
        }));
      } else {
        star.setAttribute('aria-label','Favorite ' + asset.name);
        star.addEventListener('click',() => {
          favorites = favorites.includes(asset.id) ? favorites.filter(id => id !== asset.id) : [asset.id,...favorites].slice(0,250);
          saveList('favorites',favorites);
          syncStar();
        });
        syncStar();
      }
      tile.append(add,star);
      get('assets').append(tile);
    }
  }

  function showBrand() {
    get('brand-wordmark').value=brand.wordmark;
    for (const [index,value] of brand.colors.entries()) get('brand-color-'+index).value=value;
    const preview=get('brand-avatar-preview');
    preview.hidden=!brand.avatar;
    if (brand.avatar) preview.src=brand.avatar.src;
    else preview.removeAttribute('src');
    get('add-brand-avatar').disabled=!brand.avatar;
    get('remove-brand-avatar').disabled=!brand.avatar;
    const list=get('brand-styles'), selectedStyle=list.value;
    list.replaceChildren(new Option(t('Choose a text style'),''),...brand.styles.map(item=>new Option(item.name,item.id)));
    if (brand.styles.some(item=>item.id===selectedStyle)) list.value=selectedStyle;
    showBrandStyleActions();
  }

  function showBrandStyleActions() {
    get('add-brand-style').disabled=!get('brand-styles').value;
    get('remove-brand-style').disabled=!get('brand-styles').value;
  }

  async function changeBrand(update) {
    brand=await updateRecovery(brandKey,stored=>update({...defaultBrand,...stored}));
    showBrand();
  }

  on('save-asset','click',run(async () => {
    const item=selection();
    if (!item || selectionIds.size!==1) return;
    const name=await askName('Name this reusable asset',item.name);
    if (!name) return;
    const props=reusableLayer(item);
    if (item.kind==='frame' && item.x===0 && item.y===0 && item.w===active().width && item.h===active().height) props.fullCanvas=true;
    personalAssets=await updateRecovery(libraryKey,stored=>{
      if ((stored?.length ?? 0)>=100) throw new Error('My assets holds up to 100 items. Remove an item to save another.');
      return [{id:crypto.randomUUID(),name,props},...stored ?? []];
    });
    get('category').value='My assets';
    get('search').value='';
    await updateAssets(true);
    announce('Reusable asset saved.');
  }));
  on('preview-size','change',event=>get('assets').classList.toggle('ps-assets-large',event.target.value==='large'));
  on('save-brand','click',run(async () => {
    const wordmark=get('brand-wordmark').value.trim();
    const colors=brand.colors.map((value,index)=>get('brand-color-'+index).value);
    await changeBrand(stored=>({...stored,wordmark,colors}));
    announce('Brand kit saved.');
  }));
  on('brand-avatar','change',run(async event => {
    const file=event.target.files[0];
    event.target.value='';
    if (!file) return;
    const avatar=await readPhoto(file);
    await changeBrand(stored=>({...stored,avatar}));
    announce('Brand avatar saved.');
  }));
  on('add-brand-avatar','click',run(() => {
    if (!brand.avatar) return;
    const scale=Math.min(1,420/Math.max(brand.avatar.w,brand.avatar.h));
    insert('image','Brand avatar',{...brand.avatar,w:brand.avatar.w*scale,h:brand.avatar.h*scale,fit:'contain'});
  }));
  on('remove-brand-avatar','click',run(async () => {
    await changeBrand(stored=>({...stored,avatar:undefined}));
    announce('Brand avatar removed.');
  }));
  on('add-wordmark','click',run(() => {
    const text=get('brand-wordmark').value.trim();
    if (!text) return;
    const state=stack.current;
    insert('text','Brand wordmark',{text,font:'condensed',bold:true,ink:get('brand-color-0').value,
      w:Math.round(state.width*.8),h:130,size:84});
  }));
  on('brand-color','click',() => {
    const item=selection();
    if (!item || item.locked || selectionIds.size!==1 || item.kind==='image') return;
    const color=get('brand-color-'+get('apply-color').value).value;
    const key=['text','sticker','hud'].includes(item.kind) ? 'ink' : 'fill';
    commit(replace({[key]:color}));
  });
  on('brand-styles','change',showBrandStyleActions);
  on('save-brand-style','click',run(async () => {
    const item=selection();
    if (item?.kind!=='text' || selectionIds.size!==1) return;
    const name=await askName('Name this text style',item.name,60);
    if (!name) return;
    const style={};
    for (const key of ['size','ink','font','bold','italic','spacing','leading','align','stroke','weight','outline','shadow']) style[key]=item[key];
    const id=crypto.randomUUID();
    await changeBrand(stored=>({...stored,styles:[{id,name,style},...stored.styles].slice(0,24)}));
    get('brand-styles').value=id;
    showBrandStyleActions();
    announce('Text style saved.');
  }));
  on('add-brand-style','click',run(() => {
    const style=brand.styles.find(item=>item.id===get('brand-styles').value);
    if (style) insert('text',style.name,{w:440,h:115,text:'Your text',...style.style});
  }));
  on('remove-brand-style','click',run(async () => {
    const id=get('brand-styles').value;
    await changeBrand(stored=>({...stored,styles:stored.styles.filter(item=>item.id!==id)}));
  }));

  const point = event => {
    const rect = canvas.getBoundingClientRect(), state = active();
    return {x:(event.clientX-rect.left)*state.width/rect.width,y:(event.clientY-rect.top)*state.height/rect.height};
  };
  const pointers = new Map();
  function handleAt(position) {
    const item = selection();
    if (!item || item.locked || item.hidden || selectionIds.size !== 1 || get('preview').getAttribute('aria-pressed') === 'true') return;
    const [x,y] = localPoint(item,position.x,position.y);
    const state = active();
    const unit = state.width / canvas.getBoundingClientRect().width;
    const turnY = rotationHandle(item,state.width,state.height,unit);
    if (Math.hypot(x - item.w / 2,y - turnY) <= 13 * unit) return 'rotate';
    if (Math.abs(x-item.w) <= 14 * unit && Math.abs(y-item.h) <= 14 * unit) return 'resize';
  }
  const bearing = (item,position) => Math.atan2(position.y-item.y-item.h/2,position.x-item.x-item.w/2);
  const handleCursor = {resize:'nwse-resize',rotate:'crosshair'};
  function anchor() {
    const [a,b] = pointers.values();
    return b ? {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(b.x-a.x,b.y-a.y),angle:Math.atan2(b.y-a.y,b.x-a.x)} : a;
  }
  const rebase = () => { gesture = {item:selection(), items:movableLayers(),start:anchor()}; };
  canvas.addEventListener('pointerdown',event => {
    if (event.button !== 0 || pointers.size >= 2 || gesture?.handle || get('preview').getAttribute('aria-pressed') === 'true') return;
    const position = point(event);
    canvas.focus({preventScroll:true});
    const handle = !pointers.size && handleAt(position);
    if (handle) {
      const item = selection();
      pointers.set(event.pointerId,position);
      canvas.setPointerCapture(event.pointerId);
      gesture = {item,handle,start:handle === 'rotate' ? bearing(item,position) : localPoint(item,position.x,position.y)};
      canvas.style.cursor = handleCursor[handle];
      return;
    }
    if (!pointers.size) {
      const hit = [...active().layers].reverse().find(item => {
        const [x,y] = localPoint(item,position.x,position.y);
        if (item.hidden || item.locked || x < 0 || y < 0 || x > item.w || y > item.h || item.kind === 'effect') return false;
        return item.kind !== 'frame' || Math.min(x,y,item.w-x,item.h-y) <= Math.max(12,item.weight);
      });
      if (!hit) { if (!event.shiftKey) select(undefined); return; }
      if (event.shiftKey) select(hit.id,true);
      else if (hit.groupId && (selectionIds.size === 1 || !selectionIds.has(hit.id))) {
        setSelection(active().layers.filter(item=>item.groupId===hit.groupId).map(item=>item.id));
      } else if (!selectionIds.has(hit.id)) select(hit.id);
      if (!movableLayers().length || !selectionIds.has(hit.id)) return;
    }
    pointers.set(event.pointerId,position);
    canvas.setPointerCapture(event.pointerId);
    rebase();
  });
  canvas.addEventListener('pointermove',event => {
    if (!gesture) canvas.style.cursor = handleCursor[handleAt(point(event))] || '';
    if (!gesture || !pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId,point(event));
    const current = anchor(), {item,start} = gesture;
    if (gesture.handle === 'rotate') {
      draft = replace({angle:angleFromDrag(item.angle,start,bearing(item,current),event.shiftKey)});
      paint();
      return;
    }
    if (gesture.handle === 'resize') {
      const [x,y] = localPoint(item,current.x,current.y);
      draft = replace(resizeFromCorner(item,x-start[0],y-start[1],event.shiftKey));
      paint();
      return;
    }
    const {items} = gesture;
    if (pointers.size === 1 || items.length > 1) {
      const dx=current.x-start.x, dy=current.y-start.y;
      const state=active();
      const movement=get('snap').checked && !event.altKey
        ? snapMovement(state,items,dx,dy,7*state.width/canvas.getBoundingClientRect().width,selectionIds)
        : {dx,dy};
      const next=new Map(items.map(item=>[item.id,moveLayer(item,movement.dx,movement.dy)]));
      guides=movement.guides;
      draft={...state,layers:state.layers.map(item=>next.get(item.id) ?? item)};
      paint();
      return;
    }
    guides = undefined;
    const ratio = start.d && current.d ? current.d / start.d : 1;
    const w = clamp(item.w * ratio,1,8192), h = clamp(item.h * ratio,1,8192);
    const angle = (item.angle + ((current.angle ?? 0) - (start.angle ?? 0)) * 180 / Math.PI) % 360;
    draft = replace({
      x:clamp(item.x + current.x - start.x + (item.w-w)/2,-8192,8192),
      y:clamp(item.y + current.y - start.y + (item.h-h)/2,-8192,8192),w,h,angle
    });
    paint();
  });
  function finishPointer(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (pointers.size) { rebase(); return; }
    gesture = undefined;
    guides = undefined;
    canvas.style.cursor = '';
    if (draft) commit(draft);
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,finishPointer);
  canvas.addEventListener('dragover',event => event.preventDefault());
  canvas.addEventListener('drop',run(event => {
    event.preventDefault();
    return usePhoto(event.dataTransfer.files[0],'primary');
  }));
  canvas.addEventListener('keydown',event => {
    const item = selection();
    if (!item || !movableLayers().length || get('preview').getAttribute('aria-pressed') === 'true') return;
    if (event.key === 'Delete') { event.preventDefault(); remove(); return; }
    const direction = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if (!Array.isArray(direction)) return;
    event.preventDefault();
    const step = event.shiftKey ? 10 : 1;
    const dx = direction[0]*step, dy = direction[1]*step;
    if (event.altKey && selectionIds.size === 1) {
      commit(replace(resizeFromCorner(item,dx,dy)));
      return;
    }
    const state=stack.current;
    commit({...state,layers:state.layers.map(layer=>selectionIds.has(layer.id) && !layer.hidden && !layer.locked ? moveLayer(layer,dx,dy) : layer)});
  });

  const setPhotoInput = (id, mode) => on(id,'change',run(event => {
    const file = event.target.files[0];
    event.target.value = '';
    return usePhoto(file,mode);
  }));
  setPhotoInput('photo','primary');
  setPhotoInput('custom','insert');
  on('text','click',run(() => insert('text','Text',{text:'Your text',bold:true,w:440,h:115,size:56})));
  on('rename','click',run(async () => {
    const item=selection();
    if (!item || item.locked) return;
    const name=await askName('Layer name',item.name);
    if (name) commit(replace({name}));
  }));
  on('group','click',run(async () => {
    const name=await askName('Group name',t('Group'));
    if (!name) return;
    const state=stack.current, groupId=crypto.randomUUID();
    commit({...state,layers:state.layers.map(item=>selectionIds.has(item.id) ? {...item,groupId,groupName:name} : item)});
  }));
  on('ungroup','click',() => {
    const ids=new Set(selectedLayers().filter(item=>item.groupId && !item.locked).map(item=>item.groupId));
    const state=stack.current;
    commit({...state,layers:state.layers.map(item=>ids.has(item.groupId) ? {...item,groupId:undefined,groupName:undefined} : item)});
  });
  for (const [control,offset] of [['layer-up',1],['layer-down',-1]]) {
    on(control,'click',() => {
      const state=stack.current;
      const at=state.layers.findIndex(item=>item.id===selected), target=state.layers[at+offset];
      if (target) paintStackReorder(target.id,offset>0);
    });
  }
  function paintStackReorder(target,above) {
    const state=stack.current;
    const layers=reorderLayer(state.layers,selected,target,above);
    if (layers!==state.layers) commit({...state,layers});
  }
  on('align','change',event => {
    if (!event.target.value) return;
    commit(alignLayers(stack.current,selectionIds,event.target.value));
    event.target.value='';
  });
  const travel = direction => { draft = undefined; stack[direction](); refresh(); persist(); };
  on('undo','click',() => travel('undo'));
  on('redo','click',() => travel('redo'));
  panel.addEventListener('keydown',event => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.target.matches('input,textarea,select')) return;
    if (event.key.toLowerCase() === 'z' || event.key.toLowerCase() === 'y') {
      event.preventDefault();
      travel(event.shiftKey || event.key.toLowerCase() === 'y' ? 'redo' : 'undo');
    }
  });
  get('preview').setAttribute('aria-pressed','false');
  on('preview','click',() => {
    const enabled = get('preview').getAttribute('aria-pressed') !== 'true';
    get('preview').setAttribute('aria-pressed',String(enabled));
    get('preview').textContent = t(enabled ? 'Exit preview' : 'Preview');
    paint();
  });
  on('search','input',() => updateAssets(true));
  on('category','change',() => updateAssets(true));
  on('search-scope','change',() => updateAssets(true));
  on('subcategory','change',() => { assetLimit = 36; updateAssets(); });
  on('asset-style','change',() => { assetLimit = 36; updateAssets(); });
  on('more-assets','click',() => { assetLimit+=36; updateAssets(); });
  on('canvas-preset','change', event => {
    if (!event.target.value) return;
    [get('width').value,get('height').value] = event.target.value.split(',');
  });
  const dimension = id => {
    const value = get(id).valueAsNumber;
    if (!Number.isInteger(value) || value < 64 || value > maxSide) throw new Error('Enter dimensions from 64 to 4096 pixels.');
    return value;
  };
  on('dimensions','click',run(() => {
    const state = stack.current, width = dimension('width'), height = dimension('height');
    const sx = width/state.width, sy = height/state.height;
    const layers = state.layers.map(item => ({...item,x:clamp(item.x*sx,-8192,8192),y:clamp(item.y*sy,-8192,8192),
      w:clamp(item.w*sx,1,8192),h:clamp(item.h*sy,1,8192),
      size:item.kind === 'sticker' ? item.size : clamp(item.size*Math.min(sx,sy),6,500)}));
    commit({...state,width,height,layers});
  }));
  on('background','change',event => commit({...stack.current,background:event.target.value}));
  on('reset','click',() => {
    if (!confirm(t('Clear all layers and restore the default canvas? You can undo this.'))) return;
    selected = undefined;
    selectionIds.clear();
    get('canvas-preset').value = '';
    commit(blank());
    announce('Canvas cleared.');
  });
  on('new','click',() => {
    if (stack.current.layers.length && !confirm('Start a new project? You can undo this change.')) return;
    selected = undefined;
    selectionIds.clear();
    commit(blank());
    announce('New project started.');
  });
  on('backup','click',() => download(new Blob([JSON.stringify(active())],{type:'application/json'}),'wzxu-photo-project.json'));
  const checkpoints = ['1','2','3'];
  function checkpointKey(id) { return slot + '-saved-' + id; }
  async function listCheckpoints() {
    const entries = await Promise.all(checkpoints.map(async id => ({id,entry:await recovery(checkpointKey(id))})));
    const picker = get('saved-slot'), current = picker.value;
    const date = new Intl.DateTimeFormat(language,{dateStyle:'short',timeStyle:'short'});
    picker.replaceChildren(...entries.map(({id,entry}) => new Option(
      t('Slot') + ' ' + id + (entry?.savedAt ? ' · ' + date.format(entry.savedAt) : ''),id)));
    picker.value = current;
  }
  on('checkpoint','click',run(async () => {
    const id = get('saved-slot').value;
    await recovery(checkpointKey(id), {project:active(),savedAt:Date.now()});
    await listCheckpoints();
    announce('Project saved on this device.');
  }));
  on('restore','click',run(async () => {
    const id = get('saved-slot').value;
    const saved = (await recovery(checkpointKey(id)))?.project || (id === '1' && await recovery(slot + '-saved'));
    if (!saved) throw new Error('No locally saved project. You can open a project backup.');
    const state = validate(saved);
    await prepare(state);
    selected = undefined;
    selectionIds.clear();
    commit(state);
    announce('Saved project restored.');
  }));
  on('open','change',run(async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 100 * 1024 ** 2) throw new Error('Choose a project backup under 100 MB.');
    let state;
    try { state = validate(JSON.parse(await file.text())); await prepare(state); }
    catch { throw new Error('This file could not be opened as a WZXU project.'); }
    selected = undefined;
    selectionIds.clear();
    commit(state);
    announce('Project opened.');
  }));
  function exportSettings(state) {
    const option = get('output').value;
    const original = state.layers.find(item => item.kind === 'image' && item.src);
    let [width,height] = [state.width,state.height];
    if (option === 'custom') [width,height] = [dimension('export-w'),dimension('export-h')];
    else if (option === 'original' && original && images.has(original.src)) {
      const image = images.get(original.src);
      const scale = Math.min(image.width/state.width,image.height/state.height);
      [width,height] = [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
    } else if (option.includes(',')) [width,height] = option.split(',').map(Number);
    const format = get('format').value;
    return {width,height,format,exportFit:get('export-fit').value,
      transparent:format !== 'image/jpeg' && get('transparent').checked};
  }

  const exportDialog = get('export-dialog');
  function paintExportPreview() {
    const state = active(), settings = exportSettings(state);
    get('custom-output').hidden = get('output').value !== 'custom';
    get('transparent').disabled = settings.format === 'image/jpeg';
    const {width,height,exportFit} = settings;
    const {x,y} = exportPlacement(state,width,height,exportFit);
    const note = Math.abs(x) < .5 && Math.abs(y) < .5 ? '' : ' · ' +
      t(exportFit === 'crop' ? 'Edges will be cropped' : 'Full design with padding');
    get('export-size').textContent = width + ' × ' + height + ' px' + note;
    const scale = Math.min(1,440/width,370/height);
    render(get('export-preview'),state,images,{...settings,width:Math.max(1,Math.round(width*scale)),
      height:Math.max(1,Math.round(height*scale)),scratch});
  }
  on('export','click',run(async () => {
    if (!exportDialog.open) exportDialog.showModal();
    paintExportPreview();
    await prepare(active());
    if (exportDialog.open) paintExportPreview();
  }));
  on('close-export','click',() => exportDialog.close());
  for (const id of ['output','format','export-fit','transparent','export-w','export-h']) {
    on(id,'input',paintExportPreview);
  }
  on('save','click',run(async () => {
    get('save').disabled = true;
    try {
      const state = active();
      await prepare(state);
      const settings = exportSettings(state);
      const {format} = settings;
      const output = document.createElement('canvas');
      render(output,state,images,{...settings,scratch:document.createElement('canvas')});
      const quality = clamp(get('quality').valueAsNumber || 92,1,100)/100;
      const blob = await new Promise(resolve => output.toBlob(resolve,format,quality));
      if (!blob || blob.type !== format) throw new Error('This browser could not save that format. Try PNG.');
      download(blob,'wzxu-' + slot + '.' + format.split('/')[1].replace('jpeg','jpg'));
      exportDialog.close();
      announce('Photo saved.');
    } finally { get('save').disabled = false; }
  }));
  listCheckpoints().catch(() => {});
  showBrand();
  recovery(brandKey).then(stored => { if (stored) { brand={...defaultBrand,...stored}; showBrand(); } }).catch(() => {});
  recovery(libraryKey).then(stored => { if (Array.isArray(stored)) { personalAssets=stored; updateAssets(); } }).catch(() => {});
  refresh();
  updateAssets();
  if (recovered) announce('Recovered your last project.');
  else if (startupError) announce('Local recovery could not be opened. You can still edit and download a project backup.');
  else if (query.has('fresh')) {
    try {
      await recovery(slot, stack.current);
      query.delete('fresh');
      window.history.replaceState(null, '', location.pathname + '?' + query);
    } catch {
      announce('Local recovery is unavailable. Download a project backup to keep your work.');
    }
  }
}
