// Isolated render workload, not a claim about user hardware. Read one pixel so
// frame cost includes queued GPU work rather than just JS command submission.
import { setup } from './journeys.js';
import { browserSession, withPage } from './browser.js';
import { pathToFileURL } from 'node:url';

export async function measure(page, url, quality = 'low', frames = 30) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = f => window.benchHold && f.name === 'frame' ? 0 : raf(f);
  });
  await setup(page, url);
  const info = await page.evaluate(quality => {
    window.benchHold = true;
    const b = __BF3;
    Object.assign(b.meta, {quality, camMode:'shoulder', zoneMax:7, bellbridge:true,
      zoneDone:Object.fromEntries(b.ZONES.map(z=>[z.id,true]))});
    b.openHub();
    window.dispatchEvent(new Event('resize'));
    const canvas = document.getElementById('gl');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    window.frameStats = {draw:0};
    for (const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
      if (!gl[name]) continue;
      const draw = gl[name].bind(gl);
      gl[name] = (...args) => { frameStats.draw++; return draw(...args); };
    }
    return { quality, version:b.snap().version, width:canvas.width, height:canvas.height,
      renderer:ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) };
  }, quality);
  const results = [];
  for (const scene of ['square', 'forge', 'tidewatch', 'siege', 'briar']) {
    await page.evaluate(scene => {
      const b=__BF3, g=b.G;
      if (scene==='forge') BFHouses.enter(g,g.hubArt.city.houses.find(l=>l.id==='anvil'),b.meta);
      if (scene==='tidewatch') {
        BFHouses.leave(g);
        Object.assign(g.p,{x:1560,z:-98,y:0});g.cam={x:1560,y:0,z:-98};g.camYaw=1.57;
      }
      if (scene==='siege') {
        Object.assign(g.p,{x:228,z:-100});b.updateInteract();
        if (g.interact?.label!=='Siege of Bellbridge') throw Error('Muster point missing');
        g.interact.act();document.getElementById('bellDefend').click();
        if(!g._bellWar)throw Error('No siege');
      }
      if (scene==='briar') {b.openHub();b.enterZone(0)}
      BFPortalTravel.reset();BF_LOADING.reset();BFAerth.stop();b.renderFrame();
    },scene);
    await page.waitForTimeout(450);
    const sample = await page.evaluate(async frames => {
      const b=__BF3, g=b.G, canvas=document.getElementById('gl'), pixel=new Uint8Array(4);
      const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
      const ms=[], draws=[], base=g.camYaw||Math.PI;
      for(let i=-4;i<frames;i++){
        await new Promise(resolve=>requestAnimationFrame(()=>resolve()));
        BFAerth.stop();g.camYaw=base+.55*Math.sin(i*6.28/frames);
        frameStats.draw=0;
        const t=performance.now();
        b.update(1/60);b.renderFrame();
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
        if (i>=0) {ms.push(performance.now()-t);draws.push(frameStats.draw)}
        if (gl.isContextLost() || !frameStats.draw) throw Error('No frame rendered');
      }
      ms.sort((a,b)=>a-b);
      const quantile=p=>+ms[Math.ceil(frames*p)-1].toFixed(1);
      return {frames,medianMs:quantile(.5),p95Ms:quantile(.95),maxDraws:Math.max(...draws)};
    },frames);
    results.push({scene,...sample});
  }
  if(errors.length) throw Error(errors.join('\n'));
  return {...info,results};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const quality=process.argv.includes('--high')?'high':'low';
  await browserSession((browser,url)=>withPage(browser,{width:1280,height:720},async page=>{
    console.log(JSON.stringify(await measure(page,url,quality),null,2));
  }));
}
