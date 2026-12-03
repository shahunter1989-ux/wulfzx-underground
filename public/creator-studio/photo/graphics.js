import { drawBusinessArt } from './business-art.js';

export const graphicDesigns = [
  ['Camera badge','camera','Illustrations','Photography','photo camera lens snapshot','#f6c66e','#222640','#fbf4e4'],
  ['Mountain horizon','mountain','Illustrations','Outdoors','nature landscape mountains hiking adventure','#67c9ad','#163e4d','#ffe3a0'],
  ['Lightning sticker','bolt','Illustrations','Action','zap electric lightning thunder energy','#ffde63','#2b2550','#fc694a'],
  ['Star glints','glints','Illustrations','Decorative','sparkle magic star shine glint','#f5a9ff','#54377b','#fff3ac'],
  ['Herb sprig','leaf','Illustrations','Outdoors','plant botanical herb leaf garden nature','#90ce8b','#225348','#ecf3b7'],
  ['Pixel heart','pixel-heart','Illustrations','Pixel art','love heart health retro pixel arcade','#ff617b','#451a3d','#ffd7df'],
  ['Orbit planet','planet','Illustrations','Space','space sci-fi planet saturn orbit galaxy','#c6a5ff','#29274b','#ffc76b'],
  ['Sunset record','record','Illustrations','Retro','vinyl record music retro sunset disc','#f482ac','#26233f','#f7c778'],
  ['Rocket patch','rocket','Illustrations','Space','space rocket launch adventure science fiction','#ece9f9','#293455','#ff925a'],
  ['Game controller','controller','Illustrations','Gaming','gamepad controller retro gaming console','#9ccaff','#26254d','#fa8fb5'],
  ['Ribbon banner','ribbon','Labels & Badges','Labels','ribbon banner label award headline','#ffc76f','#4a2840','#f86685'],
  ['Award rosette','rosette','Labels & Badges','Awards','rosette medal award winner achievement','#ffce72','#59344b','#e96e8d'],
  ['Shield patch','shield','Labels & Badges','Awards','shield patch badge team emblem crest rank','#73ddc4','#20384b','#fff1a4'],
  ['Ticket stub','ticket','Labels & Badges','Labels','event ticket admit one pass cinema label','#f3d8a5','#673d51','#b96772'],
  ['Location pin','pin','Labels & Badges','Symbols','map gps location pin travel marker','#ff8c83','#4a263d','#fff1ce'],
  ['Approval stamp','stamp','Labels & Badges','Symbols','approved check verified stamp badge sticker','#a4e2bd','#22554a','#fff6d6']
];

const trace = (ctx, points) => {
  ctx.beginPath();
  points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.closePath();
};

