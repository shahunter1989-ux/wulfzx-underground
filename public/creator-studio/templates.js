export const templates={
 'instagram-live':{label:'Instagram LIVE',title:'LET’S CATCH UP',detail:'Sunday · 6 PM · Your time zone',cta:'Join me on Instagram',labels:['Live session title','Schedule / time zone','Call to action']},
 'instagram-shop':{label:'Instagram Shop',title:'THE NEW COLLECTION',detail:'Discover the latest from my shop.',cta:'Explore the collection',labels:['Collection / shop headline','Featured products / offer','Call to action']},
 live:{label:'TikTok LIVE',title:'COME HANG OUT',detail:'Friday · 8 PM · Your time zone',cta:'Join my LIVE',labels:['Stream title','Schedule / time zone','Call to action']},
 shop:{label:'TikTok Shop',title:'THE WEEKLY EDIT',detail:'My favorite finds, all in one place.',cta:'Explore my shop',labels:['Collection / shop headline','Featured products / offer','Call to action']},
 gaming:{label:'TikTok Gaming',title:'SQUAD UP',detail:'Fallout 76 · Adventures in Appalachia',cta:'Play. Chat. Repeat.',labels:['Gaming headline','Game / stream description','Call to action']},
};
export const platformTemplates={TikTok:['live','shop','gaming'],Instagram:['instagram-live','instagram-shop']};
export function templateAllowed(platform,key){return platformTemplates[platform]?.includes(key)||false}
function fitText(ctx,family,value,x,y,maxSize,width,color,weight=800){let size=maxSize;ctx.font=`${weight} ${size}px ${family}`;while(ctx.measureText(value).width>width&&size>12){ctx.font=`${weight} ${--size}px ${family}`}ctx.fillStyle=color;ctx.fillText(value,x,y)}
export function drawTemplate(ctx,state,p,w,h,family){
 const fit=(context,...args)=>fitText(context,family,...args);
 const key=state.template;if(!templateAllowed(state.platform,key))return false;const mode=key.replace('instagram-','');
 const textOnly=state.layout==='text';const data=state.templateValues[key],x=w*(textOnly?.07:.49),width=w*(textOnly?.86:.46);
 // These are static promotional graphics, not live status or shop integrations.
 if(mode==='live'){
  if(state.platform==='Instagram'){const gradient=ctx.createLinearGradient(x,h*.17,x+w*.12,h*.245);gradient.addColorStop(0,'#962fbf');gradient.addColorStop(1,'#d62976');ctx.fillStyle=gradient}else ctx.fillStyle='#fe2c55';ctx.fillRect(x,h*.17,w*.12,h*.075);
  fit(ctx,'LIVE',x+w*.018,h*.225,h*.047,w*.085,'#fff');
 }else if(mode==='shop'){
  ctx.strokeStyle=p.accent;ctx.lineWidth=3;ctx.strokeRect(x,h*.17,w*.032,h*.065);ctx.beginPath();ctx.arc(x+w*.016,h*.17,w*.009,Math.PI,0);ctx.stroke();
  fit(ctx,state.platform==='Instagram'?'INSTAGRAM SHOP':'TIKTOK SHOP',x+w*.046,h*.222,h*.039,width-w*.05,p.accent);
 }else{
  ctx.strokeStyle=p.accent;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,h*.23);ctx.lineTo(x,h*.17);ctx.lineTo(x+w*.06,h*.17);ctx.stroke();
  fit(ctx,'TIKTOK GAMING',x+w*.015,h*.225,h*.041,width-w*.02,p.accent);
  ctx.save();ctx.globalAlpha*=.12;ctx.lineWidth=2;for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(w*.78+i*25,h*.3);ctx.lineTo(w*.91+i*25,h*.68);ctx.stroke()}ctx.restore();
 }
 fit(ctx,data.title.trim()||templates[key].title,x,h*.40,h*(textOnly?.19:.104),width,p.fg,900);
 fit(ctx,state.name.trim()||'Your name',x,h*.50,h*.047,width,p.fg,700);
 const handle=state.handle.trim().replace(/^@+/,'');fit(ctx,handle?'@'+handle:'@yourhandle',x,h*.60,h*.068,width,p.accent);
 fit(ctx,data.detail,x,h*.70,h*.034,width,p.muted,400);
 if(mode==='shop'){
  ctx.fillStyle=p.accent;ctx.fillRect(x,h*.78,width,h*.115);fit(ctx,data.cta,x+w*.018,h*.853,h*.043,width-w*.04,state.style==='editorial'?'#ffffff':'#080808');
 }else{
  ctx.strokeStyle=p.accent;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,h*.78);ctx.lineTo(x+width,h*.78);ctx.stroke();fit(ctx,data.cta,x,h*.875,h*.043,width,p.fg);
 }
 return true;
}
