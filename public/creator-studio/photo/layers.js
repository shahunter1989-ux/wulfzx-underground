import {clamp} from './project.js';

export function layerBounds(item) {
  const a=item.angle*Math.PI/180;
  const w=Math.abs(item.w*Math.cos(a))+Math.abs(item.h*Math.sin(a));
  const h=Math.abs(item.w*Math.sin(a))+Math.abs(item.h*Math.cos(a));
  const cx=item.x+item.w/2, cy=item.y+item.h/2;
  return {left:cx-w/2,right:cx+w/2,top:cy-h/2,bottom:cy+h/2,cx,cy};
}

export function selectionBounds(items) {
  const boxes=items.map(layerBounds);
  const left=Math.min(...boxes.map(b=>b.left)), right=Math.max(...boxes.map(b=>b.right));
  const top=Math.min(...boxes.map(b=>b.top)), bottom=Math.max(...boxes.map(b=>b.bottom));
  return {left,right,top,bottom,cx:(left+right)/2,cy:(top+bottom)/2};
}

const canvasBounds = ({width,height}) => ({left:0,top:0,right:width,bottom:height,cx:width/2,cy:height/2});
const horizontal = ['left','cx','right'];
const vertical = ['top','cy','bottom'];

export function moveLayer(item,x,y) {
  return {...item,x:clamp(item.x+x,-8192,8192),y:clamp(item.y+y,-8192,8192)};
}

export function alignLayers(project, ids, edge) {
  const items=project.layers.filter(item=>ids.has(item.id) && !item.hidden && !item.locked);
  if (!items.length) return project;
  const target=items.length>1 ? selectionBounds(items) : canvasBounds(project);
  const changes=new Map(items.map(item=>{
    const delta=target[edge]-layerBounds(item)[edge];
    return [item.id,horizontal.includes(edge) ? moveLayer(item,delta,0) : moveLayer(item,0,delta)];
  }));
  return {...project,layers:project.layers.map(item=>changes.get(item.id) ?? item)};
}

export function snapMovement(project, items, dx, dy, threshold, excluded = new Set(items.map(item=>item.id))) {
  const selection=selectionBounds(items);
  const others=project.layers.filter(item=>!item.hidden && !excluded.has(item.id) && !['frame','effect','privacy'].includes(item.kind));
  const surfaces=[canvasBounds(project),...others.map(layerBounds)];
  const closest=(axis,delta)=>{
    let match;
    for (const surface of surfaces) for (const to of axis) for (const from of axis) {
      const distance=surface[to]-selection[from]-delta;
      if (Math.abs(distance)<=threshold && (!match || Math.abs(distance)<Math.abs(match.distance))) {
        match={distance,guide:surface[to]};
      }
    }
    return match;
  };
  const x=closest(horizontal,dx), y=closest(vertical,dy);
  return {dx:dx+(x?.distance ?? 0),dy:dy+(y?.distance ?? 0),guides:{x:x?.guide,y:y?.guide}};
}

export function reorderLayer(layers,id,targetId,above) {
  if (id===targetId) return layers;
  const item=layers.find(item=>item.id===id);
  const rest=layers.filter(item=>item.id!==id);
  const target=rest.findIndex(item=>item.id===targetId);
  if (!item || target<0) return layers;
  rest.splice(target+(above ? 1 : 0),0,item);
  return rest;
}

export function reusableLayer(item) {
  const {id,name,groupId,groupName,hidden,locked,x,y,...props}=item;
  return props;
}
