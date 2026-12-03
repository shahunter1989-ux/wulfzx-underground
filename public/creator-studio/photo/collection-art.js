export const artFinishes = [
  ['ink','Ink outline'],['sticker','Raised sticker'],['neon','Neon glow'],['print','Halftone print']
];
export const expressions = [
  ['grin','Grin'],['gasp','Surprised'],['laugh','Laughing'],['side-eye','Side-eye'],
  ['love','Heart eyes'],['frown','Upset'],['sleep','Sleepy'],['wink','Wink']
];

const ink = '#23223a';

function tools(ctx,item) {
  const mark = (fill,stroke = item.stroke,width = item.weight) => {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke && width > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  };
  const path = (draw,fill,stroke,width) => {
    ctx.beginPath();
    draw(ctx);
    mark(fill,stroke,width);
  };
  const oval = (x,y,rx,ry,fill,stroke,width) => path(c => c.ellipse(x,y,rx,ry,0,0,Math.PI*2),fill,stroke,width);
  const box = (x,y,w,h,r,fill,stroke,width) => path(c => c.roundRect(x,y,w,h,r),fill,stroke,width);
  const poly = (points,fill,stroke,width) => path(c => {
    c.moveTo(...points[0]);
    for (const point of points.slice(1)) c.lineTo(...point);
    c.closePath();
  },fill,stroke,width);
  const line = (draw,color = item.stroke,width = item.weight) => path(draw,null,color,width);
  const star = (x,y,r,fill,stroke,width) => poly(Array.from({length:10},(_,i) => {
    const angle = i*Math.PI/5-Math.PI/2, size = r*(i%2 ? .48 : 1);
    return [x+Math.cos(angle)*size,y+Math.sin(angle)*size];
  }),fill,stroke,width);
  return {path,oval,box,poly,line,star};
}

function heart(path,x,y,size,fill,stroke,width) {
  path(c => {
    c.moveTo(x,y+size*.43);
    c.bezierCurveTo(x-size*.97,y-size*.22,x-size*.45,y-size*.73,x,y-size*.25);
    c.bezierCurveTo(x+size*.45,y-size*.73,x+size*.97,y-size*.22,x,y+size*.43);
    c.closePath();
  },fill,stroke,width);
}

function reaction(ctx,item,p) {
  const {fill,stroke,ink:detail} = item;
  const expression = item.expression || 'grin';
  const {oval,path,line,box} = p;
  const pixel = item.variant === 'collection-pixel-face';
  const ghost = item.variant === 'collection-ghost-face';
  const face = (color,width) => {
    if (pixel) box(12,12,76,76,7,color,stroke,width);
    else if (ghost) path(c => {
      c.moveTo(12,77); c.quadraticCurveTo(7,13,50,11);
      c.quadraticCurveTo(93,11,88,77);
      c.lineTo(75,88); c.lineTo(63,77); c.lineTo(50,88); c.lineTo(36,77); c.lineTo(24,88); c.closePath();
    },color,stroke,width);
    else oval(50,50,39,39,color,stroke,width);
  };
  face(fill,item.weight);
  if (item.finish !== 'print') oval(37,25,12,4,'#ffffff66',null,0);
  for (const x of [28,72]) oval(x,60,8,3.4,detail+'8c',null,0);
  for (const [i,x] of [35,65].entries()) {
    if (expression === 'love') heart(path,x,43,14,detail,stroke,1.5);
    else if (['laugh','sleep'].includes(expression) || (expression === 'wink' && i === 1)) {
      line(c => { c.moveTo(x-7,43); c.quadraticCurveTo(x,expression === 'sleep' ? 49 : 34,x+7,43); },stroke,3.5);
    } else if (pixel) box(x-3,36,6,12,1,stroke,null,0);
    else {
      oval(x,41,expression === 'gasp' ? 7 : 6,8,'#fff9ef',stroke,1.5);
      oval(x+(expression === 'side-eye' ? 3 : 0),42,3.3,4.7,stroke,null,0);
    }
  }
  if (expression === 'gasp') oval(50,63,8,11,stroke,null,0);
  else if (expression === 'frown' || expression === 'side-eye' || expression === 'sleep') {
    line(c => {
      c.moveTo(40,65); c.quadraticCurveTo(50,expression === 'frown' ? 54 : 68,60,65);
    },stroke,3.8);
  } else {
    path(c => { c.moveTo(35,58); c.quadraticCurveTo(50,64,65,58); c.quadraticCurveTo(57,85,43,76); c.closePath(); },stroke,stroke,2);
    oval(51,72,7,3.2,detail,null,0);
  }
  if (expression === 'laugh') {
    for (const x of [23,77]) path(c => {
      c.moveTo(x,45); c.quadraticCurveTo(x-11,57,x,59); c.quadraticCurveTo(x+8,56,x,45);
    },'#a5edff',stroke,1.5);
  }
}

