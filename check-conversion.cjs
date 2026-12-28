const fs=require('node:fs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=fs.readFileSync('dist/index.html','utf8');
const beforePath='.openai/refinement-before/index.html';
const before=fs.existsSync(beforePath)?fs.readFileSync(beforePath,'utf8'):null;
const js=fs.readFileSync('dist/app.js','utf8');
const normalizeCheckout=source=>source.replace(/^\s*<span>[^\n]*Google Pay<\/span>\r?\n?/gm,'').replaceAll('QUERO OS MOLDES — A PARTIR DE R$ 9,90','QUERO OS MOLDES').replaceAll('4 bônus','3 bônus').replaceAll('R$ 49,60','R$ 39,70').replaceAll('<li>Etiquetas para presentes</li>','').replaceAll('cartão, envelope e etiqueta.','cartão e envelope.').replace(/<p class="micro centered">Escolha seu kit e siga para concluir o pagamento no checkout da (?:Wiapy|Wiven)\.<\/p>/,'');
const sections=source=>[...source.matchAll(/<section\b[\s\S]*?<\/section>/g)].map(m=>m[0]);
if(before){
const oldSections=sections(before),newSections=sections(html);
assert.equal(newSections.length,oldSections.length-1,'Only the requested receive section may be removed');
let cursor=0;
for(const original of oldSections){
 if(/^<section class="(?:receive section|section results)"/.test(original))continue;
 const open=original.match(/^<section[^>]*>/)[0];
 const index=html.indexOf(open,cursor);
 assert(index>=cursor,'Original sections must retain their order: '+open);
 cursor=index+open.length;
 if(!/^<section class="(?:hero|offers|audience|section results)\b/.test(original))assert(html.includes(normalizeCheckout(original)),'An unrelated section changed: '+open);
}
assert.equal(html.match(/<h1>[\s\S]*?<\/h1>/)[0],before.match(/<h1>[\s\S]*?<\/h1>/)[0]);
}
const hero=html.match(/<section class="hero"[\s\S]*?<\/section>/)[0];
assert(html.indexOf('class="section results"')<html.indexOf('id="bonuses"'),'Videos must precede the bonuses');
assert(hero.indexOf('hero-primary-cta')>hero.indexOf('class="hero-art"'));
assert(hero.indexOf('hero-primary-cta')<hero.indexOf('class="delivery-badge"'));
assert(hero.indexOf('class="lead"')<hero.indexOf('class="hero-art"'));
assert(hero.indexOf('hero-offer')<hero.indexOf('hero-primary-cta'));
assert.equal((hero.match(/class="button hero-primary-cta"/g)||[]).length,1);
assert(!hero.includes('QUERO CONHECER OS KITS'));
assert(!html.includes('class="creative-pause"'));
assert(!html.includes('class="receive section"'));
assert(hero.includes('href="#ofertas">QUERO OS MOLDES</a>'));
assert(html.indexOf('id="como-funciona"')<html.indexOf('<section class="samples">'));
const checkoutLinks=source=>[...source.matchAll(/href="(https:\/\/pay\.wiapy\.com\/[^"\s]+)"/g)].map(m=>m[1]).sort();
assert.deepEqual(checkoutLinks(html),['https://pay.wiapy.com/6b0fef01a3f9e70cf17829e5','https://pay.wiapy.com/6b0ff07ba3f9e70cf178c579'].sort(),'Each kit must use its assigned Wiapy checkout');
assert(!html.includes('class="button secondary"'),'Both kit buttons must have equal visual emphasis');
assert.equal((html.match(/class="plan-action"/g)||[]).length,2);
assert.equal((html.match(/class="plan-trust"/g)||[]).length,2);
assert.equal((html.match(/class="payment-methods"/g)||[]).length,2);
assert(!html.includes('class="kit-comparison"'));
assert.equal((html.match(/<details>/g)||[]).length,10);
if(before)for(const faq of before.matchAll(/<details>[\s\S]*?<\/details>/g))assert(html.includes(normalizeCheckout(faq[0])),'Existing FAQ was removed or shortened');
for(const name of ['mecanismo-1-molde.webp','mecanismo-2-furos.webp','mecanismo-3-peca.webp'])assert(html.includes(name));
for(const label of html.matchAll(/<(?:a|button)\b[^>]*>([\s\S]*?)<\/(?:a|button)>/g))assert(!/\b(?:compre|pague)\b/i.test(label[1]));
assert(!html.includes('mailto:asfaltando6@gmail.com'));
assert(!html.includes('class="support-contact"'));
assert(!html.includes('class="footer-support"'));
assert(html.includes('Ver kits — a partir de R$ 9,90'));
if(before)assert(js.slice(js.indexOf("document.querySelector('#year')")).startsWith(fs.readFileSync('.openai/refinement-before/app.js','utf8').slice(fs.readFileSync('.openai/refinement-before/app.js','utf8').indexOf("document.querySelector('#year')"))),'Existing JS and tracking behavior must stay unchanged');
// Exercise the real sticky implementation, including re-entry to the kits and the fallback.
function simulate(withObserver){
 const sticky={hidden:true},heroButton={getBoundingClientRect:()=>({bottom:80})},offers={getBoundingClientRect:()=>({top:900,bottom:2000})};
 const observers=[],listeners={};
 const document={querySelector:s=>s==='.hero .button'?heroButton:s==='.results'?null:{innerHTML:''},querySelectorAll:()=>[],getElementById:id=>id==='mobile-cta'?sticky:id==='ofertas'?offers:{textContent:''}};
 const window={innerHeight:700,requestAnimationFrame:f=>f(),addEventListener:(name,callback)=>{listeners[name]=callback;}};
 const context={document,window,Date};
 if(withObserver){context.IntersectionObserver=class{constructor(callback){this.callback=callback;observers.push(this);}observe(target){this.target=target;}unobserve(){}};window.IntersectionObserver=context.IntersectionObserver;}
 vm.runInNewContext(js,context);
 if(withObserver){
  const h=observers.find(o=>o.target===heroButton),o=observers.find(o=>o.target===offers);
  h.callback([{boundingClientRect:{bottom:80}}]);assert.equal(sticky.hidden,true);
  h.callback([{boundingClientRect:{bottom:-1}}]);o.callback([{isIntersecting:false}]);assert.equal(sticky.hidden,false);
  o.callback([{isIntersecting:true}]);assert.equal(sticky.hidden,true,'Sticky must hide while kits are visible');
  o.callback([{isIntersecting:false}]);assert.equal(sticky.hidden,false);
  h.callback([{boundingClientRect:{bottom:80}}]);assert.equal(sticky.hidden,true);
 }else{
  assert.equal(sticky.hidden,true);
  heroButton.getBoundingClientRect=()=>({bottom:-1});listeners.scroll();assert.equal(sticky.hidden,false);
  offers.getBoundingClientRect=()=>({top:300,bottom:1700});listeners.scroll();assert.equal(sticky.hidden,true);
  offers.getBoundingClientRect=()=>({top:-900,bottom:-1});listeners.resize();assert.equal(sticky.hidden,false);
 }
}
simulate(true);simulate(false);
console.log('Verified the offer below the mockup, requested removals, remaining section order, unchanged FAQ and checkout links, and sticky visibility with and without IntersectionObserver.');
