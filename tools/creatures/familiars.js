import {anatomy,kit,step,tau} from './sculpt-rig.js';
const {egg,ring,loop,horn,tube,patch,band}=kit();
const ink='#201729',milk='#fff3cf',gold='!#efaf49',brass='!#a1582c',ice='+#a8fdff',fire='+#ff991d';
const S=[-1,1],side=s=>s<0?'L':'R';
const stance={
 // fore x, fore z, rear z, pivot height, neck pivot y/z, jaw pivot y/z, tail
 shepherd:[.295,.578,-.772,1.053,1.58,.818,1.459,1.213,-1.022],
 spiritwolf:[.295,.578,-.772,1.053,1.58,.818,1.459,1.213,-1.022],
 cinder:[.325,.524,-.797,.83,1.164,.857,1.058,1.24,-1.015],
 emberpup:[.303,.341,-.462,.633,1.026,.477,.957,1.095,-.683],
 sunwing:[.414,.501,-.71,.693,1.18,1.068,1.185,1.352,-1.087],
 stonewhelp:[.543,.391,-.73,.68,.692,.678,.591,1.18,-1.059]
};
const flyers={wisp:[1.33,.03],gravewraith:[1.241,.316],mender:[1.31,.212],coinsprite:[1.252,.093]};
export const familiars=[...Object.keys(stance),...Object.keys(flyers)].map(id=>'pet_'+id);
function tuft(p,c,a,b,r,k=0){
 horn(p,c,[[...a,r],[(a[0]+b[0])/2,(a[1]+b[1])/2+k,(a[2]+b[2])/2,r*.754],[...b,.001]],.87,0,9,7)
}
function eye(p,s,x,y,z,r,c,a=.41,slit=false){
 const dot=(col,dx,dy,dz,w,h,d)=>egg(p,col,s*(x+dx*r),y+dy*r,z+dz*r,w*r,h*r,d*r,.16*s,0,s*a);
 dot(ink,0,0,0,1.17,1.19,.58);dot(c,.152,-.031,.26,.96,.948,.54);
 dot(ink,.19,.018,.57,slit?.252:.621,.785,.368);
 dot('+#ffffff',.04,.47,.904,.229,.219,.106)
}
function ears(o,s,x,y,z,w,h,c,d){
 const p=o['ear'+side(s)];
 for(const inner of [false,true]){
  const r=w*(inner?.59:1);
  horn(p,inner?d:c,[[s*x,y,z+(inner?.076:0),r],[s*(x+w*.47),y+.39*h,z+(inner?.075:0),r*.931],
    [s*(x+w*.908),y+h*(inner?.722:.916),z-.042+(inner?.06:0),.26*r],
    [s*(x+w*.976),y+h*(inner?.82:1),z-.064+(inner?.041:0),.001]],.574,0,14,14)
 }
}
function tag(o,y,z,col){
 egg(o.body,brass,0,y,z,.115,.129,.056);
 ring(o.body,gold,0,y,z+.031,.099,.019);
 egg(o.body,col,0,y,z+.069,.064,.076,.028)
}
function canid(id,o){
 const h=o.head,pup=id==='emberpup',wolf=id==='spiritwolf';
 for(const s of S){
  if(pup){
   ears(o,s,.391,1.439,.738,.244,.654,'#b93b28','#ffb64e');
   eye(h,s,.281,1.232,1.198,.107,'#b95017',.426);
   egg(h,milk,s*.272,1.419,1.121,.085,.033,.044,.22*s,.45,s*.56);
   for(let j=0;j<3;j++)tuft(h,j?milk:'#ff9638',[s*.439,1.179-j*.078,.876],[s*(.793-.066*j),1.271-j*.164,.551],.106);
   tuft(o.body,milk,[s*.195,.741,.659],[s*.182,.43,.796],.113);
  }else{
   ears(o,s,.226,1.902,1.004,.16,wolf?.361:.584,wolf?'#28336d':'#392834',wolf?ice:'#cc8062');
   eye(h,s,.202,1.749,1.337,.069,wolf?ice:'#cd802d',.543);
   egg(h,wolf?milk:'#eeac57',s*.212,1.844,1.393,.071,.026,.022,s*.312,0,s*.421);
   for(let j=0;j<4;j++){
    tuft(h,wolf?['#c7ecff','#a2c2ff','#6a94d8','#f3ffff'][j]:j?'#e4a360':'#432b26',
     [s*.297,1.712-.071*j,1.044],[s*(wolf?.593:.471),1.796-.198*j,wolf?.32:.714],.11,.029)
   }
   if(wolf){
    for(let j=0;j<6;j++)tuft(o.body,j===1||j===4?ice:j%2?'#6586c9':'#e1f7ff',
      [s*.253,1.714-.149*j,.721],[s*(.449+.185*Math.sin(j*.6)),2.164-j*.248,-.661+.106*j],.145,.084);
    for(let j=0;j<3;j++)tuft(h,j===0?ice:'#adbdff',[s*(.084+.054*j),2.017,1.052],[s*(.24+.106*j),2.438-.154*j,.195],.096,.055);
    tuft(h,ice,[s*.129,1.914,1.36],[s*.05,2.166,1.24],.039);
   }
  }
 }
 if(pup){
  egg(h,ink,0,1.127,1.439,.104,.067,.051);
  egg(o.jaw,'#f27968',0,.905,1.371,.073,.085,.051);
  horn(o.tail,'#dc4a21',[[0,.6,-.58,.143],[.139,.681,-1.101,.261],[.188,1.17,-1.352,.361],[.077,1.52,-1.161,.177],[0,1.659,-1.202,.001]]);
  for(const s of [-1,0,1])tuft(o.tail,s?'#ffa229':'+#ffe77e',[.162+s*.108,1.331,-1.198],[.127+s*.298,1.946-.175*s*s,-1.258],.141);
  tag(o,.679,.874,fire)
 }else{
  egg(h,ink,0,1.591,1.673,.163,.099,.08);
  if(wolf){
   egg(h,ice,0,1.918,1.401,.039,.091,.028);
   for(let i=-1;i<=1;i++)horn(o.tail,i?'#859ffa':ice,[[0,1.077,-.969,.145],[.114*i,.965,-1.498,.161],[.226*i,1.201+.166*i,-2.029,.171],[.321*i,1.292+.233*i,-2.732+.212*i*i,.001]]);
  }else{
   egg(o.jaw,'#d97059',0,1.378,1.599,.088,.137,.053,0,-.42);
   band(o.body,'#157777',0,1.304,.651,.445,.475,.224,.189,.137);
   loop(o.body,'#78dac0',0,1.239,.651,.467,.49,.018,.194);
   tuft(o.body,'#10817c',[0,1.158,1.034],[0,.771,1.109],.172);
   tag(o,1.052,1.145,gold);
   horn(o.tail,'#302430',[[0,1.112,-.972,.116],[0,1.009,-1.319,.134],[.126,.705,-1.673,.158],[.264,.57,-2.058,.106],[.323,.68,-2.222,.001]]);
  }
 }
}
function cinder(o){
 const h=o.head;
 for(const s of S){
  const p=o['ear'+side(s)];
  egg(p,'#442331',s*.341,1.537,1.048,.169,.189,.092,-.61*s);
  egg(p,'#f8935e',s*.353,1.566,1.107,.119,.13,.057,-.61*s);
  tuft(p,'#381732',[s*.381,1.625,1.022],[s*.53,1.972,.867],.075);
  eye(h,s,.216,1.325,1.474,.078,'+#ffc42f',.463,true);
  tuft(h,ink,[s*.135,1.396,1.487],[s*.404,1.508,1.349],.041);
  horn(h,milk,[[s*.195,1.146,1.532,.067],[s*.216,1.016,1.551,.052],[s*.18,.836,1.569,.001]]);
  for(let j=0;j<5;j++)tuft(h,['#521b29','#ffb033','#e65312','#37182c','#ffbd54'][j],[s*.349,1.409-j*.084,1.15],[s*(.621+.047*Math.sin(j)),1.646-j*.232,.634+j*.036],.127,.044);
  for(let j=0;j<3;j++)tube(h,'#fff0bc',[[s*.231,1.135-.029*j,1.557],[s*.423,1.156-.036*j,1.612],[s*.614,1.106-.056*j,1.583]],.005);
  for(let j=0;j<4;j++)tuft(o.body,j%2?'#621b2c':fire,[s*.331,1.119-.084*j,.604],[s*.489,1.334-.134*j,.055],.082)
 }
 egg(h,ink,0,1.195,1.62,.103,.062,.051);
 horn(o.tail,'#612335',[[0,.939,-1,.084],[.25,1.046,-1.622,.08],[.537,1.523,-1.975,.071],[.71,1.791,-1.462,.058]]);
 for(let i=-1;i<=1;i++)tuft(o.tail,i?'#ff5921':fire,[.702+.041*i,1.739,-1.53],[.786+.118*i,2.108-.12*i*i,-1.306+.131*i],.091);
 for(let i=0;i<4;i++)tuft(o.body,i%2?fire:'#f45a11',[0,1.231,.652-.199*i],[0,1.659-.073*i,-.057-.226*i],.104,.064)
}
function plate(p,x,y,z,r,s=0){
 egg(p,'#363344',x,y,z,r,r*.66,r*1.37,-s*.636);
 egg(p,'#9799a6',x+.043*s,y+.063,z,r*.938,r*.59,r*1.28,-s*.636);
 tuft(p,'#dfc495',[x+.055*s,y+.119,z],[x+.177*s,y+.328,z-.193],r*.486);
 egg(p,'+#6cfaec',x+.129*s,y+.086,z+r*1.21,.049,.037,.036)
}
function stone(o){
 for(const s of S){
  eye(o.head,s,.406,.755,1.387,.094,ice,.69);
  egg(o.head,ink,s*.16,.643,1.589,.04,.034,.032);
  horn(o.head,'#e8d6ae',[[s*.366,.833,1.087,.184],[s*.59,.969,.827,.137],[s*.694,1.274,.656,.001]],.91,.072);
  for(let j=0;j<5;j++)plate(o.body,s*.451,.941-.082*Math.abs(j-2),.449-.371*j,.236,s);
  for(let j=0;j<4;j++)tuft(o.body,'#413749',[s*.613,.72,.314-.349*j],[s*.883,.768,.201-.362*j],.129)
 }
 for(let j=0;j<5;j++)plate(o.body,0,1.104-.025*(j-2)**2,.471-.395*j,.287);
 horn(o.head,'#eed4a4',[[0,1.031,1.37,.191],[0,1.246,1.473,.151],[0,1.471,1.763,.001]],.878,.059);
 horn(o.tail,'#534e65',[[0,.602,-.894,.251],[0,.536,-1.427,.206],[0,.529,-2.172,.108]]);
 egg(o.tail,'#9e856e',0,.529,-2.091,.395,.268,.319);
 for(const i of S)tuft(o.tail,'#ffdda8',[i*.25,.531,-2.091],[i*.594,.646,-2.282],.138)
}

