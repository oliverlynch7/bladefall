/* Only presentation waits. XP, class choices, quest progress and loot stay game-owned. */
(function(root){
'use strict';
const states=new WeakMap();
function threatened(g){
 const p=g?.p;
 if(!p||p.dead||p.downed||p.hp<=0)return false;
 if(g._siege?.danger||p.hurtFlash>0||p.dodgeTimer>0||g.hydraArena&&!g.hydraArena.freed||
   g.kingFinal||g.marksmanArena?.ride||g.voyage||g.expedition?.active||g.rescue&&!g.rescue.escaped)return true;
 if(g.boss?.active&&!g.boss.dead&&g.boss.hp>0&&!g.hub)return true;
 const near=(q,d,h)=>Math.abs((q.y||0)-(p.y||0))<h&&Math.hypot(q.x-p.x,q.z-p.z)<d;
 return (g.enemies||[]).some(e=>e.active&&!e.dead&&e.hp>0&&!e.encReturning&&!e.dummy&&!e.practice&&near(e,560,105))||
  (g.projectiles||[]).some(q=>q.owner==='enemy'&&!q.visual&&q.life>0&&near(q,510,140))||
  (g.shockwaves||[]).some(q=>!q.hitPlayer&&near(q,(q.r||0)+170,80));
}
function update(g,dt){
 if(!g?.p)return;
 let s=states.get(g);
 if(!s||s.p!==g.p||s.scene!==g.enemies){s={p:g.p,scene:g.enemies,wait:0};states.set(g,s)}
 s.wait=threatened(g)?1.45:Math.max(0,s.wait-dt);
}
function danger(g){return states.get(g)?.wait>0}
function busy(g){
 if(!g?.p)return false;
 return !!(danger(g)||g.storyState?.conversation||g._arrivalLine||g.lootCard||g._siege?.cue||
   root.BFChestReveal?.active||root.BFAerth?.shot||root.BF_LOADING?.active||
   root.document?.getElementById?.('storycard')?.classList?.contains('show'));
}
// Pause an arrival's reading time while a more urgent message owns the same space.
function present(g,play){
 const el=root.document?.getElementById('storycard');
 if(!el)return;
 const priority=!play||danger(g)||!!(root.BFChestReveal?.active||g?.lootCard||g?._siege?.cue||root.BFAerth?.shot||root.BF_LOADING?.active);
 root.document.body?.classList.toggle('field-priority',priority);
 if(!el.classList.contains('show'))return;
 const t=performance.now();
 if(!priority&&!document.hidden)el._left-=Math.min(120,t-el._read);
 el._read=t;
 if(el._left<=0)el.classList.remove('show');
}
function choice(g){return busy(g)||!!(g?.p&&(!g.p.onGround&&!g.p.dragonRide||g.p.charging||g.p.attackHeld))}
root.BFFieldFocus={update,danger,busy,choice,threatened,present};
if(typeof module!=='undefined')module.exports=root.BFFieldFocus;
})(globalThis);
