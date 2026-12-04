export const shopTemplates = {
 live: {label:'Live Shopping',description:'Announce a product demo with the live date and time.',headline:'Live demo.\nReal questions.',layout:'editorial',icon:'live',cta:'Join the live',colors:['#110f1b','#fff2ec','#ff93ab'],font:'serif',field:'schedule'},
 deal: {label:'Flash Deal',description:'Show the deal price beside a large headline.',headline:'Today’s\nflash deal.',layout:'price',icon:'bolt',cta:'Shop the deal',colors:['#15231f','#f1f8eb','#c4f4a8'],font:'condensed',field:'offer'},
 spotlight: {label:'Product Spotlight',description:'Feature a product with a large photo and a short description.',headline:'Product spotlight',layout:'editorial',icon:'bag',cta:'Explore the product',colors:['#ede7df','#241c26','#6b425a'],font:'serif'},
 drop: {label:'New Drop',description:'Put a launch headline above the new product.',headline:'Just dropped.',layout:'launch',icon:'bolt',cta:'See what’s new',colors:['#282141','#fff2f2','#d7c9fe'],font:'condensed'},
 demo: {label:'Creator Demo',description:'Lead with the product photo and introduce the demo below.',headline:'See it\nin action.',layout:'photo-first',icon:'live',cta:'Watch the demo',colors:['#111d27','#f0f8ff','#a2e7ff'],font:'condensed'},
 bundle: {label:'Bundle Offer',description:'Use one photo of the bundle or two side-by-side product photos.',headline:'Better together.',layout:'bundle',icon:'bag',cta:'Explore the bundle',colors:['#2a211e','#fff4e6','#ffc58b'],font:'serif',field:'offer'},
 reminder: {label:'Live Reminder',description:'Make the date and time the biggest detail on the ad.',headline:'Set a\nreminder.',layout:'schedule',icon:'live',cta:'Save the date',colors:['#241723','#fff1f2','#ffb6ca'],font:'serif',field:'schedule'},
 restock: {label:'Back in Stock',description:'Put a restock announcement on a full-width banner.',headline:'Back in stock.',layout:'banner',icon:'bag',cta:'Shop the restock',colors:['#e3f1eb','#1b302b','#296253'],font:'serif'},
 features: {label:'Product Features',description:'Add up to three highlights on separate lines.',headline:'Designed for\nevery day.',layout:'features',icon:'bag',cta:'See product details',colors:['#1a2536','#f1f6ff','#b2c8ff'],font:'condensed'},
 pick: {label:'Creator Pick',description:'Pair a photo-first editorial layout with a personal recommendation.',headline:'This week’s\ncreator pick.',layout:'photo-first',icon:'bag',cta:'Shop the pick',colors:['#ebdfd5','#282026','#7e3c4d'],font:'serif'}
};

const rounded = (ctx,x,y,w,h,r,fill) => {
 ctx.fillStyle=fill;
 ctx.beginPath();
 ctx.roundRect(x,y,w,h,r);
 ctx.fill();
};

function commerceIcon(ctx,kind,x,y,color) {
 ctx.save();
 ctx.translate(x,y);
 ctx.strokeStyle=color;
 ctx.fillStyle=color;
 ctx.lineWidth=3;
 ctx.lineCap='round';
 ctx.lineJoin='round';
 ctx.beginPath();
 if(kind==='live'){
  ctx.arc(16,16,3.5,0,2*Math.PI);
  ctx.fill();
  for(const [a,b] of [[-.8,.8],[2.34,3.94]]){
   ctx.beginPath();ctx.arc(16,16,10,a,b);ctx.stroke();
   ctx.beginPath();ctx.arc(16,16,15,a,b);ctx.stroke();
  }
 }else if(kind==='bolt'){
  ctx.moveTo(18,1);ctx.lineTo(6,18);ctx.lineTo(15,18);ctx.lineTo(13,31);
  ctx.lineTo(27,12);ctx.lineTo(18,12);ctx.closePath();ctx.fill();
 }else{
  ctx.roundRect(4,10,24,20,4);
  ctx.stroke();
  ctx.beginPath();ctx.arc(16,10,6,Math.PI,2*Math.PI);ctx.stroke();
 }
 ctx.restore();
}

