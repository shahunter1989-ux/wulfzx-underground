import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import { blank, history, validate, layer } from '../public/creator-studio/photo/project.js';
import { angleFromDrag, localPoint, photoPlacement, resizeFromCorner, rotationHandle } from '../public/creator-studio/photo/canvas.js';
import { categories, findAssets, packs } from '../public/creator-studio/photo/catalog.js';
import { makeTemplate, posterFamilies } from '../public/creator-studio/photo/templates.js';
import { characterName, gamertag, guildName, funnyHeadline, styles } from '../public/generators/procedural.js';
import { alignLayers, layerBounds, reorderLayer, reusableLayer, snapMovement } from '../public/creator-studio/photo/layers.js';

test('history restores exact layer state and clears redo on a new edit', () => {
  const start = blank();
  const bubble = layer('bubble','Speech bubble',{text:'Hello'});
  const state = {...start,layers:[bubble]};
  const revised = {...state,layers:[{...bubble,angle:45,text:'New text'}]};
  const stack = history(start);
  stack.commit(state);
  stack.commit(revised);
  stack.undo();
  assert.equal(stack.current,state);
  stack.redo();
  assert.equal(stack.current,revised);
  stack.undo();
  stack.commit({...state,background:'#000000'});
  assert.equal(stack.canRedo,false);
});

test('portable projects validate structure and refuse active or external image sources', () => {
  const image = layer('image','Photo',{src:'data:image/png;base64,YQ=='});
  const project = {...blank(),layers:[image]};
  assert.deepEqual(validate(JSON.parse(JSON.stringify(project))),project);
  for (const src of ['data:image/svg+xml;base64,YQ==','https://example.invalid/photo.png']) {
    assert.throws(() => validate({...project,layers:[{...image,src}]}));
  }
  assert.throws(() => validate({...project,layers:[image,image]}));
  assert.throws(() => validate({...project,width:8192}));
});

test('rotated layer hit-testing accounts for the layer center', () => {
  const item = layer('shape','Square',{x:100,y:100,w:100,h:100,angle:90});
  const [x,y] = localPoint(item,150,175);
  assert.ok(Math.abs(x - 75) < .001);
  assert.ok(Math.abs(y - 50) < .001);
});

test('corner resize keeps the opposite corner fixed for rotated layers', () => {
  const item = layer('bubble','Bubble',{x:100,y:150,w:200,h:100,angle:90});
  assert.deepEqual(resizeFromCorner(item,80,30),{x:45,y:175,w:280,h:130});
  const proportional = resizeFromCorner(item,100,50,true);
  assert.equal(proportional.w / proportional.h,item.w / item.h);
  assert.deepEqual(resizeFromCorner(item,-500,-500),{x:249,y:100,w:1,h:1});
});

test('rotation follows drag direction, snaps, and keeps the handle inside a full canvas', () => {
  assert.equal(angleFromDrag(0,-Math.PI/2,0),90);
  assert.equal(angleFromDrag(0,-Math.PI/2,-Math.PI),-90);
  assert.equal(angleFromDrag(0,Math.PI*.98,-Math.PI*.98),7);
  assert.equal(angleFromDrag(10,0,Math.PI/9,true),30);
  const full = layer('image','Photo',{x:0,y:0,w:1080,h:1080});
  assert.equal(rotationHandle(full,1080,1080,2),40);
  assert.equal(rotationHandle({...full,x:300,y:300,w:300,h:200},1080,1080,2),-50);
});

test('photo fit preserves the original bounds or anchors the crop to the top', () => {
  const frame = {w:600,h:300};
  const photo = {width:600,height:800};
  assert.deepEqual(photoPlacement({...frame,fit:'contain',crop:2},photo),[0,0,600,800,187.5,0,225,300]);
  assert.deepEqual(photoPlacement({...frame,fit:'top',cropY:90},photo),[0,0,600,300,0,0,600,300]);
  assert.deepEqual(photoPlacement(frame,photo),[0,250,600,300,0,0,600,300]);
  assert.equal(makeTemplate('Movie poster','Action').layers.find(item => item.kind === 'image').fit,'contain');
});