function accessory(ctx,item,p) {
  const variant = item.variant.slice(11);
  const {fill,stroke,ink:detail} = item;
  const {path,oval,box,poly,line,star} = p;
  if (variant === 'aviators' || variant === 'goggles') {
    const visor = variant === 'goggles';
    line(c => { c.moveTo(8,33); c.lineTo(28,31); c.moveTo(72,31); c.lineTo(92,33); },stroke,5);
    line(c => { c.moveTo(41,42); c.quadraticCurveTo(50,33,59,42); },fill,5);
    for (const x of [10,56]) {
      if (visor) box(x,30,34,37,9,fill);
      else path(c => {
        c.roundRect(x,33,34,31,[7,7,15,15]);
      },fill);
      box(x+5,35,24,23,7,detail,stroke,1.2);
      line(c => { c.moveTo(x+9,50); c.lineTo(x+20,38); },'#ffffffb3',2.7);
    }
  } else if (variant === 'cap' || variant === 'beanie') {
    path(c => {
      c.moveTo(14,62); c.quadraticCurveTo(12,23,44,21);
      c.quadraticCurveTo(72,20,73,61); c.closePath();
    },fill);
    line(c => { c.moveTo(38,24); c.quadraticCurveTo(28,40,31,61); },detail,2.3);
    if (variant === 'cap') path(c => {
      c.moveTo(14,62); c.quadraticCurveTo(68,53,92,65); c.quadraticCurveTo(93,75,73,76); c.closePath();
    },detail);
    else {
      box(12,53,63,14,5,detail);
      for (let i=0;i<7;i++) line(c => { c.moveTo(18+i*8,56); c.lineTo(19+i*8,64); },stroke,1.1);
      oval(44,19,9,8,detail);
    }
  } else if (variant === 'crown') {
    poly([[15,68],[8,29],[31,44],[49,18],[66,45],[92,29],[83,68]],fill);
    box(15,63,69,13,4,detail);
    for (const x of [27,50,73]) oval(x,58,4,5,detail,stroke,1.2);
  } else if (variant === 'bowtie') {
    poly([[46,45],[12,27],[9,73],[46,56]],fill);
    poly([[54,45],[88,27],[91,73],[54,56]],fill);
    box(42,40,16,20,5,detail);
    line(c => { c.moveTo(22,50); c.lineTo(37,49); c.moveTo(64,51); c.lineTo(79,49); },detail,3);
  } else if (variant === 'cat-ears') {
    for (const [x,d] of [[22,1],[78,-1]]) {
      poly([[x-d*15,69],[x-d*6,24],[x+d*18,62]],fill);
      poly([[x-d*8,61],[x-d*4,37],[x+d*10,59]],detail,stroke,1.5);
    }
    line(c => { c.moveTo(14,70); c.quadraticCurveTo(50,51,86,70); },stroke,6);
  } else if (variant === 'headset') {
    line(c => { c.moveTo(14,55); c.bezierCurveTo(14,5,86,5,86,55); },stroke,12);
    line(c => { c.moveTo(14,55); c.bezierCurveTo(14,5,86,5,86,55); },fill,6);
    box(9,49,19,30,6,fill);
    box(72,49,19,30,6,fill);
    line(c => { c.moveTo(83,76); c.quadraticCurveTo(79,90,57,87); },detail,5);
    oval(53,86,7,4,stroke,null,0);
  } else if (variant === 'mustache') {
    path(c => {
      c.moveTo(50,51); c.bezierCurveTo(37,27,28,46,16,56); c.quadraticCurveTo(8,61,5,47);
      c.bezierCurveTo(1,79,37,77,50,61);
      c.bezierCurveTo(63,77,99,79,95,47); c.quadraticCurveTo(92,61,84,56);
      c.bezierCurveTo(72,46,63,27,50,51); c.closePath();
    },fill);
    line(c => { c.moveTo(30,56); c.quadraticCurveTo(39,53,44,57); c.moveTo(56,57); c.quadraticCurveTo(65,53,70,56); },detail,2);
  } else {
    oval(50,49,34,12,fill);
    oval(50,49,24,5,detail);
    star(77,24,10,detail,stroke,2);
  }
}

