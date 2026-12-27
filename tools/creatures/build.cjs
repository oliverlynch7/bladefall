// Run after generating the implicit fields. No Node or Python dependencies ship to the browser.
const fs=require('fs'),path=require('path'),esbuild=require('esbuild');
const cache=process.env.SCULPT_CACHE||path.join(__dirname,'cache');
const base=path.resolve(__dirname,'../../public/3d'),out=path.join(base,'enemy-assets/sculpt');
fs.mkdirSync(out,{recursive:true});
const plugin={name:'local-three',setup(b){
 b.onResolve({filter:/^(\.\/three\.module\.js|three)$/},()=>({path:path.join(base,'three.module.js')}));
 b.onResolve({filter:/^\.\/rounded\.js$/},()=>({path:path.resolve(__dirname,'../../harness/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js')}));
 b.onResolve({filter:/-sculpt\.json$/},a=>({path:path.join(cache,a.path)}));
}};
(async()=>{
 const bundle=await esbuild.build({write:false,bundle:true,platform:'node',format:'cjs',entryPoints:[path.join(__dirname,'bake.js')],plugins:[plugin],external:['meshoptimizer']});
 const entry=path.join(cache,'bake.cjs');
 fs.writeFileSync(entry,bundle.outputFiles[0].contents);
 await require(entry).bake(cache,out,process.argv.slice(2));
})().catch(e=>{console.error(e);process.exitCode=1})
