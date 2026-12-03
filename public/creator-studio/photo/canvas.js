import { fonts } from '../font-picker.js';
import { clamp } from './project.js';
import { drawFrame } from './frames.js';
import { drawGraphic } from './graphics.js';
import { drawBusinessArt } from './business-art.js';
import { drawCollectionArt } from './collection-art.js';
import { selectionBounds } from './layers.js';

export function localPoint(item, x, y) {
  const angle = -item.angle * Math.PI / 180;
  const dx = x - item.x - item.w / 2, dy = y - item.y - item.h / 2;
  return [dx * Math.cos(angle) - dy * Math.sin(angle) + item.w / 2,
    dx * Math.sin(angle) + dy * Math.cos(angle) + item.h / 2];
}

export function rotationHandle(item, canvasWidth, canvasHeight, unit) {
  const distance = item.h / 2 + 25 * unit;
  const angle = item.angle * Math.PI / 180;
  const x = item.x + item.w / 2 + distance * Math.sin(angle);
  const y = item.y + item.h / 2 - distance * Math.cos(angle);
  const margin = 10 * unit;
  if (x >= margin && x <= canvasWidth - margin && y >= margin && y <= canvasHeight - margin) {
    return -25 * unit;
  }
  return Math.min(20 * unit,item.h / 3);
}

export function angleFromDrag(angle, start, end, snap = false) {
  const delta = (end - start) * 180 / Math.PI;
  const step = snap ? 15 : 1;
  const rounded = Math.round((angle + delta) / step) * step;
  return ((rounded + 180) % 360 + 360) % 360 - 180;
}

export function resizeFromCorner(item, dx, dy, lockAspect = false) {
  if (lockAspect) {
    const scale = clamp(1 + (dx * item.w + dy * item.h) / (item.w ** 2 + item.h ** 2),
      Math.max(1 / item.w,1 / item.h),Math.min(8192 / item.w,8192 / item.h));
    dx = item.w * (scale - 1);
    dy = item.h * (scale - 1);
  }
  const w = clamp(item.w + dx,1,8192), h = clamp(item.h + dy,1,8192);
  const a = item.angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const dw = w - item.w, dh = h - item.h;
  return {w,h,
    x:clamp(item.x + (dw * c - dh * s - dw) / 2,-8192,8192),
    y:clamp(item.y + (dw * s + dh * c - dh) / 2,-8192,8192)};
}

function outline(ctx, item) {
  ctx.fillStyle = item.fill;
  ctx.fill();
  if (item.weight > 0) {
    ctx.lineWidth = item.weight;
    ctx.strokeStyle = item.stroke;
    ctx.stroke();
  }
}

function polygon(ctx, w, h, points, inner = 1) {
  for (let i = 0; i < points; i++) {
    const angle = i * Math.PI * 2 / points - Math.PI / 2;
    const radius = i % 2 ? inner : 1;
    ctx.lineTo(w / 2 * (1 + Math.cos(angle) * radius), h / 2 * (1 + Math.sin(angle) * radius));
  }
  ctx.closePath();
}

function drawText(ctx, item, inset = 12) {
  const size = item.kind === 'sticker' ? Math.min(2048, item.size * Math.min(item.w, item.h) / 150) : item.size;
  const family = Object.hasOwn(fonts, item.font) ? fonts[item.font].family : fonts.sans.family;
  ctx.font = [item.italic ? 'italic' : '', item.bold ? 'bold' : '', size + 'px', family].join(' ').trim();
  ctx.textBaseline = 'middle';
  ctx.textAlign = ['left', 'right', 'center'].includes(item.align) ? item.align : 'center';
  ctx.fillStyle = item.ink;
  ctx.strokeStyle = item.stroke;
  ctx.lineWidth = item.weight;
  ctx.lineJoin = 'round';
  ctx.letterSpacing = clamp(Number(item.spacing) || 0, -5, 40) + 'px';
  const x = ctx.textAlign === 'left' ? inset : ctx.textAlign === 'right' ? item.w - inset : item.w / 2;
  const width = Math.max(1, item.w - inset * 2);
  const step = size * clamp(Number(item.leading) || 1.15, .7, 3);
  const limit = Math.max(1,Math.floor(item.h / step));
  const lines = item.text.split('\n');
  if (item.wrap && lines.length === 1) {
    const words = lines[0].split(/\s+/);
    lines[0] = words.shift() || '';
    for (const word of words) {
      const last = lines.length - 1;
      const combined = lines[last] + ' ' + word;
      if (lines.length < limit && ctx.measureText(combined).width > width) lines.push(word);
      else lines[last] = combined;
    }
  }
  lines.forEach((line, index) => {
    const y = item.h / 2 + step * (index - (lines.length - 1) / 2);
    if (item.outline && item.weight) ctx.strokeText(line, x, y, width);
    if (item.shadow) { ctx.shadowColor = '#000a'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4; }
    ctx.fillText(line, x, y, width);
  });
}