function contain(ctx,image,x,y,w,h) {
 const scale=Math.min(w/image.width,h/image.height);
 const dw=image.width*scale,dh=image.height*scale;
 ctx.drawImage(image,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}

function drawBackdrop(ctx,width,height,accent,backdrop) {
 if(backdrop){
  contain(ctx,backdrop,0,0,width,height);
  return;
 }
 ctx.save();
 ctx.strokeStyle=accent;
 ctx.lineWidth=2;
 ctx.globalAlpha=.14;
 for(const [x,y] of [[width,0],[0,height]]){
  for(const radius of [98,153,208,263,318]){
   ctx.beginPath();
   ctx.arc(x,y,radius,0,Math.PI*2);
   ctx.stroke();
  }
 }
 ctx.fillStyle=accent;
 ctx.font='700 122px Arial, sans-serif';
 ctx.textBaseline='top';
 ctx.fillText('TIKTOK SHOP',65,height*.085,width-130);
 ctx.restore();
}

export function drawShopTemplate(ctx,{width,height,template,colors,font,photos,copy,backdrop,badgeImage,badgeBackground},drawPhoto,text,wrap,contrast) {
 const preset=shopTemplates[template];
 const {bg,ink,accent}=colors;
 const top=height*.045, bottom=height*.105;
 const left=70, content=width-left*2;
 const step=height/1920;
 const accentInk=contrast(accent);
 const sans='Arial, sans-serif';
 ctx.fillStyle=bg;
 ctx.fillRect(0,0,width,height);
 drawBackdrop(ctx,width,height,accent,backdrop);

 if(backdrop)rounded(ctx,left-10,top-8,content+20,78,10,bg);
 if(badgeImage){
  rounded(ctx,left,top,385,62,10,badgeBackground);
  contain(ctx,badgeImage,left+24,top+8,337,46);
 }else{
  commerceIcon(ctx,preset.icon,left+2,top+11,accent);
  text(ctx,'TikTok Shop',left+47,top+13,31,245,ink,sans);
 }
 ctx.save();
 ctx.textAlign='right';
 text(ctx,preset.label.toUpperCase(),width-left,top+17,25,370,accent,sans);
 ctx.restore();
 rounded(ctx,left,top+68,content,2,0,ink+'44');

 const photoFirst=['price','photo-first'].includes(preset.layout);
 const y=top+92;
 const ctaY=height-bottom-72;
 const infoHeight=Math.max(step*229,160);
 const headlineHeight=Math.max(step*239,138);
 const infoY=ctaY-infoHeight-15;
 const photoY=photoFirst?y:y+headlineHeight+13;
 const headlineY=photoFirst?infoY-headlineHeight:y;
 const photoHeight=(photoFirst?headlineY:infoY)-photoY-13;
 const splitSchedule=preset.layout==='schedule'&&Boolean(copy.schedule);
 const photoX=splitSchedule?left+326:left;
 const photoWidth=splitSchedule?content-326:content;
 if(backdrop)rounded(ctx,left-12,headlineY-7,content+24,headlineHeight+10,13,bg);
 if(preset.layout==='banner')rounded(ctx,left,headlineY,content,headlineHeight-9,13,accent);

 const sidePrice=preset.layout==='price'&&Boolean(copy.price);
 const headlineW=sidePrice?content-309:content-42;
 const headline=(copy.headline||preset.headline).replace(/\r/g,'').split('\n').slice(0,2);
 const titleSize=Math.min(112,headlineHeight/(headline.length*1.11));
 headline.forEach((line,i)=>text(ctx,line,left+18,headlineY+10+i*titleSize*1.02,titleSize,headlineW,
  preset.layout==='banner'?accentInk:ink,font));
 if(sidePrice){
  const h=Math.min(144,headlineHeight-18);
  rounded(ctx,width-left-260,headlineY+9,260,h,12,accent);
  text(ctx,copy.price,width-left-239,headlineY+14+h*.15,Math.min(72,h*.6),218,accentInk,font);
 }
 if(splitSchedule){
  rounded(ctx,left,photoY,309,photoHeight,16,accent);
  text(ctx,'LIVE REMINDER',left+23,photoY+23,25,255,accentInk,sans);
  const parts=copy.schedule.split(/[·|]/).map(value=>value.trim()).filter(Boolean);
  parts.slice(0,3).forEach((part,i)=>text(ctx,part,left+23,photoY+63+i*43,38,263,accentInk,font));
 }

 rounded(ctx,photoX-2,photoY-2,photoWidth+4,photoHeight+4,19,accent+'88');
 rounded(ctx,photoX,photoY,photoWidth,photoHeight,17,bg);
 const lead=photos.length===2?(preset.layout==='editorial'?Math.round(photoWidth*.64):(photoWidth-10)/2):photoWidth;
 drawPhoto(ctx,photos[0],[0,0,lead,photoHeight],photoX,photoY,ink);
 if(photos.length===2)drawPhoto(ctx,photos[1],[lead+10,0,photoWidth-lead-10,photoHeight],photoX,photoY,ink);

 if(backdrop)rounded(ctx,left-12,infoY-4,content+24,infoHeight+5,13,bg);
 const detail=[badgeImage?'':copy.brand,splitSchedule?'':copy.schedule,copy.offer,sidePrice?'':copy.price].filter(Boolean).join('  ·  ');
 text(ctx,copy.title||'Your product',left,infoY+6,54,content,ink,font);
 if(detail)text(ctx,detail,left,infoY+69,28,content,accent,sans);
 if(preset.layout==='features'&&copy.description){
  const parts=copy.description.split('\n').map(entry=>entry.trim()).filter(Boolean).slice(0,3);
  const card=(content-12*(parts.length-1))/parts.length;
  parts.forEach((entry,i)=>{
   const x=left+i*(card+12), row=infoY+109;
   rounded(ctx,x,row,card,46,7,accent);
   text(ctx,entry,x+13,row+9,23,card-26,accentInk,sans);
  });
 }else{
  ctx.font='400 26px Arial, sans-serif';
  ctx.fillStyle=ink;
  ctx.textBaseline='top';
  wrap(ctx,copy.description,content).forEach((line,i)=>ctx.fillText(line,left,infoY+106+i*29,content));
 }
 const call=copy.cta||preset.cta;
 rounded(ctx,left,ctaY,content,72,11,accent);
 text(ctx,call,left+25,ctaY+20,30,content-110,accentInk,sans);
 commerceIcon(ctx,'bag',width-left-58,ctaY+21,accentInk);
}
