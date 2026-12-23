(function(root){
'use strict';
const slots=['helmet','chest','legs','amulet','ring'];
const labels=['Head','Chest','Legs','Amulet','Ring'];
const dyes={vigor:'#ff8a82',might:'#ffce6a',mystic:'#c47bff',swift:'#7ec46a',haste:'#ffb060',keen:'#ffd24a',warding:'#7ccfff',sanguine:'#fa6182',nimble:'#9fe0eb',focus:'#ccb6ff',gilded:'#ffd45a'};
const grades=['common','uncommon','rare','epic','legendary','mythic'],metals=['#aa9482','#68c4a7','#8fc5fa','#dfaeff','#ffce66','#ff9460'];
const known=s=>typeof s==='string'&&s.length<29&&Object.hasOwn(dyes,s.split('.')[0])&&grades.includes(s.split('.')[1])&&s.split('.').length===2;
function code(item){const q=item&&item.type+'.'+item.rarity;return known(q)?q:''}
function polish(m){
 const n=m?.fieldBook?.refuge?.pages?.length||0;
 return n>=8?3:n>=5?2:n>=2?1:0;
}
function cloth(s,etch=0){
 if(!known(s))return null;
 const [type,grade]=s.split('.'),tier=grades.indexOf(grade);
 return {tier,tint:dyes[type],trim:metals[tier],etch:tier>=4&&[1,2,3].includes(etch)?etch:0};
}
const light=Object.freeze({dawn:'#ffb462',frost:'#83e7ff',spark:'#adf7a1',gloam:'#bb99ff'});
const signals=['none','dawn','frost','spark','gloam'];
function pack(v){return slots.map((k,i)=>known(v?.[i])?v[i]:'')}
function read(q){
 const cabinet={};
 for(const slot of slots)cabinet[slot]=Array.from(new Set(Array.isArray(q?.cabinet?.[slot])?q.cabinet[slot].filter(known):[])).slice(0,66);
 const chosen=slots.map((s,i)=>q?.chosen?.[i]==='hide'?'hide':cabinet[s].includes(q?.chosen?.[i])?q.chosen[i]:'');
 return {cabinet,chosen,aura:signals.includes(q?.aura)?q.aura:'none'};
}
function collect(m,o){
 const s=code(o);if(!s||!slots.includes(o.slot)||!m?.fieldBook)return;
 const c=(m.fieldBook.attire??=read()).cabinet[o.slot];if(!c.includes(s))c.push(s);
}
function current(m,p){
 if(m.showArmor===false)return [];
 const c=m.fieldBook?.attire?.chosen;
 return slots.map((k,i)=>c?.[i]==='hide'?'':c?.[i]||code(p?.gear?.[k]));
}
function dress(host,m,p,change){
 const book=m.fieldBook;if(!book)return;
 for(const item of [...Object.values(p.gear||{}),...(m.stash||[]).map(it=>it.armor||it.trinket)])collect(m,item);
 const a=book.attire??=read(),pane=document.createElement('details');
 pane.className='tailor';pane.innerHTML='<summary>Armor designs &amp; aura</summary><p>Keep the stats you have. Wear the pattern of any piece you’ve collected.</p>';
 function choice(name,items,value,edit){
  const label=document.createElement('label'),picker=document.createElement('select');
  label.textContent=name;for(const [id,caption]of items)picker.add(new Option(caption,id));
  picker.value=value;picker.onchange=()=>{edit(picker.value);change()};
  label.append(picker);pane.append(label)
 }
 const cap=s=>s[0].toUpperCase()+s.slice(1);
 slots.forEach((k,i)=>choice(labels[i],[['','Follow equipment'],['hide','Class outfit'],...a.cabinet[k].map(s=>[s,s.split('.').reverse().map(cap).join(' · ')])],a.chosen[i],v=>{a.chosen[i]=v;m.showArmor=true}));
 choice('Aura',signals.map((s,i)=>[s,['Off','Dawn embers','Winter light','Fireflies','Twilight'][i]]),a.aura,v=>a.aura=v);
 const progress=polish(m),msg=document.createElement('p');
 msg.textContent=progress===3?'The archive is complete. All three engravings shine on legendary and mythic designs.':'Recover '+[2,5,8][progress]+' pages to add the next engraving to legendary and mythic designs. You have '+(book.refuge?.pages?.length||0)+' of 8.';
 pane.append(msg);
 const grid=document.createElement('div');grid.append(...pane.querySelectorAll('label'));pane.append(grid);
 host.after(pane);
}
root.BFAttire={polish,light,code,pack,current,read,cloth,dress,collect,slots};
if(typeof module!=='undefined')module.exports=root.BFAttire;
})(globalThis);
