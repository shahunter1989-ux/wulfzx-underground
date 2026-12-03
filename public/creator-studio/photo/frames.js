export const frameStyles = [
  ['Classic frame','classic','#f5d18c','#ffffff','Essentials',26],
  ['Polaroid frame','polaroid','#ffffff','#e2e8f0','Print & Film',26],
  ['Neon frame','neon','#53e0ff','#ffffff','Digital',26],
  ['Film-strip frame','film','#252533','#f5dfaa','Print & Film',26],
  ['Minimal frame','classic','#172034','#ffffff','Essentials',12],
  ['Gallery mat','mat','#f1e9d9','#877460','Essentials',62],
  ['Brass Deco','deco','#dca758','#fff1ba','Decorative',30],
  ['Botanical corners','botanical','#478366','#a6d6a4','Decorative',44],
  ['Ornate gilded','ornate','#8b541e','#ffce79','Decorative',42],
  ['Scalloped lace','lace','#edc7dd','#fff5eb','Decorative',34],
  ['Postage edge','postage','#f4deaf','#895347','Print & Film',40],
  ['Cinema sprockets','cinema','#15171d','#faf1db','Print & Film',46],
  ['Viewfinder brackets','viewfinder','#f4f9ff','#fb5a62','Digital',20],
  ['Arcade pixel','pixel','#b264ff','#57e4ff','Digital',26],
  ['Cyberpunk circuit','circuit','#21e9bb','#ffe56b','Digital',27],
  ['Comic ink corners','comic','#121725','#ffd325','Decorative',32],
  ['Rounded postcard','postcard','#f7efe4','#de745d','Print & Film',46],
  ['Golden Age triptych','comic-triptych','#191931','#f5d469','Comic Frames',25],
  ['Manga diagonal spread','comic-manga','#181a28','#f0eee2','Comic Frames',20],
  ['Sunday strip six-panel','comic-six','#293242','#fff7df','Comic Frames',21],
  ['Pulp impact frame','comic-impact','#341e32','#ff914f','Comic Frames',34],
  ['Pop-art dot border','comic-halftone','#1d2342','#ff73b9','Comic Frames',34],
  ['Graphic novel double rule','comic-novel','#1d2238','#ede2cb','Comic Frames',16],
  ['Offset press panels','comic-offset','#27233f','#ffe3a3','Comic Frames',24],
  ['Speedline cover','comic-speedline','#28213b','#ffad7d','Comic Frames',24],
  ['Manga motion','comic-motion','#22223a','#fff4df','Action overlays',26],
  ['Pop-art inset panels','comic-pop-panels','#282142','#ff95b8','Action overlays',27],
  ['Arcade cabinet frame','arcade-cabinet','#281a4d','#6fefef','Digital',38],
  ['Broadcast safe frame','broadcast-guide','#ecf8ff','#fa6d86','Digital',25]
];

function rect(ctx,x,y,w,h,color) {
  ctx.fillStyle = color;
  ctx.fillRect(x,y,w,h);
}
function ring(ctx,w,h,inset,width,color,radius = 0) {
  if (Math.min(w,h) <= inset * 2 || width <= 0) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.roundRect(inset,inset,w-inset*2,h-inset*2,radius);
  ctx.stroke();
}