export function photoPlacement(item, image) {
  if (item.fit === 'contain' || item.brandMark) {
    const scale = Math.min(item.w / image.width,item.h / image.height);
    const w = image.width * scale, h = image.height * scale;
    return [0,0,image.width,image.height,(item.w-w)/2,(item.h-h)/2,w,h];
  }
  const zoom = clamp(Number(item.crop) || 1,1,4);
  const scale = Math.max(item.w / image.width,item.h / image.height) * zoom;
  const w = item.w / scale, h = item.h / scale;
  const x = clamp(Number(item.cropX ?? 50) || 0,0,100)/100;
  const y = item.fit === 'top' ? 0 : clamp(Number(item.cropY ?? 50) || 0,0,100)/100;
  return [(image.width-w)*x,(image.height-h)*y,w,h,0,0,item.w,item.h];
}

function drawImage(ctx, image, item) {
  if (!image) {
    ctx.fillStyle = item.fill;
    ctx.fillRect(0, 0, item.w, item.h);
    drawText(ctx, { ...item, text: item.text || 'Add a photo' });
    return;
  }
  if (item.brandMark) {
    ctx.drawImage(image,...photoPlacement(item,image));
    return;
  }
  if (item.fit === 'contain' && item.padPhoto) {
    ctx.fillStyle = item.fill;
    ctx.fillRect(0,0,item.w,item.h);
  }
  const filter = (key, fallback, min, max) => clamp(Number(item[key] ?? fallback) || 0, min, max);
  ctx.filter = [
    'brightness(' + filter('brightness', 100, 0, 300) + '%)',
    'contrast(' + filter('contrast', 100, 0, 300) + '%)',
    'saturate(' + filter('saturation', 100, 0, 300) + '%)',
    'grayscale(' + filter('gray', 0, 0, 100) + '%)',
    'sepia(' + filter('sepia', 0, 0, 100) + '%)'
  ].join(' ');
  ctx.translate(item.flipX ? item.w : 0, item.flipY ? item.h : 0);
  ctx.scale(item.flipX ? -1 : 1, item.flipY ? -1 : 1);
  ctx.drawImage(image, ...photoPlacement(item,image));
  ctx.filter = 'none';
  if (item.vignette) {
    const radius = Math.max(item.w, item.h);
    const gradient = ctx.createRadialGradient(item.w / 2, item.h / 2, radius * .12, item.w / 2, item.h / 2, radius * .6);
    gradient.addColorStop(0, '#0000');
    gradient.addColorStop(1, 'rgba(0,0,0,' + filter('vignette', 0, 0, 100) / 100 + ')');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, item.w, item.h);
  }
}

function drawPrivacy(ctx, item, scratch) {
  const mask = () => {
    ctx.beginPath();
    if (item.mask === 'ellipse') ctx.ellipse(item.w/2,item.h/2,item.w/2,item.h/2,0,0,Math.PI*2);
    else ctx.rect(0,0,item.w,item.h);
  };
  if (item.variant === 'bar') {
    ctx.fillStyle = item.fill;
    mask();
    ctx.fill();
    return;
  }
  const { canvas } = ctx;
  const transform = ctx.getTransform();
  const scale = Math.hypot(transform.a, transform.b);
  const span = item.variant === 'pixel' ? 18 : 44;
  const ratio = Math.min(span / Math.max(item.w, item.h), scale);
  scratch.width = Math.max(1, Math.ceil(item.w * ratio));
  scratch.height = Math.max(1, Math.ceil(item.h * ratio));
  const copy = scratch.getContext('2d');
  copy.scale(scratch.width / item.w, scratch.height / item.h);
  copy.transform(...['a', 'b', 'c', 'd', 'e', 'f'].map(key => transform.inverse()[key]));
  copy.drawImage(canvas, 0, 0);
  ctx.imageSmoothingEnabled = item.variant !== 'pixel';
  if (item.variant === 'blur') ctx.filter = 'blur(' + Math.max(2, Math.min(item.w, item.h) * scale * .045) + 'px)';
  mask();
  ctx.clip();
  ctx.clearRect(0, 0, item.w, item.h);
  ctx.drawImage(scratch, 0, 0, item.w, item.h);
}

