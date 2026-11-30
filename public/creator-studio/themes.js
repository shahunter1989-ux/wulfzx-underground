// Platform accents; text tones are adjusted for light/dark readability.
// Atmospheric background shades are our interpretations, not brand assets.
export const platformThemes={
 TikTok:{colors:['#25f4ee','#fe2c55'],lightText:'#25f4ee',darkText:'#006963',night:['#07191b','#102c30','#39121e'],description:'Cyan & pink'},
 Instagram:{colors:['#feda75','#fa7e1e','#d62976','#962fbf','#4f5bd5'],lightText:'#ffb4da',darkText:'#9c2461',night:['#201342','#49164e','#69361b'],description:'Gold, orange, pink & violet'},
 YouTube:{colors:['#ff0033','#ffffff'],lightText:'#ff728d',darkText:'#bd0026',night:['#1b080d','#39101b','#5b1225'],description:'Red, black & white'},
 Twitch:{colors:['#9146ff','#ffffff'],lightText:'#bf94ff',darkText:'#7632c6',night:['#140c24','#291344','#432266'],description:'Purple & white'},
 X:{colors:['#ffffff','#777777'],lightText:'#ffffff',darkText:'#171719',night:['#080808','#191919','#303030'],description:'Black & white'},
 Other:{colors:['#56e5e4','#ff547e'],lightText:'#56e5e4',darkText:'#176763',night:['#251233','#381b59','#69284c'],description:'WZXU cyan & pink'},
};
export function themeFor(platform){return platformThemes[platform]||platformThemes.Other}
export function framePaint(ctx,theme,r,reverse=false){if(theme.colors.length===2)return theme.colors[reverse?1:0];const g=ctx.createLinearGradient(r.x,r.y+r.h,r.x+r.w,r.y);const colors=reverse?[...theme.colors].reverse():theme.colors;colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g}