export function drawFrame(ctx, item) {
  const {w,h,fill,stroke,variant} = item;
  const t = Math.min(item.weight,w/12,h/12);
  if (!t) return;
  if (typeof variant === 'string' && variant.startsWith('comic-')) {
    drawComicFrame(ctx,w,h,t,fill,stroke,variant);
    return;
  }
  if (variant === 'arcade-cabinet' || variant === 'broadcast-guide') {
    const arcade = variant === 'arcade-cabinet';
    ring(ctx,w,h,t/2,t,fill,arcade ? t*1.4 : 0);
    ring(ctx,w,h,t*(arcade ? 1.16 : 1.45),t*.13,stroke,arcade ? t : 0);
    for (const [x,y,dx,dy] of [[t,t,1,1],[w-t,t,-1,1],[t,h-t,1,-1],[w-t,h-t,-1,-1]]) {
      qLine(ctx,stroke,t*.2,[[x+dx*t*1.5,y],[x,y],[x,y+dy*t*1.5]]);
    }
    if (arcade) {
      for (let i=0;i<7;i++) rect(ctx,w*.43+i*w*.02,h-t*.86,w*.008,t*.61,stroke);
    }
    return;
  }
  if (variant === 'neon') { ctx.shadowColor = fill; ctx.shadowBlur = t*2; }
  if (variant === 'film') ctx.setLineDash([t*2,t]);
  if ([undefined,'classic','neon','film','polaroid'].includes(variant)) {
    const width = Math.min(item.weight,w/2,h/2);
    ring(ctx,w,h,width/2,width,fill);
    if (variant === 'polaroid') rect(ctx,0,h-width*3,w,width*3,fill);
    return;
  }
  if (['mat','deco','ornate','postcard','lace','postage','cinema'].includes(variant)) {
    ring(ctx,w,h,t/2,t,fill,variant === 'postcard' ? t*.8 : 0);
    if (['mat','deco','ornate','postcard'].includes(variant)) {
      ring(ctx,w,h,t*1.13,t*.12,stroke,variant === 'postcard' ? t*.55 : 0);
      if (variant === 'deco' || variant === 'ornate') ring(ctx,w,h,t*1.48,t*.09,stroke);
    }
    if (['lace','postage','cinema'].includes(variant)) {
      const vertical = variant !== 'cinema';
      for (const [length,opposite,swap] of [[w,h,false],[h,w,true]]) {
        if (swap && !vertical) continue;
        const step = Math.max(length/100,t * (variant === 'postage' ? .74 : 1.25));
        for (let at = t; at < length-t/2; at += step) {
          for (const offset of [t*.47,opposite-t*.47]) {
            const [x,y] = swap ? [offset,at] : [at,offset];
            if (variant === 'lace') {
              ctx.fillStyle = stroke;
              ctx.beginPath();
              ctx.arc(x,y,t*.31,0,Math.PI*2);
              ctx.fill();
            } else rect(ctx,x-t*.2,y-t*.14,t*.4,t*.28,stroke);
          }
        }
      }
      return;
    }
    if (variant === 'mat' || variant === 'postcard') return;
  }
  if (variant === 'botanical') ring(ctx,w,h,t*.43,t*.11,fill);
  for (const [x,y,scaleX,scaleY] of [[0,0,1,1],[w,0,-1,1],[w,h,-1,-1],[0,h,1,-1]]) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scaleX,scaleY);
    if (variant === 'botanical') {
      qLine(ctx,fill,t*.12,[[t*.28,t*2.8],[t*.7,t*.7],[t*2.8,t*.28]]);
      for (let i=0;i<5;i++) {
        ctx.fillStyle = i%2 ? stroke : fill;
        ctx.beginPath();
        ctx.ellipse(t*(.46+i*.42),t*(1.93-i*.35),t*.46,t*.17,-.63+i*.31,0,Math.PI*2);
        ctx.fill();
      }
    } else if (variant === 'deco' || variant === 'ornate') {
      for (let i=1;i<=3;i++) {
        const edge=t*(.21+i*.31);
        qLine(ctx,stroke,t*.08,[[edge,t*2.7],[edge,edge],[t*2.7,edge]]);
      }
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.moveTo(t*.28,t*.62); ctx.lineTo(t*.62,t*.28); ctx.lineTo(t*.96,t*.62); ctx.lineTo(t*.62,t*.96);
      ctx.closePath(); ctx.fill();
    } else if (variant === 'pixel') {
      for (let i=0;i<4;i++) {
        rect(ctx,i*t*.55,0,t*.56,t*(1.3-i*.26),i%2 ? stroke : fill);
        rect(ctx,0,i*t*.55,t*(1.3-i*.26),t*.56,i%2 ? stroke : fill);
      }
    } else if (variant === 'circuit') {
      qLine(ctx,fill,t*.17,[[t*.38,t*3.2],[t*.38,t*1.2],[t*1.2,t*.38],[t*3.2,t*.38]]);
      qLine(ctx,stroke,t*.13,[[t*.83,t*2.6],[t*.83,t*1.53],[t*1.53,t*.83],[t*2.6,t*.83]]);
      rect(ctx,t*3.15,t*.21,t*.39,t*.33,fill);
      rect(ctx,t*.21,t*3.15,t*.33,t*.39,fill);
    } else {
      const bold = variant === 'comic';
      qLine(ctx,fill,t*(bold ? .58 : .24),[[t*.42,t*2.49],[t*.42,t*.42],[t*2.49,t*.42]]);
      qLine(ctx,stroke,t*.16,[[t*.84,t*1.75],[t*.84,t*.84],[t*1.75,t*.84]]);
    }
    ctx.restore();
  }
}

