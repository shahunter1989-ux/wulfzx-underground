import {fonts} from './font-picker.js';
import {themeFor,framePaint} from './themes.js';
import {drawTemplate} from './templates.js';
export const formats={card:{width:1600,height:800},banner:{width:1800,height:600}};

const palettes={signal:{bg:'#050506',fg:'#ffffff',accent:'#56e5e4',other:'#ff547e',muted:'#d5d5db'},'after-hours':{bg:'#251233',fg:'#ffffff',accent:'#ffa3cf',other:'#a17aff',muted:'#e6d8ed'},editorial:{bg:'#f5f3ee',fg:'#171719',accent:'#174a47',other:'#eb654d',muted:'#4e5456'}};

function drawText(ctx,family,value,x,y,size,width,color,weight=700){ctx.fillStyle=color;ctx.font=`${weight} ${size}px ${family}`;while(ctx.measureText(value).width>width&&size>9){size-=1;ctx.font=`${weight} ${size}px ${family}`}ctx.fillText(value,x,y)}

function nameLines(value){const words=value.trim().split(/\s+/);if(words.length<2)return [value];let left=words.shift();while(words.length>1&&left.length+words[0].length<14)left+=' '+words.shift();return [left,words.join(' ')]}

function wrap(ctx,value,width,maxLines=3){const lines=[];let line='';for(const word of value.split(/\s+/)){if(ctx.measureText(line+' '+word).width<=width){line+=(line?' ':'')+word;continue}if(line){lines.push(line);line=''}for(const char of Array.from(word)){if(ctx.measureText(line+char).width>width){lines.push(line);line=''}line+=char}}if(line)lines.push(line);if(lines.length>maxLines){lines.length=maxLines;lines[maxLines-1]=lines[maxLines-1].slice(0,-2)+'…'}return lines}

function polygon(ctx,r,dx=0,dy=0){const slant=r.w*.12;ctx.beginPath();ctx.moveTo(r.x+slant+dx,r.y+dy);ctx.lineTo(r.x+r.w+dx,r.y+dy);ctx.lineTo(r.x+r.w-slant+dx,r.y+r.h+dy);ctx.lineTo(r.x+dx,r.y+r.h+dy);ctx.closePath()}

export function photoFrame(format){const {width:w,height:h}=formats[format];return{x:w*.025,y:h*.065,w:w*.43,h:h*.87}}

export function photoCrop(image,state,r){const scale=Math.max(r.w/image.width,r.h/image.height)*state.zoom;const width=r.w/scale,height=r.h/scale;state.panX=Math.max(-(image.width-width)/2,Math.min((image.width-width)/2,state.panX));state.panY=Math.max(-(image.height-height)/2,Math.min((image.height-height)/2,state.panY));return{x:(image.width-width)/2-state.panX,y:(image.height-height)/2-state.panY,width,height,scale}}