function drawShape(ctx, item) {
  const {w, h, variant} = item;
  if (typeof variant === 'string' && variant.startsWith('collection-')) {
    drawCollectionArt(ctx,item);
    return;
  }
  if (typeof variant === 'string' && variant.startsWith('graphic-')) {
    drawGraphic(ctx,item);
    return;
  }
  ctx.beginPath();
  if (variant === 'ellipse') ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  else if (variant === 'triangle') polygon(ctx, w, h, 3);
  else if (variant === 'star' || variant === 'burst') polygon(ctx, w, h, variant === 'star' ? 10 : 22, .48);
  else if (variant === 'heart') {
    ctx.moveTo(w / 2, h);
    ctx.bezierCurveTo(-w * .55, h * .18, w * .29, -h * .33, w / 2, h * .27);
    ctx.bezierCurveTo(w * .71, -h * .33, w * 1.55, h * .18, w / 2, h);
    ctx.closePath();
  } else if (variant === 'arrow') {
    [[0,.38],[.65,.38],[.65,.12],[1,.5],[.65,.88],[.65,.62],[0,.62]].forEach(([x,y]) => ctx.lineTo(x*w,y*h));
    ctx.closePath();
  } else if (variant === 'line') ctx.rect(0, h * .48, w, Math.max(1, h * .04));
  else ctx.roundRect(0, 0, w, h, variant === 'square' ? 0 : Math.min(w, h) * .13);
  outline(ctx, item);
}

const businessLabels = new Set(['plaque','ticket','lower-third','deco-label','leaf-label','slash-banner']);

function drawBusinessLabel(ctx, item) {
  const {w,h,variant,stroke,weight} = item;
  const corner = Math.min(w,h)*.16;
  ctx.beginPath();
  if (variant === 'ticket') {
    ctx.moveTo(0,0);
    ctx.lineTo(w,0);
    ctx.lineTo(w,h/2-corner);
    ctx.arc(w,h/2,corner,-Math.PI/2,Math.PI/2,true);
    ctx.lineTo(w,h);
    ctx.lineTo(0,h);
    ctx.lineTo(0,h/2+corner);
    ctx.arc(0,h/2,corner,Math.PI/2,-Math.PI/2,true);
    ctx.closePath();
  } else if (variant === 'slash-banner' || variant === 'deco-label') {
    const inset = Math.min(w*.12,h*.54);
    if (variant === 'slash-banner') {
      ctx.moveTo(inset,0);
      ctx.lineTo(w,0);
      ctx.lineTo(w-inset,h);
      ctx.lineTo(0,h);
    } else {
      ctx.moveTo(inset,0);
      ctx.lineTo(w-inset,0);
      ctx.lineTo(w,h/2);
      ctx.lineTo(w-inset,h);
      ctx.lineTo(inset,h);
      ctx.lineTo(0,h/2);
    }
    ctx.closePath();
  } else {
    const radius = variant === 'leaf-label' ? [corner*2,corner*.4] : variant === 'plaque' ? corner : corner*.38;
    ctx.roundRect(0,0,w,h,radius);
  }
  ctx.lineJoin = 'round';
  outline(ctx,item);
  ctx.strokeStyle = stroke;
  const accent = Math.min(w,h)*.13;
  if (variant === 'plaque') {
    ctx.beginPath();
    ctx.roundRect(accent,accent,w-accent*2,h-accent*2,corner*.62);
    ctx.lineWidth = Math.max(1,weight*.55);
    ctx.stroke();
  } else if (variant === 'lower-third') {
    ctx.fillStyle = stroke;
    ctx.fillRect(w*.035,h*.22,Math.min(w*.055,Math.max(2,weight)),h*.56);
  } else if (variant === 'deco-label') {
    ctx.lineWidth = Math.max(1,weight*.5);
    for (const y of [h*.16,h*.84]) {
      ctx.beginPath();
      ctx.moveTo(w*.18,y);
      ctx.lineTo(w*.82,y);
      ctx.stroke();
    }
  } else if (variant === 'leaf-label') {
    ctx.fillStyle = stroke;
    for (const x of [w*.07,w*.93]) {
      ctx.beginPath();
      ctx.ellipse(x,h*.5,w*.027,h*.095,x < w/2 ? -.65 : .65,0,Math.PI*2);
      ctx.fill();
    }
  }
  drawText(ctx,{...item,size:Math.min(item.size,h*.47),wrap:false},Math.max(w*.1,accent));
}