export function drawGraphic(ctx,item) {
  const kind = item.variant.slice('graphic-'.length);
  if (kind.startsWith('business-')) {
    drawBusinessArt(ctx,item);
    return;
  }
  ctx.scale(item.w/100,item.h/100);
  ctx.lineWidth = item.weight / 2;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = item.stroke;
  const paint = color => {
    ctx.fillStyle = color;
    ctx.fill();
    if (item.weight) ctx.stroke();
  };
  const polygon = (points,color = item.fill) => { trace(ctx,points); paint(color); };
  const round = (x,y,w,h,r,color = item.fill) => {
    ctx.beginPath(); ctx.roundRect(x,y,w,h,r); paint(color);
  };
  const circle = (x,y,r,color = item.fill) => {
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); paint(color);
  };
  if (kind === 'camera') {
    round(27,19,27,19,4,item.ink);
    round(9,30,82,53,8);
    round(66,38,16,9,2,item.ink);
    circle(49,56,21,item.ink);
    circle(49,56,13,item.stroke);
    circle(45,52,4,item.ink);
  } else if (kind === 'mountain') {
    circle(50,50,43,item.ink);
    polygon([[12,69],[39,30],[54,51],[67,35],[90,69]]);
    polygon([[32,40],[39,30],[48,44],[39,42]],item.ink);
    polygon([[61,44],[67,35],[74,46],[68,43]],item.ink);
  } else if (kind === 'bolt') {
    polygon([[52,9],[23,55],[45,55],[35,92],[76,40],[54,40],[69,9]],item.ink);
    polygon([[47,7],[18,49],[43,49],[30,87],[73,34],[50,34],[64,7]]);
  } else if (kind === 'glints') {
    for (const [x,y,r,c] of [[43,51,33,item.fill],[75,26,16,item.ink],[77,72,12,item.ink]]) {
      polygon([[x,y-r],[x+r*.28,y-r*.25],[x+r,y],[x+r*.28,y+r*.25],[x,y+r],[x-r*.27,y+r*.25],[x-r,y],[x-r*.27,y-r*.25]],c);
    }
  } else if (kind === 'leaf') {
    polygon([[44,91],[47,64],[53,37],[56,16],[60,17],[56,46],[50,91]],item.stroke);
    for (const [x,y,a] of [[36,62,-.68],[61,51,.65],[40,40,-.62],[64,30,.52],[56,17,.1]]) {
      ctx.beginPath(); ctx.ellipse(x,y,8,17,a,0,Math.PI*2); paint(y < 40 ? item.ink : item.fill);
    }
  } else if (kind === 'pixel-heart') {
    polygon([[11,26],[21,26],[21,16],[39,16],[39,24],[50,24],[50,16],[72,16],[72,26],[85,26],
      [85,55],[74,55],[74,67],[62,67],[62,78],[49,78],[49,89],[39,89],[39,78],[28,78],[28,67],[17,67],[17,55],[11,55]]);
    round(24,30,11,11,0,item.ink);
  } else if (kind === 'planet') {
    ctx.save(); ctx.translate(50,52); ctx.rotate(-.32);
    ctx.beginPath(); ctx.ellipse(0,0,45,14,0,0,Math.PI*2); paint(item.ink);
    ctx.restore();
    circle(50,49,30);
    ctx.save(); ctx.translate(50,52); ctx.rotate(-.32);
    ctx.beginPath(); ctx.ellipse(0,0,45,14,0,0,Math.PI); ctx.lineWidth=5; ctx.strokeStyle=item.ink; ctx.stroke();
    ctx.restore();
  } else if (kind === 'record') {
    circle(50,50,43,item.stroke);
    circle(50,50,35);
    circle(50,50,28,item.stroke);
    circle(50,50,15,item.ink);
    circle(50,50,3,item.stroke);
  } else if (kind === 'rocket') {
    polygon([[41,57],[25,80],[42,77],[52,56],[68,78],[79,77],[66,52]],item.ink);
    polygon([[43,77],[52,94],[60,77]],item.ink);
    ctx.beginPath(); ctx.moveTo(38,71); ctx.quadraticCurveTo(30,34,51,9);
    ctx.quadraticCurveTo(76,33,64,71); ctx.closePath(); paint(item.fill);
    circle(51,39,9,item.stroke);
  } else if (kind === 'controller') {
    round(7,26,86,51,17);
    round(20,39,28,8,2,item.stroke);
    round(30,29,8,29,2,item.stroke);
    for (const [x,y] of [[69,37],[79,47],[69,57],[59,47]]) circle(x,y,4,item.ink);
  } else if (kind === 'ribbon') {
    polygon([[7,35],[27,35],[27,69],[7,69],[15,52]],item.ink);
    polygon([[73,35],[93,35],[85,52],[93,69],[73,69]],item.ink);
    round(16,27,68,34,5);
  } else if (kind === 'rosette') {
    polygon([[35,52],[19,88],[36,82],[46,91],[51,58],[64,90],[69,80],[86,84],[65,52]],item.ink);
    polygon(Array.from({length:32},(_,i) => {
      const a = i*Math.PI/16, r = i%2 ? 25 : 31;
      return [50+r*Math.cos(a),39+r*Math.sin(a)];
    }));
    circle(50,39,19,item.ink);
  } else if (kind === 'shield') {
    polygon([[15,17],[85,17],[83,59],[72,77],[50,91],[28,77],[17,59]]);
    polygon([[26,27],[74,27],[71,57],[64,67],[50,77],[36,67],[29,57]],item.ink);
    polygon([[35,41],[50,51],[65,41],[65,51],[50,63],[35,51]],item.stroke);
  } else if (kind === 'ticket') {
    polygon([[8,27],[92,27],[92,41],[84,47],[84,54],[92,60],[92,74],[8,74],[8,60],[16,54],[16,47],[8,41]]);
    for (let i = 0; i < 5; i++) round(69,33+i*7,2,3,0,item.ink);
    round(25,39,34,4,1,item.ink);
    round(25,49,26,4,1,item.ink);
    round(25,59,31,4,1,item.ink);
  } else if (kind === 'pin') {
    ctx.beginPath(); ctx.moveTo(50,93); ctx.bezierCurveTo(10,54,6,15,50,11);
    ctx.bezierCurveTo(94,15,90,54,50,93); paint(item.fill);
    circle(50,40,13,item.ink);
  } else if (kind === 'front-door') {
    polygon([[9,45],[50,12],[91,45],[83,45],[83,87],[17,87],[17,45]]);
    round(36,52,28,35,3,item.ink);
    circle(56,71,2,item.stroke);
    polygon([[8,45],[50,10],[92,45],[86,51],[50,21],[14,51]],item.ink);
  } else if (kind === 'closing-key') {
    polygon([[22,64],[55,36],[66,48],[64,61],[55,59],[55,69],[46,67],[46,77],[33,83],[24,79]]);
    circle(69,33,22);
    circle(69,33,8,item.ink);
  } else if (kind === 'showing-calendar') {
    round(13,23,74,61,7);
    round(13,23,74,20,6,item.ink);
    round(29,14,6,19,3,item.stroke);
    round(65,14,6,19,3,item.stroke);
    polygon([[32,63],[39,56],[48,65],[64,50],[71,57],[48,78]],item.stroke);
  } else if (kind === 'floor-plan') {
    round(13,13,74,74,2);
    round(20,20,25,34,1,item.ink);
    round(54,20,26,20,1,item.ink);
    round(54,48,26,32,1,item.ink);
    round(20,64,25,16,1,item.ink);
  } else if (kind === 'listing-flag') {
    round(25,13,8,78,2,item.stroke);
    round(22,19,62,7,2,item.stroke);
    round(35,32,44,33,4);
    round(43,42,28,4,1,item.ink);
    round(48,52,18,4,1,item.ink);
  } else if (kind === 'stamp') {
    circle(50,50,42);
    circle(50,50,33,item.ink);
    polygon([[25,49],[34,40],[46,53],[68,31],[77,40],[46,70]],item.stroke);
  }
}
