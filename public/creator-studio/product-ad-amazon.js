export const amazonImageSize = 1600;

export const amazonTemplates = {
 'amazon-main': {label:'Main Image',description:'Use a real product photo on white or a transparent cutout. Exports the first photo on pure white without extra graphics.'},
 'amazon-features': {label:'Feature Highlights',description:'Show the product and up to three factual features. Use this as an additional listing image.'},
 'amazon-dimensions': {label:'Product Dimensions',description:'Add measured dimensions with units. Use this as an additional listing image.'},
 'amazon-lifestyle': {label:'Product in Use',description:'Show a real photo of the product in use, with an optional descriptive caption.'}
};

const rounded = (ctx,x,y,w,h,r,color) => {
 ctx.fillStyle=color;
 ctx.beginPath();
 ctx.roundRect(x,y,w,h,r);
 ctx.fill();
};

export function drawAmazonImage(ctx,{template,photos,copy},drawPhoto,text,wrap) {
 const size=amazonImageSize;
 const ink='#1d2b2a', muted='#42635d', accent='#edf5f0', paper='#ffffff';
 ctx.fillStyle=paper;
 ctx.fillRect(0,0,size,size);
 if(template==='amazon-main'){
  const photo=photos[0];
  if(!photo)return;
  drawPhoto(ctx,photo,[0,0,size,size],0,0,ink,true);
  return;
 }

 const serif='Georgia, serif', sans='Arial, sans-serif';
 const title=copy.title||'Product name';
 if(template==='amazon-lifestyle'){
  const caption=[copy.title,copy.description].filter(Boolean);
  drawPhoto(ctx,photos[0],[0,0,1496,caption.length?1140:1496],52,52,ink);
  if(!caption.length)return;
  text(ctx,copy.title,74,1256,76,1452,ink,serif);
  ctx.font='400 42px '+sans;
  ctx.fillStyle=muted;
  ctx.textBaseline='top';
  wrap(ctx,copy.description,1452).forEach((line,i)=>ctx.fillText(line,74,(copy.title?1370:1256)+i*55,1452));
  return;
 }

 rounded(ctx,70,86,108,8,3,'#538b79');
 text(ctx,title,70,127,84,1460,ink,serif);
 if(template==='amazon-features'){
  drawPhoto(ctx,photos[0],[0,0,1460,890],70,270,ink);
  const features=copy.description.split('\n').filter(line=>line.trim()).slice(0,3);
  const width=(1460-22*(features.length-1))/Math.max(1,features.length);
  features.forEach((feature,i)=>{
   const x=70+i*(width+22);
   rounded(ctx,x,1210,width,247,15,accent);
   text(ctx,'0'+(i+1),x+32,1244,35,width-64,muted,sans);
   ctx.font='400 42px '+sans;
   ctx.fillStyle=ink;
   ctx.textBaseline='top';
   wrap(ctx,feature.trim(),width-64).forEach((line,j)=>ctx.fillText(line,x+32,1314+j*49,width-64));
  });
  return;
 }

 const dims=[['Width',copy.itemWidth],['Height',copy.itemHeight],['Depth',copy.itemDepth]].filter(([,v])=>v);
 drawPhoto(ctx,photos[0],[0,0,935,1175],70,270,ink);
 rounded(ctx,1030,270,500,1175,16,accent);
 text(ctx,'Dimensions',1074,330,62,410,ink,serif);
 dims.forEach(([label,val],i)=>{
  const y=465+i*239;
  rounded(ctx,1073,y,415,2,0,'#8ba59b');
  text(ctx,label,1073,y+29,42,415,muted,sans);
  text(ctx,val,1073,y+92,70,415,ink,serif);
 });
}