function drawBubble(ctx, item) {
  const { w, h, variant } = item;
  if (businessLabels.has(variant)) {
    drawBusinessLabel(ctx,item);
    return;
  }
  const tail = item.tail === 'none' || ['box','burst','caption','pixel'].includes(variant) ? 0 : h * .23;
  const body = h-tail;
  const left = item.tail !== 'right';
  const anchor = w * (left ? .27 : .73);
  const cloud = ['cloud','thought'].includes(variant);
  const corner = variant === 'oval' ? Math.min(w,body) * .48 : Math.min(w * .13,body * .22);
  const tip = Math.min(tail * .65,w * .12);
  ctx.beginPath();
  if (variant === 'burst') polygon(ctx,w,h,22,.73);
  else if (cloud) {
    for (let i=0;i<10;i++) {
      const a = i*Math.PI/5, b = a+Math.PI/5, m = (a+b)/2;
      if (!i) ctx.moveTo(w*.93,body*.5);
      ctx.quadraticCurveTo(w*(.5+.55*Math.cos(m)),body*(.5+.57*Math.sin(m)),
        w*(.5+.43*Math.cos(b)),body*(.5+.43*Math.sin(b)));
    }
    ctx.closePath();
  } else if (variant === 'caption') {
    ctx.moveTo(0,0); ctx.lineTo(w*.91,0); ctx.lineTo(w,h*.2);
    ctx.lineTo(w,h); ctx.lineTo(w*.09,h); ctx.lineTo(0,h*.8); ctx.closePath();
  } else if (variant === 'pixel') {
    [[.12,0],[.88,0],[.88,.09],[.96,.09],[.96,.2],[1,.2],[1,.72],[.95,.72],[.95,.83],[.85,.83],[.85,.91],[.71,.91],[.71,1],[.54,1],[.54,.91],[.12,.91],[.12,.82],[.04,.82],[.04,.72],[0,.72],[0,.2],[.04,.2],[.04,.09],[.12,.09]]
      .forEach(([x,y]) => ctx.lineTo(x*w,y*h));
    ctx.closePath();
  } else if (variant === 'box' || !tail) {
    ctx.roundRect(0,0,w,body,variant === 'box' ? 0 : corner);
  } else {
    ctx.moveTo(corner,0);
    ctx.arcTo(w,0,w,corner,corner);
    ctx.arcTo(w,body,w-corner,body,corner);
    ctx.lineTo(anchor+tip,body);
    ctx.quadraticCurveTo(anchor+(left ? .15 : 1.35)*tip,body+tail*.55,anchor+(left ? -1.05 : 1.05)*tip,h);
    ctx.quadraticCurveTo(anchor+(left ? -.75 : .22)*tip,body+tail*.53,anchor-tip,body);
    ctx.arcTo(0,body,0,body-corner,corner);
    ctx.arcTo(0,0,corner,0,corner);
    ctx.closePath();
  }
  ctx.save();
  ctx.lineJoin = 'round';
  if (variant === 'whisper') ctx.setLineDash([Math.max(3,corner*.35),Math.max(2,corner*.23)]);
  if (item.shadow) {
    ctx.shadowColor = '#0c12355e';
    ctx.shadowOffsetY = Math.min(9,body*.06);
    ctx.shadowBlur = Math.min(15,body*.1);
  }
  outline(ctx,item);
  ctx.restore();
  if (cloud && tail) {
    for (const [x,y,r] of [[anchor,body+tail*.22,.26],[anchor+(left ? -1 : 1)*tip*.48,body+tail*.7,.16]]) {
      ctx.beginPath();
      ctx.ellipse(x,y,tail*r,tail*r*.84,0,0,Math.PI*2);
      outline(ctx,{...item,weight:Math.min(item.weight,tail*.1)});
    }
  }
  drawText(ctx,{...item,shadow:false,h:body,size:Math.max(6,Math.min(item.size,body*.44)),wrap:true},
    w*(variant === 'burst' || cloud ? .18 : .11));
}