test('alignment uses rotated bounds and skips hidden or locked layers', () => {
  const a=layer('shape','Shape',{x:40,y:300,w:200,h:100,angle:90});
  const b=layer('text','Title',{x:200,y:60});
  const locked=layer('image','Photo',{locked:true});
  const hidden=layer('shape','Hidden',{hidden:true});
  const project={...blank(),layers:[a,b,locked,hidden]};
  const centered=alignLayers(project,new Set([a.id,locked.id,hidden.id]),'cx');
  assert.equal(layerBounds(centered.layers[0]).cx,540);
  assert.equal(centered.layers[2],locked);
  assert.equal(centered.layers[3],hidden);
  const aligned=alignLayers(project,new Set([a.id,b.id]),'top');
  assert.equal(layerBounds(aligned.layers[0]).top,layerBounds(aligned.layers[1]).top);
});

test('snap uses nearby canvas or visible layer edges and preserves unsnapped movement', () => {
  const item=layer('shape','Shape',{x:80,y:100,w:100,h:100});
  const other=layer('text','Headline',{x:260,y:300,w:120,h:80});
  const hidden=layer('shape','Hidden',{x:83,y:105,w:100,h:100,hidden:true});
  const project={...blank(),layers:[item,other,hidden]};
  assert.deepEqual(snapMovement(project,[item],78,23,5),{dx:80,dy:23,guides:{x:260,y:undefined}});
  assert.deepEqual(snapMovement(project,[item],-78,24,5),{dx:-80,dy:24,guides:{x:0,y:undefined}});
  assert.deepEqual(snapMovement(project,[item],3,5,5),{dx:3,dy:5,guides:{x:undefined,y:undefined}});
});

test('layer metadata survives project storage while reusable assets omit project-specific state', () => {
  const item=layer('bubble','Bubble',{groupId:'grp',groupName:'Decorations',hidden:true,locked:true});
  const other=layer('text','Title');
  const project=validate(JSON.parse(JSON.stringify({...blank(),layers:[item,other]})));
  assert.equal(project.layers[0].groupName,'Decorations');
  assert.deepEqual(reorderLayer(project.layers,item.id,other.id,true).map(layer=>layer.id),[other.id,item.id]);
  const copy=reusableLayer(project.layers[0]);
  for (const key of ['id','name','x','y','groupId','hidden','locked']) assert.ok(!Object.hasOwn(copy,key));
  assert.equal(copy.kind,'bubble');
});

test('library manifest IDs are unique and search can cross categories', async () => {
  const assets = (await Promise.all(packs.map(async pack => (await pack.load()).default))).flat();
  assert.equal(new Set(assets.map(item => item.id)).size,assets.length);
  assert.ok(categories.every(category => assets.some(item => item.category === category)));
  const bubbles = await findAssets('Gaming','speech bubble',[],[]);
  assert.ok(bubbles.some(item => item.id === 'speech-bubble'));
  const recent = await findAssets('Recent','',[],['classic-frame','speech-bubble']);
  assert.deepEqual(recent.map(item => item.id),['classic-frame','speech-bubble']);
  assert.deepEqual((await findAssets('Favorites','',['glyph-happy'],[])).map(item => item.id),['glyph-happy']);
  assert.ok((await findAssets('Featured','sci-fi angular',[],[])).some(item => item.id === 'sci-fi-caption'));
  assert.ok((await findAssets('Illustrations','',[],[])).some(item => item.id === 'graphic-planet'));
  assert.ok((await findAssets('Labels & Badges','',[],[])).some(item => item.id === 'graphic-rosette'));
});

test('all template variants produce valid editable projects', () => {
  for (const [name,themes] of Object.entries(posterFamilies)) {
    for (const theme of themes) {
      const project = validate(makeTemplate(name,theme));
      assert.ok(project.layers.some(item => item.kind === 'image' && !item.src));
      assert.ok(project.layers.some(item => item.kind === 'text' && item.text.length));
    }
  }
  assert.equal(validate(makeTemplate('meme')).layers.filter(item => item.kind === 'text').length,2);
  assert.ok(validate(makeTemplate('achievement','Legendary',{title:'Explorer'})).layers.some(item => item.text === 'Explorer'));
  assert.equal(validate(makeTemplate('headline','Retro',{title:'Test headline'})).satire,true);
});

