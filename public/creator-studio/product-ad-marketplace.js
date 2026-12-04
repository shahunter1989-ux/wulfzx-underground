export const marketplaceSize = 1080;
export const marketplaceTemplates = {
 'market-photo': {label:'Clean Listing Photo',description:'A square crop of the first photo for the listing gallery.'},
 'market-pickup': {label:'Local Pickup',description:'A share graphic with the asking price, condition, and neighborhood or city.'},
 'market-condition': {label:'Condition & Details',description:'Show up to two photos and describe the item’s condition or included accessories.'},
 'market-bundle': {label:'Bundle Sale',description:'Show one photo of the set or two angles, with one price for the bundle.'}
};

const box = (ctx,x,y,w,h,r,color) => {
 ctx.fillStyle=color;
 ctx.beginPath();
 ctx.roundRect(x,y,w,h,r);
 ctx.fill();
};

export function drawMarketplaceImage(ctx,{template,photos,copy},drawPhoto,text,wrap) {
 const size=marketplaceSize;
 const bundle=template==='market-bundle';
 const condition=template==='market-condition';
 const ink='#16283d', muted='#3b516e';
 const paper=bundle?'#f3f0f8':condition?'#f1f6f4':'#f3f7fd';
 const accent=bundle?'#533973':condition?'#245c52':'#204b9f';
 const priceFill=bundle?'#e9dff5':condition?'#dcebe5':'#dceaff';
 const sans='Arial, sans-serif';
 ctx.fillStyle=paper;
 ctx.fillRect(0,0,size,size);
 if(template==='market-photo'){
  drawPhoto(ctx,photos[0],[0,0,size,size],0,0,ink);
  return;
 }
 const title=copy.title||'Item name';
 const pickup=template==='market-pickup';
 const header=pickup?'LOCAL PICKUP':bundle?'BUNDLE SALE':'CONDITION & DETAILS';
 box(ctx,48,46,984,70,16,accent);
 text(ctx,header,73,67,30,900,'#ffffff',sans);
 const imageY=139,imageH=pickup?550:498;
 const split=photos.length===2;
 const w=split?(condition?617:(984-12)/2):984;
 drawPhoto(ctx,photos[0],[0,0,w,imageH],48,imageY,ink);
 if(split)drawPhoto(ctx,photos[1],[w+12,0,984-w-12,imageH],48,imageY,ink);

 const infoY=imageY+imageH+22;
 text(ctx,title,48,infoY,58,copy.price?700:984,ink,sans);
 if(copy.price){
  box(ctx,773,infoY-2,259,65,11,priceFill);
  text(ctx,copy.price,791,infoY+10,39,222,accent,sans);
 }
 const facts=[copy.condition,copy.pickup].filter(Boolean).join('   ·   ');
 if(facts)text(ctx,facts,49,infoY+79,29,982,muted,sans);
 ctx.font='400 29px '+sans;
 ctx.fillStyle=muted;
 ctx.textBaseline='top';
 wrap(ctx,copy.description,982).forEach((line,i)=>ctx.fillText(line,49,infoY+127+i*34,982));
 if(copy.cta){
  box(ctx,48,987,984,54,11,accent);
  text(ctx,copy.cta,68,999,26,944,'#ffffff',sans);
 }
}