export function drawCard(canvas,state,image,backgrounds=[],dim=false){
 const family = (fonts[state.fontStyle] || fonts.sans).family;
 const text = (context,...args) => drawText(context,family,...args);

 const{width:w,height:h}=formats[state.format];if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;

 const ctx=canvas.getContext('2d');const theme=themeFor(state.platform);const p={...(palettes[state.style]||palettes.signal),accent:state.style==='editorial'?theme.darkText:theme.lightText};ctx.clearRect(0,0,w,h);ctx.fillStyle=p.bg;ctx.fillRect(0,0,w,h);

 if(state.background!=='plain'&&state.style==='after-hours'){const g=ctx.createLinearGradient(w*.3,0,w,h);theme.night.forEach((color,i)=>g.addColorStop(i/2,color));ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.strokeStyle='#ffffff16';ctx.lineWidth=2;for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(w,h,(i+1)*h*.27,0,Math.PI*2);ctx.stroke()}}

 if (state.background === 'custom' && backgrounds.length) {
  const tileWidth = w / backgrounds.length;
  backgrounds.forEach(({image:background,frame},i) => {
   const {fit,zoom,x,y} = frame;
   const scaleForFit = fit === 'fit' ? Math.min : Math.max;
   const scale = scaleForFit(tileWidth / background.naturalWidth, h / background.naturalHeight) * zoom;
   const width = background.naturalWidth * scale;
   const height = background.naturalHeight * scale;
   const left = i*tileWidth + (tileWidth-width)/2 + x*Math.abs(tileWidth-width)/2;
   const top = (h-height)/2 + y*Math.abs(h-height)/2;
   ctx.save();
   ctx.beginPath();
   ctx.rect(i*tileWidth,0,tileWidth,h);
   ctx.clip();
   ctx.drawImage(background,left,top,width,height);
   ctx.restore();
  });
  ctx.fillStyle = dim ? 'transparent' : (state.style === 'editorial' ? '#f5f3eebd' : '#050506bd');
  ctx.fillRect(0,0,w,h);
 } else if (state.background !== 'plain') {
  ctx.save();
  ctx.globalAlpha = .18;
  ctx.strokeStyle = framePaint(ctx,theme,{x:0,y:0,w,h});
  ctx.lineWidth = 4;
  for (let i=0;i<7;i++) {
   ctx.beginPath();
   ctx.ellipse(w*.96,h*.03,w*(.11+i*.038),h*(.08+i*.055),-.4,0,Math.PI*2);
   ctx.stroke();
  }
  ctx.restore();
 }
 if (state.style === 'outline') {
  ctx.strokeStyle = framePaint(ctx,theme,{x:0,y:0,w,h});
  ctx.lineWidth = 5;
  ctx.strokeRect(w*.015,h*.025,w*.97,h*.95);
 }
 if (state.style === 'spotlight') {
  const glow = ctx.createRadialGradient(w*.77,h*.53,0,w*.77,h*.53,h*.72);
  glow.addColorStop(0,theme.colors[0]+'30');
  glow.addColorStop(1,theme.colors[0]+'00');
  ctx.fillStyle=glow;
  ctx.fillRect(0,0,w,h);
 }
 ctx.save();
 if (dim) ctx.globalAlpha = .22;
 if(state.layout==='text'){
  const x=w*.07,tw=w*.86;
  ctx.fillStyle=framePaint(ctx,theme,{x:0,y:0,w,h});ctx.fillRect(x,h*.055,w*.22,6);
  if (state.showBranding !== false) text(ctx,'WZXU /',w*.845,h*.105,Math.round(h*.05),w*.13,p.fg,900);
  if(drawTemplate(ctx,state,p,w,h,family)){ctx.restore();return null;}
  text(ctx,state.platform==='Other'?'CREATOR':state.platform.toUpperCase(),x,h*.21,h*.038,tw,p.accent);
  const name=(state.name.trim()||'Your name').toUpperCase();
  const lines=[name];let size=h*.25;
  ctx.font=`900 ${size}px ${family}`;while(lines.some(line=>ctx.measureText(line).width>tw)&&size>20){size--;ctx.font=`900 ${size}px ${family}`}
  let top=h*.49;for(const line of lines){text(ctx,line,x,top,size,tw,p.fg,900);top+=size*1.05}
  const handle=state.handle.trim().replace(/^@+/,'');text(ctx,handle?'@'+handle:'@yourhandle',x,h*.76,h*.085,tw,p.accent);
  ctx.font=`400 ${Math.round(h*.04)}px ${family}`;ctx.fillStyle=p.muted;wrap(ctx,state.bio.replace(/\s+/g,' ').trim(),tw,2).forEach((line,i)=>ctx.fillText(line,x,h*.87+i*h*.05));
  ctx.restore();
  return null;
 }
 const r=photoFrame(state.format);ctx.lineWidth=12;ctx.strokeStyle=framePaint(ctx,theme,r,true);polygon(ctx,r,-9,-13);ctx.stroke();ctx.strokeStyle=framePaint(ctx,theme,r);polygon(ctx,r,12,12);ctx.stroke();ctx.save();polygon(ctx,r);ctx.clip();

 if(image){const c=photoCrop(image,state,r);ctx.drawImage(image,c.x,c.y,c.width,c.height,r.x,r.y,r.w,r.h)}else{ctx.fillStyle='#30343a';ctx.fillRect(r.x,r.y,r.w,r.h);text(ctx,'Upload your photo',r.x+r.w*.17,r.y+r.h*.5,30,r.w*.7,'#fff')}

 ctx.restore();const x=w*.49,tw=w*.46;

 if (state.showBranding !== false) text(ctx,'WZXU /',w*.845,h*.105,Math.round(h*.05),w*.13,p.fg,900);
 if(drawTemplate(ctx,state,p,w,h,family)){ctx.restore();return r;}

 const lines=nameLines((state.name.trim()||'Your name').toUpperCase());let size=state.format==='banner'?105:145;ctx.font=`900 ${size}px ${family}`;while(lines.some(line=>ctx.measureText(line).width>tw)&&size>20){size--;ctx.font=`900 ${size}px ${family}`}let top=state.format==='banner'?h*.34:h*.33;

 for(const line of lines){text(ctx,line,x,top,size,tw,p.fg,900);top+=size*.98}

 const handle=state.handle.trim().replace(/^@+/,'');text(ctx,handle?'@'+handle:'@yourhandle',x,top+5,Math.round(h*.087),tw,p.accent,700);

 const baseline=Math.max(top+h*.15,h*.72);const platform=state.platform==='Other'?'CREATOR':state.platform.toUpperCase();text(ctx,platform,x,baseline,Math.round(h*.034),tw,p.accent,700);

 ctx.font=`400 ${Math.round(h*.043)}px ${family}`;ctx.fillStyle=p.muted;

 const bioLines=wrap(ctx,state.bio.replace(/\s+/g,' ').trim(),tw,2);bioLines.forEach((line,i)=>ctx.fillText(line,x,baseline+h*.067+i*h*.052));

 ctx.restore();
 return r;

}
