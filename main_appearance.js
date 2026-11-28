'use strict';

const MAIN_LOOK_CHOICES={
 body:[['boy','Nam'],['girl','Nữ']],
 hair:[['original','Nâu'],['ink','Đen']],
 outfit:[['original','Áo kem'],['jade','Áo xanh rêu']],
 shoes:[['original','Mặc định'],['leather','Nâu da']],
 expression:[['original','Bình thường'],['happy','Vui'],['surprised','Ngạc nhiên']]
};
const MAIN_LOOK_LABELS={body:'Dáng người',hair:'Màu tóc',outfit:'Quần áo',shoes:'Giày',expression:'Biểu cảm khi đứng'};
const MAIN_LOOK_STORAGE='tnvq_player_appearance_v1';
const mainLookBitmaps=new WeakMap(),mainLookPortraits=new Map();
const mainGirlRoot='Asset/Sprites/MainCharacters/main/looks/girl/';
const mainGirlWalk=dir=>[1,2,3,4].map(frame=>mainGirlRoot+dir+'_'+frame+'.png');
const mainGirlIdle=dir=>mainGirlRoot+dir+'_idle.png';
const mainGirlCharacter={
 id:'main-girl',name:'Nữ',mirrorIdleLeft:true,
 frames:{down:mainGirlWalk('down'),up:mainGirlWalk('up'),right:mainGirlWalk('right')},
 diagonal:{down_right:mainGirlWalk('down_right'),up_right:mainGirlWalk('up_right')},
 idle:{down:[mainGirlIdle('down')],up:[mainGirlIdle('up')],right:[mainGirlIdle('right')],left:[mainGirlIdle('right')],
  down_right:[mainGirlIdle('down_right')],up_right:[mainGirlIdle('up_right')]}
};

function mainLookNormalize(raw){
 return Object.fromEntries(Object.entries(MAIN_LOOK_CHOICES).map(([part,choices])=>[
  part,choices.some(([value])=>value===raw?.[part])?raw[part]:choices[0][0]
 ]));
}

function mainLookSaved(){
 try{return mainLookNormalize(JSON.parse(sessionStorage.getItem(MAIN_LOOK_STORAGE)||'null'));}
 catch{return mainLookNormalize();}
}

function mainLookRamp(lo,hi,value){return Math.min(1,Math.max(0,(value-lo)/(hi-lo)));}

function mainLookTint(pixels,width,height,look){
 for(let y=0;y<height;y++){
  const v=(y+.5)/height;
  for(let x=0;x<width;x++){
   const i=(y*width+x)*4;
   if(!pixels[i+3])continue;
   const r=pixels[i],g=pixels[i+1],b=pixels[i+2],warm=r-g;
   let amount=0,delta;
   if(look.hair==='ink'&&v<.44){
    amount=(1-mainLookRamp(.25,.43,v))*(1-mainLookRamp(110,164,r))*mainLookRamp(8,24,r-b);
    delta=[-32,-15,7];
   }else if(look.outfit==='jade'&&v>.40&&v<.67){
    amount=mainLookRamp(.40,.45,v)*(1-mainLookRamp(.625,.67,v))*mainLookRamp(112,160,g)*(1-mainLookRamp(22,49,warm));
    delta=[-104,-54,-42];
   }else if(look.shoes==='leather'&&v>.84){
    amount=mainLookRamp(.84,.91,v)*mainLookRamp(32,67,g)*(1-mainLookRamp(155,213,g))*(1-mainLookRamp(33,58,warm));
    delta=[39,12,-11];
   }
   if(amount)for(let channel=0;channel<3;channel++)pixels[i+channel]+=delta[channel]*amount;
  }
 }
}