function qLine(ctx,color,width,points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.stroke();
}

function drawComicFrame(ctx,w,h,t,primary,detail,variant) {
  ring(ctx,w,h,t*.55,t*1.05,primary);
  ring(ctx,w,h,t*1.2,t*.15,detail);
  const divider = points => {
    qLine(ctx,primary,t*1.3,points);
    qLine(ctx,detail,t*.58,points);
  };
  if (variant === 'comic-triptych') {
    divider([[0,h*.61],[w,h*.61]]);
    divider([[w*.53,h*.61],[w*.53,h]]);
  } else if (variant === 'comic-six') {
    for (const y of [h/3,h*2/3]) divider([[0,y],[w,y]]);
    divider([[w/2,0],[w/2,h]]);
  } else if (variant === 'comic-manga') {
    divider([[0,h*.55],[w,h*.38]]);
    divider([[w*.59,h*.44],[w*.47,h]]);
  } else if (variant === 'comic-novel') {
    ring(ctx,w,h,t*1.7,t*.15,primary);
    divider([[0,h*.53],[w,h*.53]]);
  } else if (variant === 'comic-offset') {
    divider([[0,h*.32],[w*.64,h*.32],[w*.64,h*.42],[w,h*.42]]);
    divider([[0,h*.73],[w*.34,h*.73],[w*.34,h]]);
  } else if (variant === 'comic-speedline') {
    for (const [x,y,dx,dy] of [[0,0,1,1],[w,0,-1,1],[0,h,1,-1],[w,h,-1,-1]]) {
      for (let i=1; i<=6; i++) {
        const endX = x + dx*t*(2.8 + i*.53);
        const endY = y + dy*t*(6.4 - i*.53);
        qLine(ctx,detail,t*(i%2 ? .13 : .22),[[x+dx*t*1.25,y+dy*t*(2+i*.95)],[endX,endY]]);
      }
    }
  } else if (variant === 'comic-motion') {
    for (let i=0; i<32; i++) {
      const a = i*Math.PI/16;
      const dx = Math.cos(a), dy = Math.sin(a);
      const edge = Math.min(dx === 0 ? Infinity : w*.48/Math.abs(dx), dy === 0 ? Infinity : h*.48/Math.abs(dy));
      const start = .65 + (i%4)*.07;
      qLine(ctx,detail,t*(i%3 ? .11 : .27),[[w/2+dx*edge*start,h/2+dy*edge*start],[w/2+dx*edge,h/2+dy*edge]]);
    }
  } else if (variant === 'comic-pop-panels') {
    for (const [x,y,dx,dy] of [[t*2,t*2,1,1],[w-t*2,h-t*2,-1,-1]]) {
      const panelW = w*.28, panelH = h*.23;
      const left = dx === 1 ? x : x-panelW, top = dy === 1 ? y : y-panelH;
      ctx.strokeStyle = primary;
      ctx.lineWidth = t*.65;
      ctx.strokeRect(left,top,panelW,panelH);
      ctx.strokeStyle = detail;
      ctx.lineWidth = t*.15;
      ctx.strokeRect(left,top,panelW,panelH);
      for (let row=1; row<=3; row++) {
        for (let col=1; col<=4; col++) {
          ctx.beginPath();
          ctx.arc(x+dx*t*col*.65,y+dy*t*row*.65,t*.12,0,Math.PI*2);
          ctx.fillStyle = detail;
          ctx.fill();
        }
      }
    }
  } else if (variant === 'comic-halftone') {
    for (const [length,depth,swap] of [[w,h,false],[h,w,true]]) {
      const stride = Math.max(t*.58,length/100);
      for (let start=t*1.5;start<length-t;start+=stride) {
        for (const edge of [t*1.65,depth-t*1.65]) {
          ctx.beginPath();
          ctx.arc(swap ? edge : start,swap ? start : edge,t*.13,0,Math.PI*2);
          ctx.fillStyle=detail;
          ctx.fill();
        }
      }
    }
  } else {
    const k = Math.min(t*1.15,w*.1,h*.1);
    for (const [x,y,dx,dy] of [[0,0,1,1],[w,0,-1,1],[0,h,1,-1],[w,h,-1,-1]]) {
      qLine(ctx,detail,t*.34,[[x,y+dy*k*3],[x+dx*k*1.1,y+dy*k*1.6],[x+dx*k*.57,y+dy*k*1.24],[x+dx*k*2.1,y+dy*k*.7],[x+dx*k*3,y]]);
    }
  }
}
