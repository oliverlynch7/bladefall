// Rank-ten pieces are authored in torso space. Moving pieces use local coordinates
// around their actual hinge, mast, spine or suspension point.
export function mastery(cls,{armor:A,silk:B,gold:G,jewel:J,leather:L,silver:W,deep:D,
 cream:C,crimson:R,oval:o,crystal:d,path:p,taper:t,arc,gear,group,surface}){
 const both=fn=>{for(const s of [-1,1])fn(s)};
 const line=(m,a,b,w)=>p(m,[a,b],w);
 const edge=(m,f,w=.45)=>p(m,Array.from({length:13},(_,i)=>f(i/12)),w);
 function skull(x,y,z,k){
  o(C,x,y,z,5*k,4.6*k,3*k);o(C,x,y-3.9*k,z,3.3*k,1.9*k,2.1*k);
  for(const f of [-1,1]){
   both(s=>{
    o(D,x+s*2*k,y,z+f*2.65*k,1.68*k,1.83*k,.56*k,s*.25);
    o(J,x+s*2*k,y,z+f*3.14*k,.69*k,.77*k,.3*k);
    line(D,[x+k*s,y-3.7*k,z+f*2*k],[x+k*s,y-5.4*k,z+f*2*k],k*.24);
   });
   d(D,x,y-2*k,z+f*2.85*k,.6*k,1*k)
  }
 }
 // A stitched pennant hangs from its top edge. The free end folds back on itself.
 function banner(s,x,y,w,h,cloth,draw){
  const panel=(u,v)=>[s*((u-.5)*w+v*4),-v*h+v**4*(1-Math.abs(2*u-1))*6,
   1.4*Math.sin(5*u+v*4)-v*v*5];
  line(G,[s*(x-w/2-1),y,-17],[s*(x+w/2+1),y,-17],.7);
  group([s*x,y,-17],(g,u)=>{g.rotation.x=.08*Math.sin(u*2+s);g.rotation.y=s*.12*Math.sin(u*1.7)},()=>{
   surface(cloth,panel,12,12);
   for(const u of [.035,.965])edge(G,v=>panel(u,v));
   edge(G,u=>panel(u,.96));draw()
  })
 }
 function standard(s,x,y){
  line(L,[s*6,42,-14],[s*x,y,-17],1.1);

  d(G,s*x,y+3,-17,2.4,6,-s*.28);d(J,s*x,y+3,-15.4,1.2,3,-s*.28)
 }
 function wing(s,fire){
  group([s*10,62,-12],(g,u)=>{
   g.rotation.z=s*(fire?.09:.055)*Math.sin(u*(fire?3:1.7));
   g.rotation.y=s*(.2+.09*Math.cos(u*1.9))
  },()=>{
   // A phoenix sweeps outwards in tongues of flame. Flight feathers overlap downwards.
   for(let j=0;j<7;j++){
    const x=s*(fire?27+5*Math.sin(j*.67):31-j*1.68),y=fire?31-j*8:36-j*10.5;
    if(fire){
     const pts=[[0,0,0],[x*.54,5-j*3,-3],[x*.86,y-10,-5],[x,y,-7]];
     t(j%2?G:R,pts,5.7,.48);
     t(J,pts.map(([a,b,c])=>[a*.92,b+1,c+1.8]),2.7,.42)
    }else{
     // Broad white vanes curve along a blue quill.
     const vane=(u,v)=>{
      const w=Math.sin(Math.PI*v)**.68*(u-.5)*11;
      const length=Math.hypot(x,y);
      return [x*v-s*w*y/length,y*v+7*Math.sin(Math.PI*v)+w*Math.abs(x)/length,-v*7+1.8*Math.sin(u*Math.PI)]
     };
     surface(j%2?C:W,vane,6,14);
     edge(A,v=>vane(.5,v),.49);
     t(A,[[0,0,2],[x*.49,y*.34+5,-1],[x*.65,y*.57,-2]],3.35,.65)
    }
   }
   p(G,[[0,-4,3],[s*12,6,2],[s*19,19,-2]],1.3);
   d(J,12*s,6,3,3,6,-s*.66)
  })
 }
 switch(cls){
  case 'warrior':
   both(s=>{
    standard(s,26,84);
    banner(s,26,84,15,50,B,()=>{
     for(const f of [-1,1]){
      d(G,1*s,-14,3*f,2.4,9);line(G,[-4,-16,3*f],[5,-16,3*f],.9);
      d(J,s,-21,3*f,1.6,2.6)
     }
    });
    for(let i=0;i<3;i++)d(i===1?G:A,s*(16+i*3),68-i*4,-7,5.4,10,-s*.56)
   });break;
  case 'berserker':
   both(s=>group([s*15,62,-8],(g,u)=>g.rotation.z=s*.032*Math.sin(3*u),()=>{
    for(let j=0;j<4;j++){
     const x=s*(5+j*4),y=11-j*6;
     d(D,x,y,0,6.8,16-j,-s*(.43+j*.38));
     for(const f of [-1,1])p(J,[[x-s*4,y-4,f*3],[x,y+2,f*5],[x+s*2,y,f*5],[x+s*6,y+5,f*2]],.68)
    }
    t(G,[[s*5,-7,3],[s*16,-1,5],[s*21,11,5],[s*18,19,4]],4.4);
    for(let i=0;i<3;i++)d(C,s*(10+i*3),-6+i*3,7,1.8,4,-s*.35)
   }));break;
  case 'pirate':
   standard(1,28,90);
   both(s=>{
    o(G,s*19,65,-1,8,3,9);
    for(let i=0;i<6;i++)p(G,[[s*(13+i*2),66,7],[s*(20+i*1.8),63,4],[s*(22+i*1.8),53+i*.6,1]],.77);
    d(B,s*23,55,-2,7,18,-s*.27)
   });
   banner(1,28,90,20,30,D,()=>{
    for(const f of [-1,1])both(s=>line(C,[-5*s,-19,f*2],[8*s,-9,f*2],.74));
    skull(1,-12,0,1.14)
   });
   for(let i=0;i<3;i++){
    d(G,-5-i*2.7,55+i,12,1.65,2.5,.22);
    o(i===1?J:G,-5-i*2.7,52+i,12,1.55,1.55,.65)
   }
   break;
  case 'ninja':
   both(s=>{
    // Crossed saya with wrapped hilts, flat guards and paper seals.
    line(D,[-s*15,22,-19],[s*21,72,-18],2.36);
    line(G,[s*16,75,-17],[s*26,69,-17],.85);
    line(L,[s*21,72,-18],[s*32,87,-18],1.9);
    for(let j=0;j<6;j++)d(j===5?G:R,s*(22+j*1.85),74+j*2.5,-18,2.5,2,-s*.61);
    group([s*25,69,-16],(g,u)=>{g.rotation.z=s*(.24+.12*Math.sin(u*2+s));g.rotation.x=.1*Math.sin(u*3)},()=>{
     surface(R,(u,v)=>[(u-.5)*5,-v*19,-2*v],3,5);
     for(let i=0;i<3;i++)d(i===1?D:G,0,-4-i*5,-.45-i*.5,1.4,2)
    })
   });break;
  case 'bladedancer':
   both(s=>group([s*9,48,-16],(g,u)=>{g.rotation.z=s*.1*Math.sin(1.7*u);g.rotation.y=s*.18},()=>{
    const fan=(u,v)=>{
     const a=.39+u*1.98,r=8+v*22;
     return [s*r*Math.sin(a),r*Math.cos(a),v*1.7*Math.cos(16*Math.PI*u)]
    };
    surface(B,fan,32,6);
    for(let i=0;i<=8;i++){
     const a=i/8,pt=fan(a,1);
     line(G,[0,0,0],pt,.58);
     d(i%2?C:J,pt[0],pt[1],pt[2],1.47,5.5,-s*(.39+a*1.98))
    }
    edge(W,u=>fan(u,.77),.7);o(G,0,0,0,3,3,2)
   }));break;
  case 'reaper':
   both(s=>{
    const hook=(u,v)=>[s*(11+26*u+v*7*(1-u)),56+28*Math.sin(u*2.18)+v*12*(1-u),-14-4*u];
    surface(W,hook,20,5);edge(G,u=>hook(u,1),.75);edge(J,u=>hook(u,0),.62);
    line(G,[s*27,83,-16.5],[s*27,77,-17],.53);
    group([s*27,78,-17],(g,u)=>g.rotation.z=.12*Math.sin(u*1.9+s),()=>{
     for(let j=0;j<4;j++)arc(G,0,-2-j*3,0,1.65,.38);
     d(J,0,-18,0,4,7);
     for(const k of [-1,1])p(D,[[0,-10,0],[5*k,-18,0],[0,-27,0]],1);
     d(G,0,-27,0,1.6,4)
    })
   });break;
  case 'healer':
   both(s=>{
    // Layered lobes sit behind the upper arms. Gold ribs turn toward
    // the shoulders so the wand can rise independently in front.
    for(let j=0;j<5;j++){
     const petal=(u,v)=>[s*(9+v*(15+j*2.5)+Math.sin(Math.PI*v)*(u-.5)*9),56-j*3+v*(30-j*10)+Math.sin(Math.PI*v)*8,-14-j*.68-v*6+Math.sin(Math.PI*u)*2];
     surface(j%2?C:A,petal,7,13);
     for(const side of [0,1])edge(G,v=>petal(side,v),.52);
     edge(J,v=>petal(.5,v),.56);d(J,...petal(.5,.85),1.65,2.6,-s*.5);
    }
   });
   d(G,0,53,-18,6,11);d(J,0,54,-20,4,8);break;
  case 'paladin':
   both(s=>{
    // Enamel kite shields with raised sunbursts and crown points.
    const shield=(u,v)=>[s*(23+(u-.5)*19*(1-v*v)),73-v*36+5*Math.sin(Math.PI*u)*(1-v),-10+2*Math.sin(Math.PI*u)];
    surface(C,shield,12,10);
    for(const a of [0,1])edge(G,v=>shield(a,v),.96);
    edge(G,u=>shield(u,0),1);
    for(const f of [-1,1]){
     d(A,23*s,61,-10+f*3,6,14);
     line(G,[s*17,65,-10+f*5],[s*29,65,-10+f*5],1);
     d(J,s*23,65,-10+f*6,3,5)
    }
    group([23*s,76,-10],(g,u)=>g.position.y=76+.85*Math.sin(u*2),()=>{
     for(let i=-1;i<=1;i++)d(i?G:J,i*5,4-Math.abs(i)*3,0,2.2,i?6:11,-i*.34)
    })
   });break;
  case 'monk':
   both(s=>{
    for(let j=0;j<5;j++){
     const a=j*.42-.35;
     d(j%2?G:B,s*(14+12*Math.sin(a)),34+10*Math.cos(a),-13,5,13,-s*a)
    }
    group([s*27,58,-6],(g,u)=>g.position.y=58+2.1*Math.sin(1.6*u+s),()=>{
     for(let j=0;j<5;j++){
      const r=j===2?3.8:2.25;
      o(j===2?J:j%2?L:G,2*s*Math.sin(j),j*6.4-9,-j,r,r,r)
     }
    })
   });break;
  case 'ranger':
   both(s=>group([s*10,59,-14],(g,u)=>g.rotation.z=s*.043*Math.sin(u*1.6),()=>{
    p(L,[[0,0,0],[12*s,5,-3],[18*s,16,-5],[17*s,25,-6]],1.35);
    for(let j=0;j<7;j++){
     const x=s*(7+j*1.8),y=1+j*3.6,k=j%2?1:-1;
     surface(j%3?A:J,(u,v)=>{
      const w=(u-.5)*7*Math.sin(Math.PI*v);
      return [x+s*k*(11*v-w*.54),y+9*v+w,-4-2*v+Math.sin(Math.PI*u)]
     },6,8);
     line(G,[x,y,-2.95],[x+9*s*k,y+7.4,-4.52],.29)
    }
    for(let j=0;j<5;j++){
     const x=s*(13+j*4),y=-23+j*5;
     t(j%2?A:B,[[0,3,0],[s*(11+j*2),-3-j,-2],[x,y,-7]],4,.8);
     d(j%2?G:J,x,y,-6,1.28,2.9,-s*.44)
    }
   }));break;
  case 'beastmaster':
   both(s=>group([s*22,62,-7],(g,u)=>g.rotation.y=s*(.4+.055*Math.sin(1.4*u)),()=>{
    // Two guardian wolf heads emerging from the fur mantle.
    for(let i=0;i<5;i++)d(i%2?L:B,(i-2)*4,-6,0,4,11,-(i-2)*.34);
    o(A,0,3,1,10,9,8);o(L,0,0,8,6,4,4);o(D,0,1,12,3,2,1);
    for(const k of [-1,1]){
     d(A,k*6,11,-1,4,9,-k*.28);d(L,k*6,11,2,2.2,6,-k*.28);
     o(J,k*4.5,5,8,2.3,1.1,.85,k*.35);
     d(C,k*4,-4,10,1.5,5,-k*.13)
    }
   }));break;
  case 'skylancer':both(s=>wing(s,false));break;
  case 'mage':
   // A crystal-bound grimoire floats over one shoulder, projecting a star map.
   group([30,61,-7],(g,u)=>{g.position.y=61+2*Math.sin(u*1.7);g.rotation.z=.11*Math.sin(u);g.rotation.y=-.32},()=>{
    both(s=>{
     const page=(u,v)=>[s*u*11,8-16*v+u*3,3*Math.sin(u*Math.PI)-u];
     const cover=(u,v)=>[s*u*12,9-18*v+u*3,-2-u];
     surface(A,cover,5,5);
     for(const k of [.04,.96]){
      edge(G,v=>cover(k,v),.4);
      edge(G,u=>cover(u,k),.4)
     }
     d(G,s*6,1.5,-3,3.5,6);d(J,s*6,1.5,-5.6,1.7,3);
     d(C,s*6,1.5,-6.2,.65,3.3,Math.PI/2);
     surface(C,page,10,4);
     for(let i=0;i<5;i++)edge(i===1?J:G,u=>page(.15+.68*u,.2+i*.14),.3);
     d(G,s*11,2,-2,1.1,10)
    });
    d(J,0,0,1,1.65,9);d(J,0,17,0,4,7)
   });
   group([-28,63,-12],(g,u)=>g.rotation.z=.12*Math.sin(u*1.3),()=>{
    const stars=[[10,16,0],[1,21,2],[-7,10,0],[2,3,-1],[-8,-7,0],[3,-17,2]];
    for(const [i,pt] of stars.entries()){
     if(i)line(W,stars[i-1],pt,.44);
     d(J,...pt,1.85,i===2?6:3.5);d(C,...pt,1,3,Math.PI/2)
    }
   });
   both(s=>{for(let i=0;i<3;i++)d(i===1?J:A,s*(17+4*i),66-i*4,-6,3,10,-s*(.42+i*.27))});
   break;
  case 'pyromancer':both(s=>wing(s,true));break;
  case 'stormcaller':
   both(s=>{
    line(G,[s*10,51,-11],[s*26,76,-9],1.3);
    d(D,26*s,76,-9,6,12);d(J,26*s,76,-5,3.4,9);
    group([s*26,76,-8],(g,u)=>{
     const pulse=Math.sin(u*3.5+s);
     g.scale.set(1+.1*pulse,.93+.09*Math.cos(u*4+s),1);g.rotation.y=s*.16*pulse
    },()=>{
     for(const k of [-1,1]){
      const a=[[0,0,0],[s*8,k*8,0],[s*4,k*9,0],[s*12,k*21,1],[s*7,k*20,1],[s*10,k*(k===1?28:39),1]];
      for(let i=1;i<a.length;i++)line(J,a[i-1],a[i],1.54-i*.16);
      line(W,a[3],[s*16,k*18,1],.64)
     }
    })
   });break;
  case 'warlock':
   both(s=>group([s*10,60,-13],(g,u)=>g.rotation.y=s*(.25+.12*Math.sin(1.5*u)),()=>{
    const spine=[s*18,21,-3];
    const tips=[[s*29,8,-6],[s*23,-13,-9],[s*17,-25,-8],[s*5,-16,-5],[0,0,0]];
    for(let i=1;i<tips.length;i++){
     const a=tips[i-1],b=tips[i];
     surface(i%2?B:A,(u,v)=>spine.map((q,n)=>q*(1-v)+v*(a[n]*(1-u)+b[n]*u+(n===1?6*v*Math.sin(Math.PI*u):0))),8,5)
    }
    for(const pt of tips)line(D,spine,pt,1.1);
    d(G,...spine,3.4,8,-s*.4);d(J,s*18,21,0,2,5);
    o(D,s*17,3,0,6,3.8,2,s*.2);o(J,s*17,3,2,4.4,2.5,1,s*.2);d(D,s*17,3,3,1,2.7)
   }));break;
  case 'necromancer':
   both(s=>{
    for(let i=0;i<3;i++){
     const x=s*(23+(i===1?11:3)),y=81-i*19;
     group([x,y,-13],(g,u)=>{
      g.position.y=y+1.9*Math.sin(1.8*u+i+s);
      g.rotation.y=s*(.22+.19*Math.cos(1.5*u+i))
     },()=>{
      skull(0,0,0,i===1?1.25:.94);
      t(J,[[0,-4,0],[-s*3,-10,-2],[s*2,-17,-5]],2.4,.47)
     })
    }
   });break;
  case 'chronomancer':
   // The dial is bolted to the back. Only the hands and meshed gears turn.
   both(s=>{
    line(G,[s*6,57,-20],[s*24,66,-16],1.65);
    line(G,[s*12,53,-19],[s*29,47,-15],1.28)
   });
   o(D,0,59,-20,18,18,2);arc(G,0,59,-22,18,1.25);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6;d(i%3?G:J,15*Math.sin(a),59+15*Math.cos(a),-23,1,i%3?1.6:2.6,-a)
   }
   group([0,59,-24],(g,u)=>g.rotation.z=u*.53,()=>d(J,0,6,0,1.3,8));
   group([0,59,-25],(g,u)=>g.rotation.z=1.5+u*.53/12,()=>d(G,0,4,0,1.8,6));
   both(s=>{
    group([s*24,66,-14],(g,u)=>g.rotation.z=s*u*.46,()=>gear(0,0,0,11,16));
    group([s*29,47,-14],(g,u)=>g.rotation.z=-s*u*.92,()=>gear(0,0,0,6,8));
    d(G,s*22,81,-14,4,9);d(J,s*22,81,-11,2.7,6)
   });break
 }
}
