export function artDirection(id){
 if(!['feature','paint','anime','realism','tiny','facets','comic'].includes(id))return;
 const ink=id==='comic'||id==='anime',facets=id==='facets';
 function finish(m,kind){
  const cloth=kind==='cloth',metal=kind==='gold';
  if(facets){m.flatShading=true;m.roughness=.81;m.metalness*=.35}
  if(id==='realism'){m.roughness=metal?.26:cloth?.92:.62;m.metalness=metal?.77:.03}
  if(id==='feature'){m.roughness=kind==='eye'?.14:.39;m.metalness*=.5}
  if(id==='tiny'){m.roughness=.47;m.metalness=.03}
  const code={
   facets:`float sideLight=floor(dot(normal,normalize(vec3(-.83,.45,.42)))*3.)/3.;
    outgoingLight=diffuseColor.rgb*(.9+sideLight*.85)+totalEmissiveRadiance;`,
   feature:`float rim=pow(1.-abs(normal.z),2.5);
    outgoingLight=outgoingLight*.86+diffuseColor.rgb*.23+vec3(.18,.28,.45)*rim;
    ${kind==='skin'?'outgoingLight+=vec3(.14,.036,.022)*pow(1.-abs(normal.z),1.5);':''}`,
   tiny:`outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.23,.53)+vec3(.012,.014,.028);
    outgoingLight+=vec3(.3)*smoothstep(.91,.99,dot(normal,normalize(vec3(-.45,.65,1.))));`,
   anime:`float band=dot(normal,normalize(vec3(-.6,.82,.48)));
    vec3 shade=band<.16?vec3(.39,.32,.63):band<.68?vec3(.94,1.,1.15):vec3(1.38,1.31,1.26);
    outgoingLight=diffuseColor.rgb*shade+totalEmissiveRadiance+vec3(.18,.26,.39)*step(.94,band);`,
   comic:`float band=dot(normal,normalize(vec3(-.65,.84,.31)));
    vec3 base=pow(diffuseColor.rgb,vec3(1.14));
    outgoingLight=base*(band<-.08?vec3(.18,.16,.29):band<.46?vec3(.76,.79,1.):vec3(1.57,1.44,1.25))+totalEmissiveRadiance;
    if(band>.86)outgoingLight+=vec3(.28,.24,.19);
    if(abs(normal.z)<.22)outgoingLight=vec3(.009,.005,.022);`,
   paint:`vec2 uvB=vRest.xy+vRest.z*vec2(.41,-.32);
    uvB.x+=.34*uvB.y+sin(uvB.y*.28)*1.7;
    float daub=brush(uvB*vec2(.66,.17))*.65+brush(uvB*vec2(2.,.38))*.35;
    float n=dot(normal,normalize(vec3(-.6,.7,.48)))+.21*(daub-.5);
    float k=floor(4.*clamp(.5+.56*n,0.,1.))/4.;
    outgoingLight=mix(outgoingLight*.76,diffuseColor.rgb*mix(vec3(.33,.32,.66),vec3(1.63,1.36,1.1),k),.72)
     *(.84+.32*daub)+vec3(.035,.023,.065)*(1.-k)+.021*vec3(.95,.71,.37)*step(.74,daub);`,
   realism:cloth?`float weave=sin(vRest.y*8.)*sin((vRest.x+vRest.z)*8.);
    outgoingLight*=.9+.09*weave+.15*brush(vRest.xy*1.5);
    outgoingLight+=vec3(.04,.06,.1)*pow(1.-abs(normal.z),3.);`:''
  }[id];
  if(!code)return;
  m.customProgramCacheKey=()=>id+kind;
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRest=position;');
   s.fragmentShader=`varying vec3 vRest;
    float brush(vec2 p){vec2 q=floor(p);return fract(sin(dot(q,vec2(27.1,91.7)))*4375.45);}
    `+s.fragmentShader.replace('#include <opaque_fragment>',code+'\n#include <opaque_fragment>');
  }
 }
 return {finish,facets,ink:ink?(id==='comic'?.62:.26):0}
}
