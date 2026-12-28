const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=fs.readFileSync('dist/index.html','utf8'),before=fs.readFileSync('.openai/video-before/index.html','utf8');
const pattern=/<section class="section results"[\s\S]*?<\/section>/;
const section=html.match(pattern)[0],old=before.match(pattern)[0];
const normalizeCheckout=source=>source.replace(/^\s*<span>[^\n]*Google Pay<\/span>\r?\n?/gm,'').replaceAll('QUERO OS MOLDES — A PARTIR DE R$ 9,90','QUERO OS MOLDES').replaceAll('4 bônus','3 bônus').replaceAll('R$ 49,60','R$ 39,70').replaceAll('<li>Etiquetas para presentes</li>','').replaceAll('cartão, envelope e etiqueta.','cartão e envelope.').replace(/<p class="micro centered">Escolha seu kit e siga para concluir o pagamento no checkout da (?:Wiapy|Wiven)\.<\/p>/,'');
const normalize=source=>normalizeCheckout(source).replace(pattern,'').replace(/<p class="hero-desc">[\s\S]*?<\/p>/,'').replace('style.css?v=11','style.css?v=10').replace('style.css?v=10','style.css?v=9').replace('app.js?v=10','app.js?v=9').replace('app.js?v=9','app.js?v=8').replace(/>\s+</g,'><');
assert.equal(normalize(html),normalize(before),'Only the requested section, its location and cache versions may change');
const ordered=[...html.matchAll(/<section\b[\s\S]*?<\/section>/g)].map(m=>m[0]);
const videoIndex=ordered.findIndex(s=>s.includes('result-carousel--videos'));
assert(ordered[videoIndex+1].includes('id="bonuses"'),'Videos must be immediately above the bonuses');
assert.equal(section.slice(0,section.indexOf('<div class="result-carousel')),old.slice(0,old.indexOf('<div class="result-carousel')));
assert(!/<img|<picture/.test(section),'The previous gallery images must be removed');
assert.equal((section.match(/<video /g)||[]).length,8,'Four clips with a seamless duplicate');
assert.equal(new Set([...section.matchAll(/data-video-src="([^"]+)"/g)].map(m=>m[1])).size,4);
for(const match of section.matchAll(/<video [^>]*>/g))for(const attribute of ['muted','loop','playsinline','preload="none"'])assert(match[0].includes(attribute));
for(const m of section.matchAll(/(?:data-video-src|poster)="([^"]+)"/g))assert(fs.existsSync('dist/'+m[1]),m[1]);
const js=fs.readFileSync('dist/app.js','utf8');
assert(js.slice(js.indexOf("document.querySelector('#year')")).startsWith(fs.readFileSync('.openai/video-before/app.js','utf8').slice(fs.readFileSync('.openai/video-before/app.js','utf8').indexOf("document.querySelector('#year')"))));
const controller=js.slice(js.indexOf('// Load silent clips'));
function simulate(reducedMotion,withObserver=true){
 const callbacks={},observers=[];
 const button={firstElementChild:{textContent:''},setAttribute(){},addEventListener(type,cb){callbacks[type]=cb;}};
 const video={dataset:{videoSrc:'clip.mp4'},paused:true,plays:0,loads:0,parentElement:{querySelector:()=>button},getAttribute:()=>video.src,load(){this.loads++;},play(){this.paused=false;this.plays++;return Promise.resolve();},pause(){this.paused=true;},getBoundingClientRect:()=>({top:10,bottom:400,left:10,right:300})};
 const document={hidden:false,querySelectorAll:()=>[video],addEventListener(type,cb){callbacks[type]=cb;}};
 const window={innerHeight:800,innerWidth:400,matchMedia:()=>({matches:reducedMotion,addEventListener(){}}),addEventListener(){}};
 const context={document,window,requestAnimationFrame:cb=>cb()};
 if(withObserver){window.IntersectionObserver=class{};context.IntersectionObserver=class{constructor(cb){observers.push(cb);}observe(){}};}
 vm.runInNewContext(controller,context);
 if(withObserver){assert.equal(video.loads,0);observers[0]([{target:video,isIntersecting:true}]);}
 assert.equal(video.muted,true);assert.equal(video.defaultMuted,true);assert.equal(video.volume,0);
 if(reducedMotion){assert(video.paused);callbacks.click();assert(!video.paused);}
 else{assert(!video.paused);callbacks.click();assert(video.paused);callbacks.click();assert(!video.paused);}
 document.hidden=true;callbacks.visibilitychange();assert(video.paused);
 document.hidden=false;callbacks.visibilitychange();assert(!video.paused);
 if(withObserver){observers[0]([{target:video,isIntersecting:false}]);assert(video.paused);}
 assert.equal(video.loads,1);
}
simulate(false);simulate(true);simulate(false,false);
console.log('Verified four video assets, unchanged page outside the gallery, muted lazy playback, pause/resume, offscreen and hidden-tab behavior, reduced motion and fallback.');