test('poster families expose genre-specific layers and distinct photo placements', () => {
  const comic = makeTemplate('Comic cover','Classic');
  const western = makeTemplate('Wanted poster','Western');
  const movie = makeTemplate('Movie poster','Action');
  assert.ok(comic.layers.some(item => item.kind === 'bubble' && item.name === 'Cover dialogue'));
  assert.ok(western.layers.some(item => item.kind === 'text' && item.name === 'Reward'));
  assert.ok(movie.layers.some(item => item.kind === 'text' && item.name === 'Billing block'));
  const placement = project => {
    const {x,y,w,h} = project.layers.find(item => item.kind === 'image');
    return [x,y,w,h].join(',');
  };
  assert.equal(new Set([comic,western,movie].map(placement)).size,3);
  assert.notEqual(placement(comic),placement(makeTemplate('Comic cover','Manga')));
  assert.notEqual(placement(western),placement(makeTemplate('Wanted poster','Futuristic')));
  assert.notEqual(placement(movie),placement(makeTemplate('Movie poster','Romance')));
  assert.notEqual(placement(makeTemplate('Trading card','Sports')),placement(makeTemplate('Trading card','Fantasy')));
  assert.notEqual(placement(makeTemplate('Magazine cover','Technology')),placement(makeTemplate('Magazine cover','Fashion')));
  assert.notEqual(placement(makeTemplate('Gaming profile','Fantasy')),placement(makeTemplate('Gaming profile','Arcade')));
});

test('frame catalog has multiple finish groups and valid editable layers', async () => {
  const frames = await findAssets('Frames','',[],[]);
  assert.ok(frames.length >= 25);
  assert.ok(new Set(frames.map(item => item.subcategory)).size >= 5);
  assert.ok(frames.some(item => item.props.variant === 'comic-manga'));
  assert.ok(frames.some(item => item.props.variant === 'botanical'));
  for (const item of frames) validate({...blank(),layers:[layer('frame',item.name,item.props)]});
});

test('curated collections cover each subject and expose editable original variants', async () => {
  for (const category of categories) {
    const entries = await findAssets(category,'',[],[]);
    const original = entries.find(item => ['procedural canvas','official brand mark'].includes(item.format));
    assert.ok(original,category + ' should have original artwork or official marks');
    validate({...blank(),layers:[layer(original.props.kind,original.name,original.props)]});
  }
  assert.ok((await findAssets('Comics','',[],[])).filter(item => item.props.kind === 'frame').length >= 6);
  assert.ok((await findAssets('Gaming','',[],[])).filter(item => item.props.variant?.startsWith('panel-')).length >= 12);
  assert.ok((await findAssets('Featured','neon ghost wink',[],[])).some(item => item.props.expression === 'wink'));
  assert.ok((await findAssets('Accessories','varsity hat',[],[])).some(item => item.name === 'Varsity cap'));
});

test('social marks have local PNGs and previews, search aliases, and uncropped image placement', async () => {
  const marks=await findAssets('Social Media','',[],[]);
  const editor=new URL('../public/creator-studio/photo/editor.js',import.meta.url);
  assert.equal(marks.length,28);
  for (const mark of marks) {
    const original=await readFile(new URL(mark.source,editor));
    assert.equal(original.subarray(1,4).toString(),'PNG');
    const thumb=await readFile(new URL(mark.thumbnail,editor));
    assert.equal(thumb.subarray(8,12).toString(),'WEBP');
    assert.equal(new URL(mark.guidelines).protocol,'https:');
  }
  const twitter=await findAssets('Featured','twitter logo',[],[]);
  assert.ok(twitter.some(mark=>mark.id==='social-x-black'));
  assert.deepEqual(photoPlacement({brandMark:'social-x-black',fit:'cover',w:200,h:100},{width:300,height:300}),
    [0,0,300,300,50,0,100,100]);
});

test('procedural generators respect name, style and affix options', () => {
  assert.match(characterName('first'),/^[A-Z][a-z]+$/);
  assert.match(characterName('last',false),/^[A-Z][a-z]+$/);
  assert.match(characterName(),/^[A-Z][a-z]+ [A-Z][a-z]+$/);
  for (const style of Object.keys(styles)) {
    assert.match(gamertag({style,prefix:'X_',suffix:'_Q',numbers:true}),/^X_[A-Za-z]+_Q\d{2,3}$/);
    assert.match(guildName({style,kind:'Clan',prefix:'The',suffix:'United'}),/^The .+ United$/);
  }
  assert.ok(funnyHeadline().length > 20);
  assert.ok(funnyHeadline(false).length > 20);
});
