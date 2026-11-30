export function paintQr(canvas, modules, style, logo, options = {}) {
 const {corners='square',ink='#000',paper='#fff',caption='',captionSize=38,captionColor='#000',captionFont='Arial, sans-serif'}=options;
 const size = modules.size;
 const scale = Math.floor(768 / (size + 8));
 const edgeLength = (size + 8) * scale;
 canvas.width = edgeLength;
 canvas.height = edgeLength + (caption ? captionSize + 36 : 0);
 const ctx = canvas.getContext('2d');
 ctx.fillStyle = paper;
 ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle = ink;
 for (let row=0;row<size;row++) for (let col=0;col<size;col++) {
  if (!modules.get(row,col)) continue;
  const x=(col+4)*scale, y=(row+4)*scale;
  const finder = (row<9 && (col<9 || col>=size-8)) || (col<9 && row>=size-8);
  const inCorner = (row<7 && (col<7 || col>=size-7)) || (col<7 && row>=size-7);
  if (corners !== 'square' && inCorner) continue;
  if (style === 'square' || finder || row === 6 || col === 6) {
   ctx.fillRect(x,y,scale,scale);
  } else {
   ctx.beginPath();
   if (style === 'dots') ctx.arc(x+scale/2,y+scale/2,scale*.56,0,Math.PI*2);
   else ctx.roundRect(x,y,scale,scale,scale*.24);
   ctx.fill();
  }
 }
 if (corners !== 'square') {
  for (const [col,row] of [[0,0],[size-7,0],[0,size-7]]) {
   const x=(col+4)*scale, y=(row+4)*scale;
   for (const [inset,units,color] of [[0,7,ink],[1,5,paper],[2,3,ink]]) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.roundRect(x+inset*scale,y+inset*scale,units*scale,units*scale,(corners==='soft'?Math.min(.78,units/2):Math.min(.45,units/2))*scale);
    ctx.fill();
   }
  }
 }
 if (caption) {
  ctx.fillStyle=captionColor;
  ctx.font='700 '+captionSize+'px '+captionFont;
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText(caption,edgeLength/2,edgeLength+(captionSize+16)/2,edgeLength-32);
 }
 if (!logo) return;
 const edge = Math.floor(size*.16)*scale;
 const center = canvas.width/2;
 ctx.fillStyle = paper;
 ctx.fillRect(center-edge/2-scale/2,center-edge/2-scale/2,edge+scale,edge+scale);
 const ratio = Math.min(edge/logo.naturalWidth,edge/logo.naturalHeight);
 const w=logo.naturalWidth*ratio, h=logo.naturalHeight*ratio;
 ctx.drawImage(logo,center-w/2,center-h/2,w,h);
}
