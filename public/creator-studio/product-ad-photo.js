const clamp = value => Math.max(-1,Math.min(1,value));

export function productPhotoPlacement(photo,w,h,main = false) {
 const {image,zoom,fit,panX=0,panY=0}=photo;
 const fitScale=Math.min(w/image.width,h/image.height);
 const fillScale=Math.max(w/image.width,h/image.height);
 const scale=main?fitScale*Math.min(1,.85*zoom/100):(fit==='fit'?fitScale:fillScale)*zoom/100;
 const width=image.width*scale,height=image.height*scale;
 const limitX=Math.abs(w-width)/2,limitY=Math.abs(h-height)/2;
 return {width,height,limitX,limitY,x:(w-width)/2+clamp(panX)*limitX,y:(h-height)/2+clamp(panY)*limitY};
}

export function nudgeProductPhoto(photo,placement,dx,dy) {
 if(placement.limitX>0)photo.panX=clamp((photo.panX??0)+dx/placement.limitX);
 if(placement.limitY>0)photo.panY=clamp((photo.panY??0)+dy/placement.limitY);
}