function drawEffect(ctx, item) {
  if (item.variant?.startsWith('business-')) {
    drawBusinessArt(ctx,item,true);
    return;
  }
  const { w, h } = item;
  ctx.fillStyle = item.fill;
  if (item.variant === 'prism') {
    for (let i=0;i<8;i++) {
      const r=(i+2)*Math.min(w,h)*.056;
      ctx.beginPath();
      ctx.arc(w*.49,h*.46,r,-.7+i*.13,4.9+i*.13);
      ctx.strokeStyle=(i%2 ? item.fill : item.stroke)+'9c';
      ctx.lineWidth=r*.035;
      ctx.stroke();
    }
    return;
  }
  if (item.variant === 'bands') {
    const gradient=ctx.createLinearGradient(0,0,w,h);
    gradient.addColorStop(0,item.fill+'00');
    gradient.addColorStop(.46,item.fill);
    gradient.addColorStop(.77,item.stroke);
    gradient.addColorStop(1,item.stroke+'00');
    ctx.fillStyle=gradient;
    for (let i=0;i<8;i++) ctx.fillRect(0,h*(.15+i*.1),w,h*(.04+i*.004));
    return;
  }
  if (item.variant === 'dot-fade') {
    for (let row=0;row<28;row++) for (let col=0;col<32;col++) {
      const radius=Math.min(w,h)*.013*((row+col)/59);
      ctx.beginPath();
      ctx.arc((col+.5)*w/32,(row+.5)*h/28,radius,0,Math.PI*2);
      ctx.fill();
    }
    return;
  }
  if (item.variant === 'streaks' || item.variant === 'glitter') {
    for (let i=0;i<90;i++) {
      const x=((i*239+i*i*73)%977)*w/977, y=((i*439+i*i*13)%971)*h/971;
      const r=Math.min(w,h)*(i%7+2)/470;
      ctx.fillStyle=i%4 ? item.fill : item.stroke;
      ctx.beginPath();
      if (item.variant === 'streaks') ctx.ellipse(x,y,4*r,r*.38,-.34,0,Math.PI*2);
      else {
        [[x,y-r],[x+r*.22,y-r*.23],[x+r,y],[x+r*.22,y+r*.23],
          [x,y+r],[x-r*.22,y+r*.23],[x-r,y],[x-r*.22,y-r*.23]]
          .forEach(point => ctx.lineTo(...point));
        ctx.closePath();
      }
      ctx.fill();
    }
    return;
  }
  if (item.variant === 'fade' || item.variant === 'fade-up') {
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    const upper = item.variant === 'fade-up';
    gradient.addColorStop(0, upper ? item.fill : item.fill + '00');
    gradient.addColorStop(1, upper ? item.fill + '00' : item.fill);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    return;
  }
  if (item.variant === 'rays') {
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    const x = w * .44, y = h * .45, radius = Math.hypot(w,h);
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      ctx.moveTo(x,y);
      ctx.lineTo(x + Math.cos(a) * radius, y + Math.sin(a) * radius);
      ctx.lineTo(x + Math.cos(a + .065) * radius, y + Math.sin(a + .065) * radius);
      ctx.closePath();
    }
    ctx.fill();
    return;
  }
  if (item.variant === 'paper') {
    const wash = ctx.createRadialGradient(w / 2,h / 2,w * .2,w / 2,h / 2,h * .62);
    wash.addColorStop(0,item.fill + '00');
    wash.addColorStop(1,item.fill);
    ctx.fillStyle = wash;
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle = item.fill + '66';
    for (let i = 0; i < 1400; i++) {
      const x = ((i * 179 + i * i * 31) % 1499) / 1499 * w;
      const y = ((i * 497 + i * i * 47) % 1459) / 1459 * h;
      ctx.fillRect(x, y, w / (500 + i % 200), h / (750 + i % 400));
    }
    return;
  }
  if (item.variant === 'grid') {
    for (let i = 1; i < 24; i++) {
      ctx.fillRect(w * i / 24,0,w / 900,h);
      ctx.fillRect(0,h * i / 24,w,h / 1200);
    }
    return;
  }
  if (item.variant === 'barcode') {
    for (let i = 0; i < 30; i++) {
      ctx.fillRect(w * i / 30,0,w * (i % 3 + 1) / 118,h);
    }
    return;
  }
  if (item.variant === 'scanlines') {
    for (let i = 0; i < 72; i++) ctx.fillRect(0, i * h / 72, w, h / 156);
    return;
  }
  if (item.variant === 'halftone') {
    for (let i = 0; i < 240; i++) {
      ctx.beginPath();
      ctx.arc((i % 16 + .5) * w / 16, (Math.floor(i / 16) + .5) * h / 15, Math.min(w, h) / 60, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (item.variant === 'glow' || item.variant === 'fog') {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) / 2);
    gradient.addColorStop(0, item.fill);
    gradient.addColorStop(1, item.fill + '00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    return;
  }
  for (let i = 0; i < 95; i++) {
    const x = ((i * 719 + i * i * 23) % 997) / 997 * w;
    const y = ((i * 397 + i * i * 17) % 991) / 991 * h;
    const size = Math.min(w, h) * ((i % 7) + 2) / 480;
    ctx.fillRect(x, y, item.variant === 'speed' ? size * 10 : size, item.variant === 'rain' ? size * 7 : size * .8);
  }
}

function drawHud(ctx,item) {
  const {w,h,fill,stroke,variant} = item;
  if (typeof variant !== 'string' || !variant.startsWith('panel-')) {
    drawShape(ctx,item);
    ctx.fillStyle=stroke;
    ctx.fillRect(10,h*.72,Math.max(0,w-20)*clamp(Number(item.value)||0,0,100)/100,h*.16);
    drawText(ctx,{...item,h:h*.7});
    return;
  }
  const scored=variant === 'panel-score', banner=variant === 'panel-banner';
  const percent=clamp(Number(item.value)||0,0,100);
  const corner=Math.min(w*.08,h*.22);
  ctx.beginPath();
  [[0,corner],[corner,0],[w-corner,0],[w,corner],[w,h-corner],[w-corner,h],[corner,h],[0,h-corner]]
    .forEach(point => ctx.lineTo(...point));
  ctx.closePath();
  outline(ctx,item);
  ctx.fillStyle=stroke;
  const side = w*.06;
  if (banner) {
    for (const x of [side,w-side]) {
      ctx.beginPath();
      ctx.arc(x,h*.48,Math.min(w,h)*.055,0,Math.PI*2);
      ctx.fill();
    }
  } else if (scored) {
    drawText(ctx,{...item,text:String(Math.round(percent)).padStart(2,'0'),h:h*1.29,ink:stroke,size:Math.min(h*.36,item.size*1.4)});
  } else {
    const track = w-2*side;
    ctx.fillStyle=stroke+'55';
    ctx.fillRect(side,h*.68,track,h*.16);
    ctx.fillStyle=stroke;
    if (variant === 'panel-segments') {
      for (let i=0;i<12;i++) {
        const segment=clamp(percent*12/100-i,0,1);
        ctx.fillRect(side+i*track/12,h*.68,track*.068*segment,h*.16);
      }
    } else ctx.fillRect(side,h*.68,track*percent/100,h*.16);
  }
  drawText(ctx,{...item,h:h*(banner ? 1 : scored ? .48 : .72),size:Math.min(item.size,h*.32)},w*.11);
}

function drawLayer(ctx, item, image, scratch) {
  ctx.save();
  ctx.translate(item.x + item.w / 2, item.y + item.h / 2);
  ctx.rotate(item.angle * Math.PI / 180);
  ctx.translate(-item.w / 2, -item.h / 2);
  ctx.globalAlpha = item.kind === 'privacy' ? 1 : item.opacity;
  ctx.globalCompositeOperation = item.kind !== 'privacy' && ['multiply','screen','overlay'].includes(item.blend) ? item.blend : 'source-over';
  if (item.kind === 'image') drawImage(ctx, image, item);
  if (item.kind === 'text' || item.kind === 'sticker') drawText(ctx, item);
  if (item.kind === 'bubble') drawBubble(ctx, item);
  if (item.kind === 'shape') drawShape(ctx, item);
  if (item.kind === 'effect') drawEffect(ctx, item);
  if (item.kind === 'privacy') drawPrivacy(ctx, item, scratch);
  if (item.kind === 'frame') drawFrame(ctx, item);
  if (item.kind === 'hud') drawHud(ctx,item);
  ctx.restore();
}

export function exportPlacement(project,width,height,fit) {
  const scale = (fit === 'crop' ? Math.max : Math.min)(width/project.width,height/project.height);
  return {scale,x:(width-project.width*scale)/2,y:(height-project.height*scale)/2};
}

export function render(canvas, project, images, { width, height, selected, selectionIds, guides, transparent = false, scratch, exportFit } = {}) {
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  if (exportFit) {
    if (!transparent) {
      ctx.fillStyle = project.background;
      ctx.fillRect(0,0,width,height);
    }
    const {scale,x,y} = exportPlacement(project,width,height,exportFit);
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    ctx.beginPath();
    ctx.rect(0,0,project.width,project.height);
    ctx.clip();
  } else {
    ctx.scale(width / project.width, height / project.height);
  }
  if (!transparent) {
    ctx.fillStyle = project.background;
    ctx.fillRect(0, 0, project.width, project.height);
  }
  for (const item of project.layers) if (!item.hidden) drawLayer(ctx, item, item.kind === 'image' && images.get(item.src), scratch);
  if (project.satire === true) {
    const height = project.height * .055;
    ctx.save();
    ctx.translate(0, project.height - height);
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, project.width, height);
    drawText(ctx, {
      text: 'SATIRE  •  FICTIONAL NEWS', w: project.width, h: height, size: height * .52,
      font: 'sans', ink: '#ffffff', align: 'center', bold: true
    });
    ctx.restore();
  }
  const unit = project.width / (canvas.clientWidth || width);
  if (guides) {
    ctx.strokeStyle = '#e237ad';
    ctx.lineWidth = 1.5 * unit;
    ctx.setLineDash([5*unit,4*unit]);
    ctx.beginPath();
    if (Number.isFinite(guides.x)) { ctx.moveTo(guides.x,0); ctx.lineTo(guides.x,project.height); }
    if (Number.isFinite(guides.y)) { ctx.moveTo(0,guides.y); ctx.lineTo(project.width,guides.y); }
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const marked = selectionIds ? project.layers.filter(item => selectionIds.has(item.id) && !item.hidden) : [];
  if (marked.length > 1) {
    const bounds = selectionBounds(marked);
    ctx.strokeStyle = '#167fa6';
    ctx.lineWidth = 2*unit;
    ctx.setLineDash([6*unit,4*unit]);
    ctx.strokeRect(bounds.left,bounds.top,bounds.right-bounds.left,bounds.bottom-bounds.top);
    ctx.restore();
    return;
  }
  const item = project.layers.find(item => item.id === selected && !item.hidden);
  if (item) {
    ctx.translate(item.x + item.w / 2, item.y + item.h / 2);
    ctx.rotate(item.angle * Math.PI / 180);
    ctx.lineWidth = 2 * project.width / width;
    ctx.setLineDash([6 * project.width / width, 3 * project.width / width]);
    for (const offset of [0, ctx.lineWidth]) {
      ctx.strokeStyle = offset ? '#111827' : '#38bdf8';
      ctx.strokeRect(-item.w / 2 - offset, -item.h / 2 - offset, item.w + offset * 2, item.h + offset * 2);
    }
    if (item.locked) {
      ctx.restore();
      return;
    }
    const size = 13 * unit;
    ctx.setLineDash([]);
    ctx.lineWidth = 2 * unit;
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#082238';
    ctx.beginPath();
    ctx.roundRect(item.w / 2 - size / 2, item.h / 2 - size / 2,size,size,3 * unit);
    ctx.fill();
    ctx.stroke();
    const handleY = rotationHandle(item,project.width,project.height,unit) - item.h / 2;
    ctx.beginPath();
    ctx.moveTo(0,-item.h / 2);
    ctx.lineTo(0,handleY);
    ctx.strokeStyle = '#167fa6';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0,handleY,9 * unit,0,Math.PI * 2);
    ctx.fillStyle = '#f2fbff';
    ctx.strokeStyle = '#167fa6';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0,handleY,4.4 * unit,-.7,Math.PI * 1.1);
    ctx.moveTo(-1.4 * unit,handleY - 5 * unit);
    ctx.lineTo(4.2 * unit,handleY - 3.6 * unit);
    ctx.lineTo(4.2 * unit,handleY + .7 * unit);
    ctx.lineWidth = 1.5 * unit;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}