function icon(ctx,item,p) {
  const {fill,stroke,ink:detail} = item;
  const {path,oval,box,poly,line,star} = p;
  const kind = item.variant.slice(11);
  const bolt = [[56,12],[21,56],[46,56],[35,89],[79,42],[54,42],[66,12]];
  switch (kind) {
    case 'paw':
      for (let i=0;i<4;i++) oval(21+i*19,33-Math.sin(i*Math.PI/3)*8,9,11,i%2 ? detail : fill);
      path(c => {
        c.moveTo(24,71); c.bezierCurveTo(24,57,36,59,40,49); c.quadraticCurveTo(50,41,60,49);
        c.bezierCurveTo(64,59,76,57,76,71); c.quadraticCurveTo(70,88,50,78);
        c.quadraticCurveTo(30,88,24,71); c.closePath();
      },fill); break;
    case 'fox':
      poly([[12,13],[35,30],[65,30],[88,13],[86,63],[50,88],[14,63]],fill);
      poly([[18,24],[31,39],[20,48]],detail,stroke,2);
      poly([[82,24],[69,39],[80,48]],detail,stroke,2);
      poly([[18,64],[36,51],[50,66],[64,51],[82,64],[50,86]],detail);
      oval(33,52,4,4,stroke,null,0); oval(67,52,4,4,stroke,null,0); oval(50,68,5,4,stroke,null,0); break;
    case 'potion':
      box(37,12,26,13,3,detail);
      path(c => { c.moveTo(40,25); c.lineTo(40,45); c.bezierCurveTo(3,55,14,88,50,89); c.bezierCurveTo(86,88,97,55,60,45); c.lineTo(60,25); c.closePath(); },fill);
      oval(45,65,8,5,'#ffffff9c',null,0);
      star(57,69,12,detail,stroke,2); break;
    case 'gem':
      poly([[28,19],[72,19],[91,43],[50,89],[9,43]],fill);
      poly([[28,19],[50,19],[38,43],[9,43]],detail);
      poly([[72,19],[50,19],[62,43],[91,43]],detail);
      poly([[38,43],[62,43],[50,89]],detail); break;
    case 'ufo':
      oval(50,50,21,27,detail); oval(50,62,42,19,fill);
      for (const x of [28,50,72]) oval(x,65,4,3,detail,stroke,1); break;
    case 'robot':
      line(c => { c.moveTo(50,23); c.lineTo(50,13); },stroke,4);
      oval(50,10,4,4,detail); box(14,39,73,25,5,detail); box(22,25,56,54,10,fill);
      box(31,40,38,20,7,stroke); oval(41,50,4,4,detail,null,0); oval(59,50,4,4,detail,null,0);
      line(c => { c.moveTo(43,68); c.lineTo(57,68); },stroke,3); break;
    case 'cassette':
      box(10,26,80,52,8,fill); box(20,34,60,28,5,detail);
      oval(35,47,8,7,fill); oval(66,47,8,7,fill); box(34,44,31,5,2,stroke,null,0);
      poly([[34,66],[66,66],[73,78],[27,78]],detail); break;
    case 'crt':
      line(c => { c.moveTo(37,16); c.lineTo(51,27); c.lineTo(66,15); },stroke,3);
      box(12,25,76,55,10,fill); box(20,33,51,39,10,detail);
      oval(79,46,3,3,detail); oval(79,57,3,3,detail); break;
    case 'gift':
      box(18,39,64,45,5,fill); box(14,33,72,16,4,fill); box(44,34,12,50,2,detail);
      for (const x of [41,59]) oval(x,25,11,7,detail); break;
    case 'party':
      poly([[16,85],[32,33],[68,68]],fill); oval(49,50,24,8,detail);
      for (const [x,y,r] of [[68,25,10],[83,47,8],[48,16,6]]) star(x,y,r,detail,stroke,1.8); break;
    case 'coffee':
      oval(72,59,14,15,fill); oval(72,59,7,8,detail);
      box(22,39,48,41,9,fill); oval(46,43,24,7,detail);
      for (const x of [38,51]) line(c => { c.moveTo(x,27); c.quadraticCurveTo(x+10,18,x+2,10); },detail,4); break;
    case 'headphones-mark':
      line(c => { c.moveTo(19,60); c.bezierCurveTo(13,11,87,11,81,60); },fill,10);
      line(c => { c.moveTo(19,60); c.bezierCurveTo(13,11,87,11,81,60); },stroke,2.5);
      box(15,52,20,27,7,fill); box(65,52,20,27,7,fill);
      box(25,56,8,19,3,detail); box(67,56,8,19,3,detail); break;
    case 'lightning':
      poly(bolt,fill); poly([[57,21],[35,50],[49,50],[43,65],[66,46],[50,46]],detail,stroke,1.5); break;
    case 'burst':
      poly(Array.from({length:24},(_,i) => {
        const a=i*Math.PI/12, r=i%2 ? 31 : 45;
        return [50+Math.cos(a)*r,50+Math.sin(a)*r];
      }),fill); star(50,50,21,detail,stroke,1.7); break;
    case 'marker':
      path(c => {
        c.moveTo(15,72); c.lineTo(20,58); c.lineTo(64,20); c.lineTo(82,36); c.lineTo(38,78); c.closePath();
      },fill);
      poly([[15,72],[10,88],[38,78]],detail);
      line(c => { c.moveTo(62,23); c.lineTo(78,39); },detail,4); break;
    case 'seal':
      star(50,50,44,fill); oval(50,50,23,23,detail);
      poly([[38,48],[47,55],[62,40],[68,46],[47,66],[32,53]],fill,stroke,2); break;
    case 'leaf-badge':
      oval(50,50,40,40,fill);
      path(c => { c.moveTo(27,72); c.quadraticCurveTo(24,25,76,26); c.quadraticCurveTo(72,78,27,72); },detail);
      line(c => { c.moveTo(29,73); c.quadraticCurveTo(51,48,69,36); },stroke,2.6); break;
    default:
      star(50,50,40,fill); oval(50,50,13,13,detail);
  }
}

export function drawCollectionArt(ctx,item) {
  const {w,h,finish,variant} = item;
  ctx.scale(w/100,h/100);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (finish === 'sticker' || finish === 'neon') {
    ctx.shadowColor = finish === 'neon' ? item.fill : '#1a103c8c';
    ctx.shadowBlur = Math.max(2,Math.min(w,h)*.055);
    if (finish === 'sticker') ctx.shadowOffsetY = Math.max(1,h*.027);
  }
  const p = tools(ctx,item);
  if (['collection-face','collection-pixel-face','collection-ghost-face'].includes(variant)) reaction(ctx,item,p);
  else if (item.collectionType === 'accessory') accessory(ctx,item,p);
  else icon(ctx,item,p);
  if (finish === 'print') {
    for (let y=72;y<93;y+=5) for (let x=13;x<40;x+=5) {
      p.oval(x,y,.8,.8,ink+'84',null,0);
    }
  }
}
