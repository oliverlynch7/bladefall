import {kit,tau} from './sculpt-rig.js';
const {egg,group,horn,rod,patch,tube,ring,loop,mesh}=kit();
const ink='#191726',bone='#fff1cf',brass='#bd8443';
const tip=(p,c,a,b,d,r,k=.78)=>horn(p,c,[[...a,r],[...b,r*.7],[...d,.001]],k,.019,9,9);
const even=[-1,1];
function eye(p,x,y,z,r,c,s=1){
 const g=group(p,x,y,z,s*.14,0,s*.32);
 egg(g,ink,0,0,0,r,r*.813,r*.762);
 egg(g,'+'+c,0,0,.411*r,.671*r,.621*r,.472*r);
 egg(g,ink,0,0,.839*r,r*.231,.529*r,.121*r);
 egg(g,bone,-.297*r,.269*r,.913*r,.143*r,.12*r,.083*r)
}
// Flight surfaces sweep back from a continuous leading edge. Individual ribs meet the scallops.
function wing(a,s,c,d,l,ray){
 const at=(u,t)=>{
  const w=Math.sin(u*Math.PI),h=(1-u**3)*(.56+w*.744);
  return [s*(.227+u*1.506),1.324+(ray?.299:.894)*w+.203*u-(ray?.281:.949)*t*h+.073*Math.cos(8*Math.PI*u)*t*t,
    -.039-.268*u-(ray?1.531:.639)*t*h+(ray?.641:.12)*w]
 };
 patch(a,c,at,32,8);
 const edge=Array.from({length:25},(_,j)=>at(j/24,0));
 tube(a,d,edge,.055);
 for(let j=0;j<5;j++){
  const u=.125+j*.208;
  tip(a,j===4?l:d,at(.42,.01),at(.22+u*.5,.41),at(u,1),.041)
 }
 if(ray)for(let j=0;j<7;j++)egg(a,'+'+l,...at(.18+j*.097,.228),.037,.035,.041);
}
export function apparition(o,id,c,d,l){
 const h=o.head,b=o.body,t=o.tail;
 switch(id){
 case 'flyer':
  // A long-eared leaf-nosed bat with folded thumb spurs.
  egg(b,d,0,1.138,-.053,.309,.486,.297,-.038,-.437);
  egg(h,c,0,1.46,.129,.362,.318,.331);
  egg(h,ink,0,1.337,.418,.206,.129,.117);
  egg(h,'#a86c83',0,1.423,.513,.093,.052,.071);
  tip(h,'#b88991',[0,1.406,.526],[0,1.535,.558],[0,1.63,.52],.059);
  for(const s of even){
   wing(o[s<0?'armL':'armR'],s,'#6c3759','#382337','#ca996a',false);
   egg(h,d,s*.29,1.73,.05,.129,.35,.103,-s*.416,-.114);
   egg(h,'#a96170',s*.302,1.774,.097,.089,.264,.071,-s*.416,-.114);
   eye(h,s*.156,1.503,.416,.077,l,s);
   tip(h,bone,[s*.121,1.363,.501],[s*.114,1.266,.516],[s*.092,1.179,.499],.042);
   for(let j=0;j<4;j++)tip(b,j%2?'#a26976':c,[s*.131,1.39-j*.041,.154],[s*.307,1.275-.046*j,.116],[s*.347,1.229-.096*j,.01],.072)
  }
  tip(t,d,[0,.966,-.168],[0,.619,-.447],[0,.493,-.833],.137);
  return .92;
 case 'galewisp':
  // A translucent-looking sky ray. The tail and paired cephalic fins curl in opposite directions.
  egg(b,d,0,1.356,-.122,.681,.198,1.028,0,-.122);
  egg(b,c,0,1.424,.139,.581,.183,.682);
  for(const s of even){
   wing(o[s===1?'armR':'armL'],s,'#73c7ca','#c4f5da','#abfdf6',true);
   eye(b,s*.353,1.458,.656,.081,l,s);
   horn(b,'#d0ffe1',[[s*.248,1.303,.467,.146],[s*.317,1.239,.909,.101],[s*.482,1.418,1.134,.047],[s*.398,1.572,1.117,.004]]);
   for(let j=0;j<3;j++)tip(b,l,[s*.09,1.579,.152-j*.167],[s*.122,1.689,-.112-j*.193],[s*.14,1.552,-.481-j*.196],.057)
  }
  horn(t,c,[[0,1.339,-.619,.157],[0,1.113,-1.104,.103],[.049,.832,-1.652,.054],[.267,.551,-1.969,.031],[.379,.422,-2.171,0]]);
  return .675;
 case 'shadeling':
  horn(b,d,[[0,1.65,.029,.256],[0,1.287,-.039,.455],[-.106,.669,-.194,.251],[.093,.192,-.508,.107],[.445,.148,-.66,0]]);
  egg(h,'#302039',0,1.576,.059,.422,.508,.339);
  egg(h,ink,0,1.541,.261,.322,.359,.173);
  for(const s of even){
   tip(h,'+'+l,[s*.244,1.633,.354],[s*.131,1.568,.421],[s*.039,1.543,.438],.039);
   for(let j=0;j<4;j++){
    const p=o[s>0?'armR':'armL'],x=s*(.361+.138*j);
    horn(p,j%2?'#452452':'#321b4a',[[s*.223,1.51,.039,.148],[x,1.457-.057*j,-.072,.193],[x*1.202,.758-j*.094,-.146,.094],[x*1.389,.526-.053*j,-.655,0]],.55)
   }
   tip(h,'#9770b1',[s*.265,1.798,.026],[s*.456,2.043,-.14],[s*.407,2.324,-.218],.105)
  }
  return 1;
 case 'voidtether':
  // A medusa bell, scalloped rim, internal eye and trailing filaments.
  patch(h,c,(u,v)=>{const a=tau*u,r=.699*Math.sin(v*1.682)*(1+.077*Math.cos(12*a));return [r*Math.sin(a),2.022-.62*v*v+.042*Math.cos(12*a)*v,r*Math.cos(a)]},48,12,true);
  egg(h,d,0,1.41,0,.721,.193,.721);
  eye(h,0,1.579,.675,.226,'#f388ed',0);
  for(let j=0;j<12;j++){
   const a=tau*j/12,x=Math.sin(a),z=Math.cos(a);
   const p=j%3?t:o[x>0?'armR':'armL'];
   horn(p,j%3?d:'#d562ff',[[.513*x,1.382,.513*z,.061],[.686*x,1,.681*z,.055],[.532*x,.441+.13*Math.cos(j),.53*z,.036],[x*.813,.137+.17*Math.sin(j*3),.813*z,.002]],.77,.071,7,11);
   egg(h,'+'+l,.726*x,1.399,.726*z,.047,.04,.043)
  }
  return .98;
 case 'sparkling':
  // Four dragonfly wings and a jointed gold conductor.
  egg(h,d,0,1.353,.471,.262,.216,.196);
  egg(b,brass,0,1.318,.027,.175,.185,.424);
  for(let i=0;i<8;i++){
   const r=.152-i*.012;
   egg(t,i%2?brass:'+'+l,0,1.272-.044*i,-.356-.181*i,r,r,.143)
  }
  for(const s of even){
   eye(h,s*.196,1.431,.594,.146,'#88fdff',s);
   for(let j=0;j<2;j++){
    const p=o[s>0?'armR':'armL'],at=(u,t)=>[s*(.107+u*(1.39-.263*j)),1.357+u*(.543-.296*j)+.077*Math.sin(3*u),.189-.399*j+(.225-.555*j)*u-.443*Math.sin(u*3.14159)**.75*t];
    patch(p,j?'#8b6bd0':'#ffdfa0',at,16,4);
    for(let k=0;k<=2;k++)tube(p,k===1?'#e8bb62':'#fff096',Array.from({length:9},(_,i)=>at(i/8,k/2)),.017)
   }
  }
  return .563;
 case 'toxling':
  egg(o.sac,'#8aaf38',0,.944,-.046,.669,.674,.65);
  egg(h,'#46643c',0,1.28,.334,.459,.321,.333);
  for(let j=0;j<30;j++){
   const y=2*j/30-1,r=Math.sqrt(1-y*y),x=Math.sin(j*2.4)*r,z=Math.cos(j*2.4)*r;
   if(z>.491&&y>.12)continue;
   tip(o.sac,j%3?'#d7ec6a':'#5b5527',[.603*x,.946+.601*y,.581*z],[.786*x,.96+.798*y,.788*z],[.941*x,.95+.933*y,.957*z],.077)
  }
  for(const s of even){
   eye(h,.257*s,1.323,.598,.106,l,s);
   tip(o[s>0?'armR':'armL'],d,[.489*s,1.119,.196],[.762*s,1.235,.187],[.939*s,1.478,.129],.138,.327)
  }
  egg(h,ink,0,1.175,.65,.123,.076,.046);
  return 1;
 case 'frostling':
  egg(b,'#4e7894',0,.906,-.021,.432,.53,.371);
  egg(h,'#80b6cb',0,1.497,.074,.519,.422,.391);
  for(const s of even){
   egg(h,'#c4eced',s*.193,1.47,.313,.254,.256,.135);
   eye(h,s*.188,1.481,.433,.139,'#41bcd2',s);
   tip(h,'#defdff',[s*.068,1.632,.352],[s*.384,1.799,.145],[s*.554,2.106,-.091],.125);
   for(let j=0;j<5;j++){
    tip(o[s===1?'armR':'armL'],j%2?'#92daff':'#bbecff',[s*.322,1.174-j*.072,.068],[s*(.511+j*.025),.991-j*.139,-.113],[s*(.881-j*.071),.663-.084*j,-.244],.112,.585);
    tip(b,j%2?c:'#cef9fe',[s*.126,1.131-.104*j,.251],[s*.134,1.012-.103*j,.35],[s*.131,.913-.114*j,.281],.094)
   }
   for(let j=-1;j<2;j++)tip(b,d,[s*.201+j*.064,.567,.051],[s*.201+j*.071,.304,.24],[s*.209+j*.083,.246,.367],.062)
  }
  tip(h,ink,[0,1.469,.398],[0,1.392,.537],[0,1.261,.511],.084);
  return 1;
 case 'emberling':
  // A coal salamander with a luminous throat and external gills.
  horn(b,d,[[0,1.367,.164,.246],[0,.969,-.063,.356],[0,.645,-.408,.217],[.226,.416,-.868,.113],[.639,.49,-1.135,0]]);
  egg(h,'#812d30',0,1.42,.18,.54,.299,.437);
  egg(b,'#ff9239',0,1.063,.166,.23,.278,.166);
  for(const s of even){
   eye(h,s*.314,1.467,.491,.082,l,s);
   for(let j=0;j<4;j++)tip(h,j%2?'#ef5528':'#ffad28',[s*.354,1.329+j*.059,.023],[s*.671,1.227+j*.173,-.069],[s*(.967-.109*j),1.181+j*.31,-.187],.093);
   for(let j=0;j<3;j++)tip(o[s>0?'armR':'armL'],c,[s*.219,1.153,.011],[s*.485,.873,.149],[s*(.433+.12*j),.642,.419-.127*j],.078)
  }
  return .94
 }
}