// SVG path coordinates describe a mouth layer registered to the painted front portrait.
const mainLookMouthPaths={
 happy:'M-4.4 -1.5 Q0 .7 4.4 -1.5 Q3.1 3.3 0 3.4 Q-3.1 3.3 -4.4 -1.5Z',
 surprised:'M0 -2.9 C3.6 -2.9 3.5 3.5 0 3.5 C-3.5 3.5 -3.6 -2.9 0 -2.9Z'
};
function mainLookDrawExpression(brush,img,look){
 if(look.expression==='original')return;
 const file=(img.currentSrc||img.src||'').split('?')[0].split('/').pop();
 const anchors={
  'main_017.png':[52,85.5], 'main_018.png':[56,84.5], 'down_idle.png':[60,86]
 };
 const point=anchors[file];if(!point)return;
 const [x,y]=point,skin=brush.getImageData(x-7,y-2,1,1).data;
 const patch=brush.createRadialGradient(x,y,2,x,y,7.5);
 patch.addColorStop(0,`rgb(${skin[0]} ${skin[1]} ${skin[2]})`);
 patch.addColorStop(.62,`rgb(${skin[0]} ${skin[1]} ${skin[2]})`);
 patch.addColorStop(1,`rgb(${skin[0]} ${skin[1]} ${skin[2]} / 0)`);
 brush.save();brush.fillStyle=patch;brush.fillRect(x-8,y-8,16,16);
 brush.translate(x,y);brush.fillStyle='#773b32';
 brush.fill(new Path2D(mainLookMouthPaths[look.expression]));
 if(look.expression==='happy'){
  brush.fillStyle='#e99281';brush.fill(new Path2D('M-2.3 1.7 Q0 .8 2.3 1.7 Q1.3 2.8 0 2.8 Q-1.3 2.8 -2.3 1.7Z'));
 }
 brush.restore();
}

function mainLookBitmap(img,look){
 if(!look||['hair','outfit','shoes','expression'].every(key=>look[key]==='original'))return img;
 const signature=[look.hair,look.outfit,look.shoes,look.expression].join('/');
 const cached=mainLookBitmaps.get(img);
 if(cached?.signature===signature)return cached.canvas;
 const canvas=document.createElement('canvas'),w=img.naturalWidth,h=img.naturalHeight;
 canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d',{willReadFrequently:true});
 try{
  g.drawImage(img,0,0);
  if(['hair','outfit','shoes'].some(key=>look[key]!=='original')){
   const data=g.getImageData(0,0,w,h);mainLookTint(data.data,w,h,look);g.putImageData(data,0,0);
  }
  mainLookDrawExpression(g,img,look);
 }catch(error){console.warn('Player appearance bitmap unavailable',error);return img;}
 mainLookBitmaps.set(img,{signature,canvas});return canvas;
}

function chooseMainAppearance(baseMain,confirmed){
 const dialog=$('mainLookDialog'),form=$('mainLookForm'),fields=$('mainLookFields');
 const canvas=$('mainLookPreview'),g=canvas.getContext('2d');
 const message=$('mainLookStatus'),submit=$('mainLookStart');
 const initial=mainLookSaved();
 const selects={};
 fields.replaceChildren();
 for(const [part,choices] of Object.entries(MAIN_LOOK_CHOICES)){
  const label=document.createElement('label'),select=document.createElement('select');
  for(const [value,text] of choices)select.add(new Option(text,value));
  select.value=initial[part];select.name=part;label.append(MAIN_LOOK_LABELS[part],select);
  selects[part]=select;fields.append(label);
 }
 const getLook=()=>mainLookNormalize(Object.fromEntries(Object.entries(selects).map(([part,select])=>[part,select.value])));
 const character=look=>look.body==='girl'?mainGirlCharacter:baseMain;
 let previewVersion=0;
 const update=async()=>{
  const version=++previewVersion,look=getLook(),char=character(look);
  submit.disabled=true;message.textContent='Đang tải ảnh nhân vật…';
  const url=char.idle?.down?.[0]||char.frames?.down?.[0];
  if(!mainLookPortraits.has(url)){
   const image=new Image();
   const loading=new Promise((resolve,reject)=>{
    image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Missing player portrait'));
    image.src=url;
   });
   mainLookPortraits.set(url,loading);
  }
  try{
   const image=await mainLookPortraits.get(url);if(version!==previewVersion)return;
   g.clearRect(0,0,canvas.width,canvas.height);g.imageSmoothingQuality='high';
   const h=canvas.height-32,w=h*image.naturalWidth/image.naturalHeight;
   wm48DrawMainArt(g,image,(canvas.width-w)/2,12,w,h,look);
   message.textContent='';submit.disabled=false;
  }catch{
   mainLookPortraits.delete(url);
   if(version===previewVersion)message.textContent='Không tải được ảnh. Thử chọn dáng khác.';
  }
 };
 form.onchange=update;
 form.onsubmit=event=>{
  event.preventDefault();if(submit.disabled)return;
  const look=getLook();try{sessionStorage.setItem(MAIN_LOOK_STORAGE,JSON.stringify(look));}catch{}
  dialog.close();confirmed(character(look),look);
 };
 dialog.oncancel=event=>event.preventDefault();
 dialog.showModal();update();
}
