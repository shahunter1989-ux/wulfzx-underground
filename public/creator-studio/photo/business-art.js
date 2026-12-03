export function drawBusinessArt(ctx,item,overlay = false) {
  const style = item.variant.split('business-')[1];
  const {w,h,fill,stroke,ink} = item;
  const unit = Math.min(w,h)/100;
  ctx.save();
  ctx.translate(w/2,h/2);
  ctx.scale(unit,unit);
  const width = w/unit, height = h/unit;
  const sx = width/2, sy = height/2;
  const rect = (x,y,a,b,color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x,y,a,b);
  };
  const disc = (x,y,r,color) => {
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const polygon = (points,color) => {
    ctx.beginPath();
    for (let i=0; i<points.length; i++) {
      const [x,y] = points[i];
      if (i) ctx.lineTo(x,y);
      else ctx.moveTo(x,y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  const line = (x,y,xx,yy,color,weight = 1) => {
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(xx,yy);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  };
  if (style === 'swiss') {
    if (overlay) {
      for (let i=1; i<=6; i++) {
        const x = -sx+width*i/7;
        line(x,-sy,x,sy,fill,.46);
      }
      for (const y of [-sy*.76,sy*.65]) line(-sx,y,sx,y,stroke,.65);
    } else {
      rect(-39,-33,78,66,fill);
      rect(-35,-29,22,58,stroke);
      for (const y of [-25,-9,7,23]) rect(-7,y,40,3,ink);
      rect(16,-15,17,14,stroke);
    }
  } else if (style === 'riso') {
    if (overlay) {
      for (let row=0; row<13; row++) {
        for (let col=0; col<17; col++) {
          if (row > 3 && row < 10 && col > 4 && col < 14) continue;
          const x = -sx+width*(col+.5)/17, y = -sy+height*(row+.5)/13;
          disc(x,y,.48+(row+col)%4*.28,stroke);
          disc(x+1.2,y+1,.55,fill);
        }
      }
    } else {
      disc(-13,-2,29,stroke);
      disc(14,6,28,fill);
      ctx.save();
      ctx.beginPath(); ctx.arc(14,6,28,0,Math.PI*2); ctx.clip();
      disc(-13,-2,29,ink);
      ctx.restore();
      for (let i=0; i<7; i++) disc(-35+i*4,30+i%2*4,1.5,ink);
    }
  } else if (style === 'memphis') {
    const confetti = (x,y) => {
      disc(x-8,y-8,5,stroke);
      polygon([[x+5,y-14],[x+18,y-8],[x+7,y-2]],fill);
      line(x-14,y+10,x-8,y+6,stroke,2.4);
      line(x-8,y+6,x-3,y+12,stroke,2.4);
      rect(x+2,y+5,8,8,fill);
    };
    if (overlay) {
      for (const x of [-sx*.77,sx*.77]) for (const y of [-sy*.72,sy*.72]) confetti(x,y);
    } else {
      disc(0,0,37,ink);
      confetti(-13,0);
      confetti(12,-6);
      confetti(0,17);
    }
  } else if (style === 'wpa') {
    if (overlay) {
      for (let i=0; i<7; i++) {
        const x = -sx+width*i/6;
        polygon([[x-sx*.1,sy],[x+sx*.1,sy],[x*.4,sy*.57]],i%2 ? fill : stroke);
      }
    } else {
      disc(17,-11,29,fill);
      rect(-28,0,56,33,ink);
      polygon([[-42,5],[-30,-22],[30,-22],[42,5]],stroke);
      for (const x of [-21,-4,13]) polygon([[x,-22],[x+7,-22],[x+11,5],[x+3,5]],fill);
      rect(-17,11,34,7,fill);
    }
  } else if (style === 'letterpress') {
    if (overlay) {
      for (const y of [-sy*.88,sy*.88]) {
        line(-sx*.93,y,sx*.93,y,stroke,1);
        for (let i=0; i<36; i++) {
          const x = -sx*.91+width*.05*i/2;
          rect(x,y-2+(i*7)%5,.95,1.6,i%3 ? fill : stroke);
        }
      }
    } else {
      for (let i=0; i<4; i++) {
        ctx.save();
        ctx.rotate(i*Math.PI/2);
        polygon([[0,-41],[12,-19],[0,-4],[-12,-19]],i%2 ? stroke : ink);
        disc(0,-27,3,fill);
        ctx.restore();
      }
      disc(0,0,5,stroke);
    }
  }
  ctx.restore();
}