// Radial membrane stretches between the fingers. Offset the trailing edge into scallops.
function sail(p,s,start,tips,c,d,web){
 const at=(i,u,t)=>{
  const A=tips[i],B=tips[i+1],P=A.map((v,k)=>v+(B[k]-v)*u);
  const r=t*(1-.096*Math.sin(Math.PI*u)*t);
  return [s*(start[0]+r*(P[0]-start[0])),start[1]+r*(P[1]-start[1])+.096*Math.sin(Math.PI*t),start[2]+r*(P[2]-start[2])-.057*Math.sin(Math.PI*u)]
 };
 for(let i=0;i<tips.length;i++){
  if(i+1<tips.length)patch(p,i%2?d:c,(u,t)=>at(i,u,t),9,11);
  const tip=tips[i];
  tuft(p,web,[s*start[0],start[1],start[2]],[s*tip[0],tip[1],tip[2]],i?.039:.064,.101)
 }
}
function sunwing(o){
 const h=o.head;
 for(const s of S){
  eye(h,s,.273,1.352,1.568,.079,'+#ffd34a',.843,true);
  egg(h,ink,s*.156,1.369,2.014,.051,.038,.069);
  horn(h,gold,[[s*.22,1.501,1.212,.104],[s*.343,1.676,.952,.08],[s*.526,1.804,.648,.061],[s*.573,1.979,.515,.001]],.857,.048);
  for(let j=0;j<4;j++)tuft(h,j%2?'#ecaa46':'#19656e',[s*.248,1.418-j*.062,1.325],[s*(.527-.052*j),1.589-.139*j,.696],.09,.035);
  for(let j=0;j<6;j++)tuft(h,milk,[s*.222,1.226,1.579+.068*j],[s*.218,1.115+.021*(j%2),1.624+.068*j],.029);
  tube(h,ink,[[s*.23,1.246,1.431],[s*.248,1.197,1.706],[s*.254,1.174,1.941],[s*.052,1.176,2.049]],.012);
  const wing=o['wing'+side(s)],fan=o['fan'+side(s)];
  horn(wing,'#236365',[[s*.283,.856,.421,.148],[s*.693,1.011,.227,.104],[s*.991,1.306,.584,.068]]);
  patch(wing,'#d28234',(u,t)=>[s*(.297+.694*u),.871+u*.43-.146*t,.461+.126*u-t*(1.258-.534*u)],10,6);
  const hand=[.97,1.295,.561];
  sail(fan,s,hand,[[2.906,1.581,.513],[2.768,1.522,-.274],[2.261,1.252,-.926],[1.66,1.141,-1.292],[.991,1.306,-.151]],'#ffaf43','#f48727','#286262');
  tuft(fan,gold,[s*.943,1.286,.54],[s*1.146,1.543,.72],.067);
  for(let j=0;j<3;j++)tuft(wing,gold,[s*(.436+j*.145),1+j*.078,.339],[s*(.567+j*.157),1.017+j*.123,-.185],.082);
  egg(o.body,brass,s*.371,.804,-.103,.112,.168,.363);
  loop(o.body,gold,s*.392,.78,-.102,.107,.359,.022)
 }
 for(let j=0;j<6;j++)tuft(o.body,'#ffb52f',[0,.908-j*.041,-.588-.156*j],[0,1.156-j*.052,-.794-.158*j],.087);
 egg(o.body,'#673630',0,1.018,-.112,.389,.089,.367);
 for(const z of [-.391,.178])egg(o.body,brass,0,1.053,z,.398,.097,.094);
 horn(o.tail,'#26636c',[[0,.673,-.997,.277],[.163,.499,-1.713,.174],[.204,.45,-2.27,.096],[.18,.681,-2.99,.008]]);
 for(const i of [-1,0,1])tuft(o.tail,i?gold:'#ff8a30',[.19,.522,-2.434],[.227+.21*i,.904-.226*i*i,-3.223],.093)
}
function moth(o){
 for(const s of S){
  const wing=o['wing'+side(s)],fan=o['fan'+side(s)];
  eye(o.head,s,.17,1.556,.438,.085,'#367cb4',.417);
  horn(o.head,'#487faa',[[s*.114,1.751,.234,.029],[s*.209,1.992,.26,.022],[s*.414,2.119,.179,.006]]);
  egg(o.head,ice,s*.406,2.108,.179,.045,.066,.045,-s*.665);
  for(const [parent,x,y,w,h,ang] of [[wing,.887,1.684,.404,.964,1.026],[fan,.653,.909,.332,.615,2.148]]){
   const place=(c,u,v,a,b,z)=>egg(parent,c,s*(x+u),y+v,z,a,b,.045,-ang*s);
   place('#305b99',0,0,w,h,0);place('#60cfee',-.036,0,w*.91,h*.932,.017);
   place(ice,-.079,.025,w*.69,h*.845,.039);
   const px=s*(x+.249),py=y+(y>1?.12:-.114);
   egg(parent,'#3a67b9',px,py,.084,.156,.133,.023);
   ring(parent,'+#f8ffd1',px,py,.101,.123,.021);
   egg(parent,ice,px,py,.114,.078,.061,.034);
  }
  horn(fan,'#8ddef8',[[s*.859,.987,0,.14],[s*.951,.52,-.044,.098],[s*.746,.051,-.288,.058],[s*.93,-.334,-.381,.001]],.417);
  horn(o.body,brass,[[s*.126,1.182,.178,.031],[s*.271,.873,.013,.029],[s*.149,.571,-.102,.017],[0,.484,-.158,.014]])
 }
 loop(o.body,gold,0,1.21,.053,.354,.354,.042);
 egg(o.sac,'+#fffdda',0,.893,.021,.211,.306,.231);
 egg(o.tail,gold,0,.437,-.174,.075,.112,.073)
}
function raven(o){
 for(const s of S){
  egg(o.head,ink,s*.215,1.461,.635,.154,.138,.123,.224*s,0,s*.512);
  egg(o.head,'+#e283ff',s*.234,1.455,.74,.085,.061,.043,.257*s,0,s*.519);
  egg(o.head,milk,s*.243,1.459,.771,.017,.054,.014);
  egg(o.head,ink,s*.082,1.451,.945,.038,.023,.063);
  for(let i=0;i<5;i++)tuft(o.head,i%2?'#574674':'#312943',[s*.236,1.674-.113*i,.374],[s*(.416+.076*Math.sin(i)),1.915-i*.208,-.32],.13,.072);
  for(let j=0;j<3;j++)tuft(o.body,j%2?'#69508c':'#382951',[s*(.116+.059*j),1.104,.358],[s*(.064+.067*j),.514+.071*j,.187],.125);
  const w=o['wing'+side(s)],f=o['fan'+side(s)];
  for(const [p,off,cnt] of [[w,0,6],[f,6,6]])for(let j=0;j<cnt;j++){
   const k=1.35*(j+off),x=.244+k*.083,y=1.157+.054*k,z=.092-.021*k;
   const dy=.069*k-.558,dx=.362+.032*k;
   horn(p,['#352a54','#573882','#392756'][j%3],[[s*x,y,z,.084],[s*(x+.224),y+.025,z-.246,.139],[s*(x+dx*.85),y+.69*dy,z-.717,.103],[s*(x+dx),y+dy,z-.934,.001]],.49,0,9,8);
   tuft(p,k%3?'#463264':'#9151af',[s*x,y,z+.081],[s*(x+dx*.527),y+.049+.25*dy,z-.366],.113,.071)
  }
  for(let j=0;j<3;j++)tuft(o.tail,j===1?'#9750bf':'#291f46',[s*.112,.732,-.384],[s*(.19+j*.139),.001+.139*j,-1.949+.169*j],.15,.096)
 }
 tag(o,1.107,.518,'+#f7a8ff')
}
function hummingbird(o){
 horn(o.head,'#383045',[[0,1.359,.576,.077],[0,1.347,.985,.039],[0,1.269,1.527,.001]]);
 for(const s of S){
  eye(o.head,s,.193,1.461,.54,.067,'#235d5e',.657);
  for(let j=0;j<4;j++)tuft(o.head,j%2?'#12866e':'#82e377',[s*(.052+.036*j),1.608,.213],[s*.248,1.93-.077*j,-.28],.089,.039);
  for(let j=0;j<9;j++)tuft(o['wing'+side(s)],['#206d68','#71deb5','#c2ff9a'][j%3],[s*.171,1.199,.001],[s*(1.394-.087*j),1.819-j*.135,-.389-.079*j],.089,.162);
  for(let j=0;j<4;j++)tuft(o.tail,j%2?'#95df5a':'#188273',[s*.082,.85,-.137],[s*(.105+.149*j),-.094+j*.085,-1.153+.077*j],.092,.051)
 }
 for(let i=0;i<7;i++)egg(o.sac,i%2?'#ff7192':'#ffad83',.172*Math.sin(i*tau/7),1.067+.172*Math.cos(i*tau/7),.405,.085,.164,.067,-i*tau/7);
 egg(o.sac,'+#fff297',0,1.067,.459,.114,.118,.083)
}
function squirrel(o){
 for(const s of S){
  eye(o.head,s,.246,1.438,.504,.091,'#6c3727',.494);
  egg(o.head,'#ff9b73',s*.411,1.716,.31,.085,.155,.052,-s*.401);
  for(let j=0;j<2;j++)tuft(o.head,j?milk:'#7f4022',[s*(.153+.124*j),1.715,.381],[s*(.131+.119*j),1.754,-.181],.069,.071);
  egg(o.body,'#733029',s*.291,.566,.127,.137,.087,.192);
  const w=o['wing'+side(s)];
  sail(w,s,[.306,1.14,-.038],[[1.166,1.559,-.172],[1.206,1.14,-.343],[1.035,.799,-.405],[.395,.662,-.134]],'#e79334','#ffcd69','#90412a');
  egg(w,'#85422a',s*1.146,1.507,-.161,.089,.075,.109);
  egg(o['arm'+side(s)],'#713723',s*.239,.966,.494,.102,.139,.096,-s*.278)
 }
 egg(o.head,ink,0,1.355,.687,.071,.05,.049);
 horn(o.tail,'#cc5d21',[[0,.704,-.262,.164],[.178,.924,-.732,.229],[.331,1.524,-1.082,.334],[.433,1.984,-.789,.388],[.456,1.926,-.41,.079]]);
 horn(o.tail,'#ffe686',[[.228,1.504,-1.103,.293],[.294,1.932,-.942,.357],[.336,2.186,-.652,.246],[.327,2.085,-.296,.001]]);
 egg(o.sac,brass,0,.943,.514,.291,.291,.064);
 ring(o.sac,gold,0,.943,.569,.244,.04);
 egg(o.sac,'#ffca40',0,.943,.575,.187,.187,.027);
 egg(o.sac,'#ffd986',0,.943,.622,.062,.114,.02)
}
export async function familiar(key,data){
 const id=key.slice(4),land=stance[id],air=flyers[id];
 const [ax,zf,zr,y,hy,hz,jy,jz,zt]=land||[0,0,0,1,...air,1.3,.418,-.34];
 const spec=[['root',null,[0,0,0]],['body','root',[0,y,0]],['head','body',[0,hy,hz]],['jaw','head',[0,jy,jz]],['tail','body',[0,air?.762:y,zt]],['sac','body',[0,.96,.332]]];
 for(const s of S){
  const l=side(s);
  spec.push(['ear'+l,'head',[s*.26,hy+.266,hz+.068]]);
  for(const k of ['arm','rear']){
   const z=k==='arm'?zf:zr;
   spec.push([k+l,air?'body':'root',[ax*s,y,z]],['paw'+k+l,k+l,[ax*s,.428*y,z]])
  }
  if(air||id==='sunwing')spec.push(['wing'+l,'body',[.266*s,air?1.144:.856,air?0:.421]],['fan'+l,'wing'+l,[.973*s,air?1.561:1.303,air?-.043:.562]])
 }
 const {root,offset:o}=await anatomy(data[key],spec,(x,Y,z)=>{
  if(air){const h=step(hy-.198,hy+.109,Y);return {head:h,body:1-h}}
  const k=(z>-.142?'arm':'rear')+side(x);
  const h=step(hz-.227,hz+.27,z)*step(.489*hy,.868*hy,Y);
  const jaw=h*step(jy+.015,jy-.049,Y)*step(jz,jz+.126,z);
  const a=step(y*1.02,y*.427,Y)*step(ax*.39,ax*.907,Math.abs(x))*(1-h);
  const f=jaw>0?0:a*step(y*.571,y*.265,Y);
  return {head:h-jaw,jaw,['paw'+k]:f,[k]:a-f,body:Math.max(0,1-a-h)}
 });
 const create={cinder,stonewhelp:stone,sunwing,wisp:moth,gravewraith:raven,mender:hummingbird,coinsprite:squirrel};
 if(create[id])create[id](o);else canid(id,o);
 return {root,scale:id==='spiritwolf'?[.922,1,1.137]:[1,1,1],mult:1,shape:air?'aerial':'animal',tool:key}
}
