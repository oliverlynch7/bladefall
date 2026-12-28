import {anatomy,kit,step,tau} from './sculpt-rig.js';
const {horn,egg,loop,ring,patch,tube,band,rod,group}=kit();
const coal='#211828',ivory='#ffe6af',steel='#495167',brass='#bf7942',sides=[-1,1];
const stem=(p,c,pts,k=1)=>horn(p,c,pts,k,.045,10,12);
function lens(p,x,y,z,r,c,turn=0,h=.82){
 const a=group(p,x,y,z,0,0,turn);
 egg(a,coal,0,0,0,r,h*r,.69*r);
 egg(a,'+'+c,0,0,.41*r,.78*r,.81*h*r,.42*r);
 egg(a,coal,0,0,.79*r,.22*r,.67*h*r,.099*r);
 egg(a,ivory,-.33*r,.33*h*r,.85*r,.124*r,.112*r,.064*r)
}
const pivots={
 charger:[1.19,.834,.69,1.41,.52,-.924,1.36],
 sporeback:[.49,.846,.76,1.33,.4,-.6,1.08],
 choir:[.962,.241,.854,.441,.16,-.631,1.54],
 prison_maw:[1.29,.568,1.012,.899,.338,-.761,1.58],
 cragspitter:[.61,.183,.52,.673,.392,-.611,1.02],
 frostshell:[.78,.411,.69,.651,.41,-.43,1.19],
 magmaskit:[.57,.148,.442,.557,.267,-.552,1.42]
};
export const fauna=Object.keys(pivots);
export async function creature(id,data){
 const [hy,hz,jy,jz,az,bz,mult]=pivots[id];
 const frog=id==='choir',maw=id==='prison_maw',snail=id==='sporeback',crab=id==='frostshell',scorp=id==='cragspitter',bug=id==='magmaskit',arthro=crab||scorp||bug;
 const spec=[['root',null,[0,0,0]],['body','root',[0,.625,0]],['head','body',[0,hy,hz]],['jaw','head',[0,jy,jz]],['sac',frog?'jaw':'body',frog?[0,.655,.883]:[0,1.471,-.217]],['tail','body',[0,.69,-.797]]];
 for(const s of sides)for(const k of ['arm','rear']){
  const a=k+(s===1?'R':'L'),fore=k==='arm',z=fore?az:bz;
  const x=maw&&fore?.817:frog?.719:.448,y=maw&&fore?1.373:frog?.673:arthro?.568:.942;
  spec.push([a,'root',[s*x,y,z]],['paw'+a,a,[s*(maw&&fore?1.15:x),y*.55,z]])
 }
 const {root,offset:o}=await anatomy(data[id],spec,(x,y,z)=>{
  const r=Math.abs(x),fore=z>(frog?-.145:maw?-.302:-.191);
  const leg=(fore?'arm':'rear')+(x>0?'R':'L');
  const w=arthro||snail?0:maw?step(.54,.88,r)*step(1.84,1.2,y):frog?step(.517,.853,r)*step(.914,.456,y):step(.226,.387,r)*step(1.073,.452,y)*step(1.02,.818,z);
  const foot=w*step(maw?.913:.571,maw?.463:.238,y);
  const h=step(.23,0,w)*(1-w)*step(hz-.15,hz+.371,z)*(frog||maw?step(.851,.551,r):1);
  const jaw=(w>0?0:h)*step(jy+.068,jy-.082,y)*step(jz-.053,jz+.268,z);
  return {[leg]:w-foot,['paw'+leg]:foot,head:h-jaw,jaw,body:1-h-w}
 });
 const b=o.body,h=o.head;
 for(const s of sides){
  const S=s===1?'R':'L',arm=o['arm'+S];
  if(snail){
   lens(h,s*.382,1.476,1.377,.098,'#ffe47b',s*.24);
   const spiral=Array.from({length:43},(_,i)=>{
    const t=i*.308,r=.043+.042*t;
    return [s*(.668-.36*r*r),.99+r*Math.cos(t),-.256+r*Math.sin(t)]
   });
   tube(b,'#e0ac60',spiral,.04);
   for(let j=0;j<6;j++)egg(b,'#bdd271',s*(.476-.025*Math.abs(j-2)),.322,-.951+j*.326,.075,.071,.143)
  }else if(frog){
   lens(h,.51*s,1.383,.804,.202,'#ebb744',s*.49,.94);
   for(let j=0;j<5;j++)stem(b,j%2?'#6c8636':'#a7ae50',[[s*(.28+.107*j),1.301,.294,.062],[s*(.32+.119*j),1.365-.061*j,-.332,.077],[s*.5,1.006,-1.048,.01]]);
   for(let j=0;j<3;j++){
    const x=s*(.41+.24*j),y=1.11-.109*j;
    horn(b,'#728442',[[x,y,-.661,.093],[x*1.137,y+.444,-.732,.062],[x*1.29,y+.762-.085*j,-.657,.144]],1,.055);
    const p=group(b,x*1.29,y+.754-.085*j,-.657);
    loop(p,brass,0,0,0,.148,.148,.025);egg(p,coal,0,-.019,0,.142,.032,.142);
    egg(p,'+#79ffc9',0,-.003,0,.083,.023,.083);
   }
   for(let j=0;j<5;j++)stem(h,ivory,[[s*(.1+j*.136),.906,1.16-.017*j*j,.029],[s*(.105+j*.136),.837,1.161-.017*j*j,.015],[s*(.108+j*.136),.799,1.143-.017*j*j,0]]);
  }else if(maw){
   lens(h,s*.348,1.462,1.388,.126,'#ff8524',s*.37,.49);
   for(let j=0;j<5;j++){
    const x=s*(.049+j*.112),z=1.48-.17*(j/4)**3;
    for(const k of [-1,1])stem(k===1?h:o.jaw,j===3?'#abb5c0':ivory,[[x,1.017+k*.291,z-.079,.091],[x,1.02+k*.181,z,.071],[x*.958,1.016+k*(j===3?-.081:.036),z-.037,.002]])
   }
   egg(arm,steel,s*.834,1.582,.287,.497,.481,.546);
   loop(arm,brass,s*.833,1.563,.287,.504,.551,.034);
   for(let j=0;j<6;j++)egg(arm,brass,s*(.834+.479*Math.sin(j*.466)),1.713,.29+.534*Math.cos(j*.466),.053,.053,.053);
   for(let j=0;j<3;j++){
    const x=s*(.913+j*.191);
    stem(o['pawarm'+S],steel,[[x,.383,.643,.113],[x,.178,.931,.101],[x,.028,1.092,.003]]);
    stem(arm,brass,[[s*(.717+.177*j),1.897,.39,.127],[s*(.902+.179*j),2.157-.109*j,.329,.082],[s*(1.016+.239*j),2.39-.12*j,.101,0]])
   }
   band(o['pawarm'+S],steel,s*1.12,.42,.51,.348,.389,.196,.081);
  }else if(arthro){
   const shell=crab?'#507fa2':bug?'#382238':'#9b542f',tip=crab?'#bcfbff':bug?'#fb5224':'#ebad60';
   for(let j=0;j<(crab?3:4);j++){
    const z=.422-.309*j,spread=(crab?.56:.765)-j*.445,reach=(crab?1.69:scorp?1.282:1.399)-.09*Math.abs(j-1);
    const p=o[(j%2?'rear':'arm')+S],knee=bug?1.114:crab?.664:.507;
    const x=s*reach,mid=[x*.812,knee,z+spread*.663];
    stem(p,shell,[[s*.268,.583,z,.106],[x*.579,knee-.096,z+spread*.364,.127],[...mid,.083]]);
    stem(p,j===1?tip:shell,[[...mid,.094],[x*.968,knee*.521,z+spread*.896,.069],[x,.015,z+spread,.009]]);
    egg(p,tip,...mid,.092,.106,.104)
   }
   if(bug){
    for(let j=0;j<3;j++)egg(h,'+#ff8025',s*(.108+j*.121),.631+.099*j,.828-.058*j,.106-.024*j,.106-.024*j,.071);
    horn(o.jaw,'#ea9863',[[s*.193,.436,.725,.106],[s*.243,.301,.925,.074],[s*.099,.163,.998,.006]]);
    for(let j=0;j<4;j++)stem(b,shell,[[s*.048,1.122,-.222-.212*j,.057],[s*.439,1.091,-.263-.223*j,.083],[s*.578,.737,-.241-.193*j,.024]])
   }else{
    lens(h,s*(crab?.411:.292),crab?1.098:.787,crab?.749:.887,.097,crab?'#18feff':'#ffcb45',s*.32);
    const p=o['pawarm'+S],x=s*(crab?1.117:.966),y=crab?.758:.439;
    stem(arm,shell,[[s*.337,.583,.322,.202],[x,.551,.621,.122],[x,y,.936,.181]]);
    egg(p,shell,x,y,1.018,.251,.274,.31);
    for(let j of sides)stem(p,tip,[[x+s*j*.135,y,.998,.14],[x+s*j*.213,y+.08,1.31,.109],[x+s*j*.063,y+.218,1.526,.009]]);
    if(crab)for(let j=0;j<4;j++){
     const x=s*(.102+.217*j);
     horn(b,j%2?'#8fcce7':'#d8faff',[[x,1.027,.243,.201],[x*1.064,1.385-.063*j,.017,.206],[x*1.297,1.872-.139*j,-.184,0]],.761,.041,5,5)
    }
   }
  }else{
   lens(h,s*.355,1.201,1.411,.064,'#ffa941',s*.94);
   for(let j=0;j<3;j++)stem(b,'#753629',[[s*.319,1.572,.868,.031],[s*(.576+j*.029),1.321,.768-j*.143,.032],[s*.491,.719,.821-.094*j,.009]]);
   for(let j=0;j<4;j++)stem(b,'#4c2631',[[s*.067,1.748,.602-.228*j,.101],[s*.086,2.008-.026*j,.429-j*.243,.064],[s*.054,2.031-.047*j,.251-j*.253,0]])
  }
 }
 if(snail)for(let i=0;i<6;i++){
  const a=i*2.39,r=i?.218:.327,x=i?.421*Math.sin(a):0,z=-.284+(i?.471*Math.cos(a):0),y=i?1.812+.08*Math.sin(a):2.061;
  stem(o.sac,ivory,[[x*.74,1.312,z,.112],[x,1.662,z,.066],[x,y,z,.089]]);
  egg(o.sac,'#c34f29',x,y,z,r,.614*r,r);
  egg(o.sac,'#f2bb6e',x,y-.124*r,z,r,.181*r,r);
  for(let j=0;j<4;j++)egg(o.sac,'#ffeca5',x+.566*r*Math.sin(j*1.57),y+.481*r,z+.557*r*Math.cos(j*1.57),.04,.029,.047)
 }
 if(frog){
  egg(o.sac,'#84d591',0,.591,1.031,.479,.362,.388);
  for(let i=-2;i<3;i++)loop(o.sac,'#c6da80',0,.579+.09*i,1.027,.48-.013*i*i,.394-.011*i*i,.014)
 }
 if(maw){
  egg(h,coal,0,1.021,1.098,.503,.353,.251);
  egg(o.jaw,'#b63545',0,.764,1.308,.318,.083,.213);
  for(let j=0;j<4;j++)egg(b,steel,0,1.948-j*.183,.145-.311*j,.564-j*.062,.262,.302)
 }
 if(scorp){
  ring(h,'#d59954',0,.522,.881,.221,.057);
  const path=[[0,.56,-.743,.238],[0,.681,-1.354,.202],[0,1.378,-1.526,.147],[0,1.853,-1.052,.139],[0,1.868,-.381,.121],[0,1.382,-.116,.001]];
  horn(o.tail,'#653c31',path);
  for(let i=1;i<5;i++)egg(o.tail,i===4?'#f2bd6e':'#bf8142',...path[i].slice(0,3),.211,.223,.253);
  for(let j=0;j<4;j++)egg(b,j%2?'#ad6735':'#bf794a',0,.786-.017*j,.203-.287*j,.481,.181,.293)
 }
 if(id==='charger'){
  horn(h,ivory,[[0,.965,1.751,.219],[0,1.224,1.866,.151],[0,1.551,1.991,.069],[0,1.773,2.162,0]],.916,.068);
  horn(h,'#d9ad74',[[0,1.261,1.531,.148],[0,1.49,1.58,.084],[0,1.656,1.649,0]]);
  stem(o.tail,'#532634',[[0,1.226,-1.203,.053],[.122,.931,-1.476,.046],[.173,.557,-1.563,.084],[.181,.486,-1.536,0]])
 }
 return {root,scale:[1,1,1],mult,shape:'animal',tool:id}
}
